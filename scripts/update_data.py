#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
세카이 레코드 — 데이터 갱신 스크립트 (v1.2.2)

GitHub 의 Sekai-World 마스터 DB(일섭 · 한섭), rilaksekai API, drmiku.top 난이도 상수(Level+)를
내려받아 `data/` 아래 공통 데이터 파일을 다시 만든다. 웹앱(PWA)과 안드로이드 앱이
같은 JSON 을 그대로 복사해 쓴다.

만드는 파일
  - data/songs_kr.json   한섭 654곡 (기존 id · kr_N 100% 보존) + 채보별 한섭/일섭 레벨(levels)
  - data/songs_jp.json   일섭 DB 에는 있지만 한섭 카탈로그(songs_kr.json)에 없는 곡 (jp_N)
  - data/jackets.json    한섭 자켓(jackets, 654) + 일섭 추가 곡 자켓(jpJackets)
  - data/song_meta.json  하코/공모전/원곡 분류(한섭 tags · 일섭 추가 jpTags) · 일섭 + (jpPlus)
  - data/future_kr.json  미래시 — 한섭 미출시 일섭 곡 · 이벤트 · 뽑기(가챠 · 복각/재등장 포함) (예상 한섭 일정 = 일섭 + 365일)
  - data/constants.json  난이도 상수(Level+ · FC/AP) — drmiku.top level-plus.json 을 곡 id 로 매핑
                         (한섭 kr_N + 일섭 추가 곡 jp_N 양쪽 키 · v1.2.1)

사용법:
  python3 scripts/update_data.py                      # 전체 데이터 갱신
  python3 scripts/update_data.py --constants-only     # 상수(constants.json)만 갱신
  python3 scripts/update_data.py --check              # 내려받기만 하고 비교 리포트만 출력
"""
import argparse
import datetime
import json
import os
import re
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')

UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
KST = datetime.timezone(datetime.timedelta(hours=9))

JP_DB = 'https://raw.githubusercontent.com/Sekai-World/sekai-master-db-diff/main/'
KR_DB = 'https://raw.githubusercontent.com/Sekai-World/sekai-master-db-kr-diff/main/'
RILAK_SONGS = 'https://api.rilaksekai.com/api/songs'
LEVEL_PLUS_URL = 'https://drmiku.top/data/level-plus.json'
ASSET_BASE = 'https://storage.sekai.best/'
CONSTANT_FIELDS = ('ex_fc', 'ex_ap', 'mas_fc', 'mas_ap', 'apd_fc', 'apd_ap')

DIFF_ORDER = ['EASY', 'NORMAL', 'HARD', 'EXPERT', 'MASTER', 'APPEND']
# 한섭 · 일섭 마스터 DB 에서 APPEND 채보가 별도 musicId(388) 로 들어 있는 곡
APPEND_PSEUDO_MUSIC_IDS = {388: 131}

# rilaksekai unit_code → 앱 유닛 이름
UNIT_MAP = {
    'VS': 'VIRTUAL_SINGER',
    'VBS': 'VBS',
    'WxS': 'WONDERLANDS',
    'N25': 'NIGHTCODE',
    'L/n': 'LEO_NEED',
    'MMJ': 'MMJ',
    'Oth': 'ETC',
}
# rilaksekai classification → origin 태그
ORIGIN_MAP = {
    '하코곡': 'hako',
    '공모전': 'contest',
    '기존곡': 'original',
    '커버곡': 'original',
}


def fetch(url, timeout=60):
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': '*/*'})
    with urllib.request.urlopen(req, timeout=timeout) as res:
        return res.read()


def fetch_json(url, timeout=60):
    return json.loads(fetch(url, timeout).decode('utf-8'))


def fetch_status(url, timeout=15):
    req = urllib.request.Request(url, headers={'User-Agent': UA}, method='HEAD')
    try:
        with urllib.request.urlopen(req, timeout=timeout) as res:
            return res.status
    except Exception:
        return 0


def kst_date(ms):
    if not ms:
        return ''
    return datetime.datetime.fromtimestamp(ms / 1000.0, KST).strftime('%Y-%m-%d')


# ---------------------------------------------------------------- v1.2.2 뽑기(가챠) 분류
# gachas.json (Sekai-World) 의 name · gachaInformation.summary 로 태그를 정한다.
#   rerun(복각·재등장) > birthday(생일) > fes(페스) > limited(한정) > other(특수·유료) > normal(통상)
GACHA_RERUN_RE = re.compile(r'復刻|リコレクション|Recollection|再登場|再来|アンコール|リバイバル', re.I)
GACHA_BIRTHDAY_RE = re.compile(r'HAPPY BIRTHDAY|HAPPY ANNIVERSARY|バースデー|アニバーサリー', re.I)
GACHA_FES_RE = re.compile(r'フェスティバル|フェス|Festival', re.I)
GACHA_OTHER_RE = re.compile(
    r'プレゼント|プライズ|福袋|無料ガチャ|パッケージ|ミッション|初心者応援|グローアップ|育成応援|セレクト|メモリアル|'
    r'★4メンバー確定|カラフルパス|ワールドコスチューム|サポートガチャ|チケット|確定ガチャ')
# 매달/정기적으로 같은 이름으로 반복되는 뽑기 가족 — "같은 제목이 이전에도 있었다"만으로 복각이라 하지 않는다
GACHA_FAMILY_RE = re.compile(
    r'カラフルパス|セレクトリスト|ハピネスパッケージ|ミッションガチャ|★4メンバー確定|無料ガチャ|サポートガチャ|'
    r'プレゼントガチャ|メモリーズガチャ|メモリアルセレクト|ブルームフェスティバル|カラフルフェスティバル|'
    r'ワールドコスチューム|初心者応援|プライズガチャ|育成応援|グローアップ|セレクトキャラクター')
GACHA_TAGS = ('rerun', 'fes', 'limited', 'birthday', 'normal', 'other')
GACHA_TAG_LABELS = {'rerun': '복각·재등장', 'fes': '페스', 'limited': '한정', 'birthday': '생일', 'normal': '통상', 'other': '특수·유료'}
GACHA_BANNER_TMPL = ASSET_BASE + 'sekai-jp-assets/gacha/%s/logo/logo.webp'


def gacha_summary(g):
    info = g.get('gachaInformation')
    return str(info.get('summary') or '') if isinstance(info, dict) else ''


def gacha_norm_title(name):
    """복각 표시([復刻] · [フィナーレチャプター])만 떼고 공백을 정리한 제목 (대조용)."""
    t = str(name or '').strip()
    t = re.sub(r'^\[(復刻|フィナーレチャプター)\]\s*', '', t)
    t = re.sub(r'\s+', ' ', t)
    return t.lower()


def classify_gacha(g, first_occ):
    """뽑기 하나를 (tag, isRerun)으로 분류한다."""
    name = str(g.get('name') or '')
    s = gacha_summary(g)
    head = s.split('※')[0].split('は出現しません')[0]
    if GACHA_RERUN_RE.search(name) or ('メモリアル' in name and 'メモリアルセレクト' not in name):
        return 'rerun', True
    nt = gacha_norm_title(name)
    first = first_occ.get(nt) if nt else None
    if first is not None and not GACHA_FAMILY_RE.search(name) and first[0] < int(g.get('startAt') or 0) and first[1] != g.get('id'):
        return 'rerun', True  # 같은 제목의 뽑기가 이전 JP 뽑기에도 있었음 → 재등장
    if GACHA_BIRTHDAY_RE.search(name):
        return 'birthday', False
    if GACHA_FES_RE.search(name):
        return 'fes', False
    if '期間限定' in head or 'コラボ限定' in head:
        return 'limited', False
    if GACHA_OTHER_RE.search(name) or str(g.get('gachaType') or '') in ('gift', 'beginner'):
        return 'other', False
    return 'normal', False


def build_future_gachas(jp_gachas, kr_gachas, now_ms, lag_ms, no_banner_check=False):
    """향후 한섭 예상 뽑기 — 일섭에서 최근 1년(+14일) 안에 시작한 뽑기 중 한섭 KR DB 에 아직 없는 것만 슬림하게."""
    kr_ids = {g.get('id') for g in kr_gachas}
    kr_assets = {}
    for g in kr_gachas:
        ab = str(g.get('assetbundleName') or '')
        if ab:
            kr_assets.setdefault(ab, []).append(int(g.get('startAt') or 0))
    cut = now_ms - lag_ms - 14 * 86400000
    first_occ = {}
    for g in sorted(jp_gachas, key=lambda x: (int(x.get('startAt') or 0), int(x.get('id') or 0))):
        nt = gacha_norm_title(g.get('name'))
        if nt and nt not in first_occ:
            first_occ[nt] = (int(g.get('startAt') or 0), g.get('id'))
    out = []
    for g in jp_gachas:
        start_at = int(g.get('startAt') or 0)
        if start_at < cut:
            continue
        gid = g.get('id')
        if gid in kr_ids:
            continue  # 한섭 KR DB 에 이미 있는 뽑기 (ID 대조)
        ab = str(g.get('assetbundleName') or '')
        exp_start = start_at + lag_ms
        if ab and ab != 'ab_gacha_326' and any(abs(k - exp_start) < 21 * 86400000 for k in kr_assets.get(ab, [])):
            continue  # 같은 배너(assetbundleName)가 한섭에 비슷한 시점에 이미 등록됨 (반복 자산 컬러풀 패스 제외)
        end_at = int(g.get('endAt') or 0)
        tag, is_rerun = classify_gacha(g, first_occ)
        banner = ''
        if ab:
            cand = GACHA_BANNER_TMPL % ab
            if no_banner_check or fetch_status(cand) == 200:
                banner = cand
        pickups = g.get('gachaPickups')
        out.append({
            'id': int(gid),
            'name': str(g.get('name') or ''),
            'gachaType': str(g.get('gachaType') or 'normal'),
            'assetbundleName': ab,
            'startAt': start_at,
            'endAt': end_at,
            'expectedKrStartAt': exp_start,
            'expectedKrEndAt': end_at + lag_ms,
            'tag': tag,
            'isRerun': bool(is_rerun),
            'pickupCount': len(pickups) if isinstance(pickups, list) else 0,
            'bannerUrl': banner,
        })
    out.sort(key=lambda x: (x['expectedKrStartAt'], x['id']))
    return out


def load_json(path):
    with open(path, 'r', encoding='utf-8') as f:
        return json.load(f)


def save_json(path, obj, note=None):
    text = json.dumps(obj, ensure_ascii=False, separators=(',', ':'))
    if note:
        text = note + '\n' + text
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)
        f.write('\n')


def diff_map(diffs):
    """musicId → {DIFFICULTY: {playLevel, isPlus?, ...}} (388 → 131 APPEND 병합)"""
    out = {}
    for d in diffs:
        mid = d['musicId']
        out.setdefault(mid, {})[d['musicDifficulty'].upper()] = d
    for pseudo, target in APPEND_PSEUDO_MUSIC_IDS.items():
        if pseudo in out and target in out:
            for k, v in out[pseudo].items():
                out[target].setdefault(k, v)
    return out


def clean_constant_entry(ent):
    """level-plus.json 의 한 곡 항목을 기존 constants.json 과 같은 모양으로 정리한다 (값 없음 = None)."""
    out = {}
    src = ent if isinstance(ent, dict) else {}
    for f in CONSTANT_FIELDS:
        v = src.get(f)
        if isinstance(v, bool) or not isinstance(v, (int, float)):
            out[f] = None
        elif isfinite_positive(v):
            out[f] = round(float(v), 2)
        else:
            out[f] = None
    return out


def isfinite_positive(v):
    try:
        return float(v) > 0 and float(v) != float('inf')
    except Exception:
        return False


def build_constants(existing, kr_songs, jp_songs, level_plus, today):
    """drmiku.top level-plus.json → data/constants.json (기존 스키마 유지).

    level-plus.json 의 entries 는 musicId 키다. 한섭 카탈로그(songs_kr.json → kr_N)와
    일섭 추가 곡(songs_jp.json → jp_N)의 musicId 로 각각 매핑해 두 키를 모두 채운다.
    값이 모두 비어 있는 엔트리는 넣지 않는다.
    """
    existing = existing if isinstance(existing, dict) else {}
    raw = (level_plus or {}).get('entries') or {}
    by_mid = {}
    for k, v in raw.items():
        try:
            by_mid[int(str(k).strip())] = v
        except Exception:
            continue
    entries = {}
    matched = {'kr': 0, 'jp': 0}
    empty = []
    for prefix, songs in (('kr', kr_songs or []), ('jp', jp_songs or [])):
        for s in songs:
            try:
                mid = int(s['musicId'])
            except Exception:
                continue
            ent = by_mid.get(mid)
            if ent is None:
                continue
            cleaned = clean_constant_entry(ent)
            if not any(cleaned[f] is not None for f in CONSTANT_FIELDS):
                empty.append(prefix + '_' + str(mid))
                continue
            entries[prefix + '_' + str(mid)] = cleaned
            matched[prefix] += 1
    # 기존 스키마 그대로 유지: source · sourceLabel · sourceUrl · updatedAt · fetchedAt · note · weights ·
    # appendMultiplier · topMain · topAppend · excludedMusicIds · entries
    out = {
        'source': existing.get('source') or (level_plus or {}).get('source') or 'sekai-force',
        'sourceLabel': existing.get('sourceLabel') or '셐포스 난이도 상수(Level+) · 거병 세카이(drmiku.top)',
        'sourceUrl': LEVEL_PLUS_URL,
        'updatedAt': str((level_plus or {}).get('updatedAt') or existing.get('updatedAt') or today),
        'fetchedAt': today,
        'note': existing.get('note') or (level_plus or {}).get('note') or 'Level+ constants for Expert/Master/Append (FC/AP). Clear and lower diffs use integer playLevel.',
        'weights': existing.get('weights') or {'ap': 8, 'fc': 7.65, 'clear': 5},
        'appendMultiplier': existing.get('appendMultiplier', 2.6),
        'topMain': existing.get('topMain', 39),
        'topAppend': existing.get('topAppend', 15),
        'excludedMusicIds': existing.get('excludedMusicIds', [707, 708, 709]),
        'entries': entries,
    }
    stats = {
        'rawEntries': len(raw),
        'krSongs': len(kr_songs or []), 'jpSongs': len(jp_songs or []),
        'krMatched': matched['kr'], 'jpMatched': matched['jp'], 'totalMatched': matched['kr'] + matched['jp'],
        'emptySkipped': empty,
        'unmappedIds': sorted(mid for mid in by_mid if not any(
            int(s['musicId']) == mid for s in (kr_songs or []) + (jp_songs or []))),
    }
    return out, stats


def diff_constants(old_entries, new_entries):
    """기존 constants.json 과 새 entries 의 차이 (필드 수 · 바뀐 곡 수)."""
    old_entries = old_entries or {}
    changed_songs = 0
    changed_fields = 0
    added = 0
    removed = 0
    for k, v in new_entries.items():
        if k not in old_entries:
            added += 1
            continue
        ov = old_entries[k] or {}
        if any(ov.get(f) != v.get(f) for f in CONSTANT_FIELDS):
            changed_songs += 1
            changed_fields += sum(1 for f in CONSTANT_FIELDS if ov.get(f) != v.get(f))
    for k in old_entries:
        if k not in new_entries:
            removed += 1
    return {'added': added, 'removed': removed, 'changedSongs': changed_songs, 'changedFields': changed_fields}


def chart_level_obj(kr_lv, jp_lv, jp_plus):
    return {
        'krLevel': int(kr_lv) if kr_lv else None,
        'jpLevel': int(jp_lv) if jp_lv else None,
        'jpIsPlus': bool(jp_plus),
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--check', action='store_true', help='파일을 쓰지 않고 리포트만 출력')
    ap.add_argument('--no-banner-check', action='store_true', help='이벤트 배너 URL HEAD 확인 생략')
    ap.add_argument('--constants-only', action='store_true', help='난이도 상수(data/constants.json)만 갱신')
    args = ap.parse_args()

    now = datetime.datetime.now(KST)
    now_ms = int(now.timestamp() * 1000)
    today = now.strftime('%Y-%m-%d')

    # ------------------------------------------------------------ --constants-only: 상수만 갱신
    if args.constants_only:
        print('[constants] 난이도 상수(Level+) 내려받는 중…')
        level_plus = fetch_json(LEVEL_PLUS_URL)
        kr_songs = load_json(os.path.join(DATA, 'songs_kr.json'))
        jp_songs = load_json(os.path.join(DATA, 'songs_jp.json'))
        old_const = load_json(os.path.join(DATA, 'constants.json'))
        new_const, cstats = build_constants(old_const, kr_songs, jp_songs, level_plus, today)
        cdiff = diff_constants(old_const.get('entries'), new_const['entries'])
        print('\n===== 상수 갱신 요약 (%s KST) =====' % now.strftime('%Y-%m-%d %H:%M'))
        print('level-plus.json: updatedAt %s · 엔트리 %d' % (new_const['updatedAt'], cstats['rawEntries']))
        print('constants.json: kr_N %d/%d곡 · jp_N %d/%d곡 · 총 %d곡' % (
            cstats['krMatched'], cstats['krSongs'], cstats['jpMatched'], cstats['jpSongs'], cstats['totalMatched']))
        print('  상수 값 변경: 바뀐 곡 %d · 바뀐 필드 %d · 추가 %d · 제거 %d' % (
            cdiff['changedSongs'], cdiff['changedFields'], cdiff['added'], cdiff['removed']))
        if cstats['emptySkipped']:
            print('  값이 비어 건너뜀: %s' % ', '.join(cstats['emptySkipped']))
        if args.check:
            print('\n--check 모드: 파일을 쓰지 않았습니다.')
            return
        save_json(os.path.join(DATA, 'constants.json'), new_const)
        print('\n저장 완료: data/constants.json')
        return

    print('[1/7] 마스터 DB 내려받는 중…')
    jp_musics = fetch_json(JP_DB + 'musics.json')
    jp_diffs = fetch_json(JP_DB + 'musicDifficulties.json')
    jp_events = fetch_json(JP_DB + 'events.json')
    kr_musics = fetch_json(KR_DB + 'musics.json')
    kr_diffs = fetch_json(KR_DB + 'musicDifficulties.json')
    kr_events = fetch_json(KR_DB + 'events.json')
    jp_gachas = fetch_json(JP_DB + 'gachas.json')
    kr_gachas = fetch_json(KR_DB + 'gachas.json')
    try:
        rilak = fetch_json(RILAK_SONGS, timeout=30)
    except Exception as e:  # 분류 API 가 막히면 기존 태그를 유지한다
        print('  ! rilaksekai API 실패:', e)
        rilak = []
    rilak_by_id = {}
    for x in rilak:
        try:
            rilak_by_id[int(str(x.get('id', '')).lstrip('0') or '0')] = x
        except Exception:
            pass

    jp_m = {m['id']: m for m in jp_musics}
    kr_m = {m['id']: m for m in kr_musics}
    jpd = diff_map(jp_diffs)
    krd = diff_map(kr_diffs)

    # ------------------------------------------------------------ songs_kr.json (한섭 654곡 보존 + levels)
    print('[2/7] songs_kr.json 갱신 (채보별 한섭/일섭 레벨)')
    kr_songs = load_json(os.path.join(DATA, 'songs_kr.json'))
    kr_ids = set()
    chart_stats = {'charts': 0, 'jpDiffLabel': 0, 'numericChanged': 0, 'plusSameLevel': 0, 'plusDiffLevel': 0}
    changed_numeric = []
    for s in kr_songs:
        mid = int(s['id'].split('_', 1)[1])
        kr_ids.add(mid)
        k_d = krd.get(mid, {})
        j_d = jpd.get(mid, {})
        levels = {}
        diffs = {}
        for diff in DIFF_ORDER:
            if diff not in s['difficulties']:
                continue
            kr_lv = s['difficulties'][diff]
            # 한섭 공식 레벨은 KR 마스터 DB 와 같아야 한다 (다르면 KR 마스터를 우선)
            if diff in k_d and k_d[diff].get('playLevel'):
                kr_lv = k_d[diff]['playLevel']
            diffs[diff] = int(kr_lv)
            je = j_d.get(diff)
            jp_lv = je['playLevel'] if je else None
            jp_plus = bool(je.get('isPlus')) if je else False
            levels[diff] = chart_level_obj(kr_lv, jp_lv, jp_plus)
            chart_stats['charts'] += 1
            if jp_lv:
                jp_label_plus = jp_plus
                if jp_lv != kr_lv:
                    chart_stats['numericChanged'] += 1
                    if jp_plus:
                        chart_stats['plusDiffLevel'] += 1
                    changed_numeric.append({
                        'id': s['id'], 'title': s['title'], 'difficulty': diff,
                        'krLevel': kr_lv, 'jpLevel': jp_lv, 'jpIsPlus': jp_plus,
                        'jpLabel': str(jp_lv) + ('+' if jp_label_plus else ''),
                    })
                elif jp_plus:
                    chart_stats['plusSameLevel'] += 1
                if jp_plus or jp_lv != kr_lv:
                    chart_stats['jpDiffLabel'] += 1
        out = {
            'id': s['id'],
            'title': s['title'],
            'altTitle': s.get('altTitle', ''),
            'artist': s.get('artist', ''),
            'unit': s.get('unit', 'ETC'),
            'server': 'kr',
            'musicId': mid,
            'publishedAt': int(kr_m.get(mid, {}).get('publishedAt', 0)),
            'difficulties': diffs,
            'levels': levels,
        }
        s.clear()
        s.update(out)

    # ------------------------------------------------------------ songs_jp.json (일섭 DB - 한섭 카탈로그)
    print('[3/7] songs_jp.json 생성 (한섭 카탈로그에 없는 일섭 곡)')
    jp_songs = []
    jp_tags = {}
    jp_jackets = {}
    jp_extra_ids = sorted(mid for mid in jpd if mid not in kr_ids and mid not in APPEND_PSEUDO_MUSIC_IDS)
    status_counts = {'jpOnly': 0, 'krUpcoming': 0, 'krReleased': 0}
    for mid in jp_extra_ids:
        jm = jp_m[mid]
        km = kr_m.get(mid)
        r = rilak_by_id.get(mid, {})
        j_d = jpd.get(mid, {})
        k_d = krd.get(mid, {})
        title_jp = str(jm.get('title', '')).strip()
        title_ko = str(r.get('title_ko') or '').strip()
        title = title_ko or title_jp
        alt_title = title_jp if title_jp and title_jp != title else ''
        artist = str(r.get('composer') or jm.get('composer') or '').strip()
        unit = UNIT_MAP.get(str(r.get('unit_code') or ''), 'ETC')
        diffs = {}
        levels = {}
        for diff in DIFF_ORDER:
            je = j_d.get(diff)
            if not je:
                continue
            jp_lv = int(je['playLevel'])
            jp_plus = bool(je.get('isPlus'))
            ke = k_d.get(diff)
            kr_lv = int(ke['playLevel']) if ke else None
            diffs[diff] = jp_lv
            levels[diff] = chart_level_obj(kr_lv, jp_lv, jp_plus)
        if not diffs:
            continue
        kr_pub = int(km.get('publishedAt', 0)) if km else 0
        if not km:
            kr_status = 'jpOnly'
            kr_pub = 0
        elif kr_pub > now_ms:
            kr_status = 'krUpcoming'
        else:
            kr_status = 'krReleased'
        status_counts[kr_status] += 1
        ab = str(jm.get('assetbundleName') or '')
        jp_songs.append({
            'id': 'jp_%d' % mid,
            'title': title,
            'altTitle': alt_title,
            'artist': artist,
            'unit': unit,
            'server': 'jp',
            'musicId': mid,
            'assetbundleName': ab,
            'publishedAt': int(jm.get('publishedAt', 0)),
            'krStatus': kr_status,
            'krPublishedAt': kr_pub,
            'inKrMaster': bool(km),
            'difficulties': diffs,
            'levels': levels,
        })
        if ab:
            jp_jackets['jp_%d' % mid] = ASSET_BASE + 'sekai-jp-assets/music/jacket/%s/%s.webp' % (ab, ab)
        # origin 분류: rilaksekai classification 우선, 없으면 JP isNewlyWrittenMusic(하코) 만 인정
        cls = str(r.get('classification') or '').strip()
        tag = ORIGIN_MAP.get(cls, '')
        if not tag and jm.get('isNewlyWrittenMusic'):
            tag = 'hako'
        if tag:
            jp_tags['jp_%d' % mid] = tag

    # ------------------------------------------------------------ jackets.json
    print('[4/7] jackets.json 갱신 (한섭 jackets 유지 + jpJackets)')
    jackets = load_json(os.path.join(DATA, 'jackets.json'))
    jackets['generatedAt'] = today
    jackets['note'] = ('곡별 자켓 이미지 URL (assetbundleName = jacket_s_NNN). jackets = 한섭 654곡 · '
                       'jpJackets = 일섭 추가 곡(jp_N). 인터넷이 없으면 앱이 유닛 색 그라디언트로 대체합니다.')
    jackets['jpJackets'] = jp_jackets

    # ------------------------------------------------------------ song_meta.json
    print('[5/7] song_meta.json 갱신 (jpTags · jpPlus · jp 서버 정보)')
    meta = load_json(os.path.join(DATA, 'song_meta.json'))
    meta['generatedAt'] = today
    meta['alignedWith'] = 'sekai-record-pwa scripts/update_data.py (PWA v1.2.0 · Android v1.2.0 공통)'
    meta['origin']['source'] = (
        '한섭: ' + str(meta['origin'].get('source', '')) +
        ' / 일섭 추가 곡(jp_N): rilaksekai classification (하코곡·공모전 → 하코·공모전, 기존곡·커버곡 → 원곡, '
        '미분류는 isNewlyWrittenMusic 만 하코로 인정). origin.jpTags 에 저장.')
    meta['origin']['jpTags'] = jp_tags
    # jpPlus: 한섭 곡(kr_N) 중 일섭 공식 isPlus 채보 (값 = 일섭 playLevel 정수) — 기존 형식 유지
    jp_plus_charts = {}
    plus_songs = 0
    plus_charts = 0
    matched = 0
    mismatched = 0
    for s in kr_songs:
        mid = int(s['id'].split('_', 1)[1])
        row = {}
        for diff, lv in s['difficulties'].items():
            je = jpd.get(mid, {}).get(diff)
            if je and je.get('isPlus'):
                row[diff] = int(je['playLevel'])
                plus_charts += 1
                if int(je['playLevel']) == int(lv):
                    matched += 1
                else:
                    mismatched += 1
        if row:
            jp_plus_charts[s['id']] = row
            plus_songs += 1
    meta['jpPlus'] = {
        'source': 'Sekai-World/sekai-master-db-diff musicDifficulties.json isPlus (일섭 공식 + 세분화, %s 기준) · '
                  '값은 일섭 playLevel 정수. 일섭 기준 표시에는 채보별 levels.jpLevel + levels.jpIsPlus 를 쓴다' % today,
        'counts': {
            'jpPlusSongs': plus_songs,
            'jpPlusCharts': plus_charts,
            'matchedKrLevel': matched,
            'jpKrLevelMismatch': mismatched,
        },
        'charts': jp_plus_charts,
    }
    meta['jpServer'] = {
        'songsPath': 'data/songs_jp.json',
        'originTagsPath': 'song_meta.origin.jpTags',
        'jacketsPath': 'jackets.jpJackets',
        'songs': len(jp_songs),
        'charts': sum(len(s['difficulties']) for s in jp_songs),
        'status': status_counts,
        'note': 'jp_N = 일섭 마스터 DB 에는 있지만 한섭 카탈로그(songs_kr.json)에 없는 곡. '
                '채보별 levels.jpLevel · jpIsPlus 로 일섭 최신 패치 난이도를 표시한다. '
                'krStatus: jpOnly(한섭 미출시) · krUpcoming(한섭 출시 예정) · krReleased(한섭 출시됨).',
    }
    meta['levelBasisNote'] = (
        '모든 채보에 levels.{난이도} = { krLevel(한섭 공식), jpLevel(일섭 최신 패치 정수), jpIsPlus(일섭 +) } 를 저장한다. '
        '한섭 기준 표시 = krLevel · 일섭 기준 표시 = jpLevel + (jpIsPlus ? "+" : "").')

    # ------------------------------------------------------------ future_kr.json
    print('[6/7] future_kr.json 생성 (미래시 곡 · 이벤트)')
    # 최근 공통 이벤트의 한섭 지연(중앙값) — 실측 근거
    kr_event_by_id = {e['id']: e for e in kr_events}
    lag_pairs = sorted(((e['startAt'], (kr_event_by_id[e['id']]['startAt'] - e['startAt']) / 86400000.0)
                        for e in jp_events if e['id'] in kr_event_by_id), key=lambda x: x[0])
    lags = [x[1] for x in lag_pairs]
    lag_days = 365
    recent_lags = [round(x, 1) for x in lags[-20:]]
    basis_lags = recent_lags if recent_lags else lags
    if basis_lags:
        mid_lag = sorted(basis_lags)[len(basis_lags) // 2]
        lag_days = int(round(mid_lag))
    lag_ms = lag_days * 86400000

    future_songs = []
    jp_song_by_mid = {s['musicId']: s for s in jp_songs}
    for mid in jp_extra_ids:
        s = jp_song_by_mid.get(mid)
        if not s:
            continue
        jp_pub = int(s['publishedAt'])
        if s['krStatus'] == 'krUpcoming':
            exp_date = kst_date(s['krPublishedAt'])
            date_src = 'kr'
            kind = 'krUpcoming'
        else:
            exp_date = kst_date(jp_pub + lag_ms)
            date_src = 'jp+1y' if s['krStatus'] == 'jpOnly' else 'jp+1y-released'
            kind = s['krStatus']
        future_songs.append({
            'id': s['id'],
            'musicId': mid,
            'title': s['title'],
            'altTitle': s['altTitle'],
            'artist': s['artist'],
            'unit': s['unit'],
            'kind': kind,
            'jpPublishedAt': jp_pub,
            'jpPublishedDate': kst_date(jp_pub),
            'krPublishedAt': int(s.get('krPublishedAt') or 0),
            'krPublishedDate': kst_date(int(s.get('krPublishedAt') or 0)),
            'expectedKrDate': exp_date,
            'expectedKrSource': date_src,
            'stale': bool(date_src == 'jp+1y' and s['krStatus'] == 'jpOnly' and jp_pub + lag_ms < now_ms),
        })
    future_songs.sort(key=lambda x: (x['expectedKrDate'] or '9999', x['musicId']))

    EVENT_TYPE_LABEL = {'marathon': '마라톤', 'cheerful_carnival': '치어풀 카니발', 'world_bloom': '월드 블룸'}
    UNIT_LABEL = {
        'light_sound': 'Leo/need', 'idol': 'MORE MORE JUMP!', 'street': 'Vivid BAD SQUAD',
        'theme_park': '원더랜즈×쇼타임', 'school_refusal': '25시, 나이트 코드에서.', 'piapro': '버추얼 싱어',
        'none': '전체',
    }
    recent_cut = now_ms - 365 * 86400000
    future_events = []
    for e in jp_events:
        if e['id'] in kr_event_by_id:
            continue
        if e.get('startAt', 0) < recent_cut and e.get('closedAt', 0) < now_ms:
            continue
        ab = str(e.get('assetbundleName') or '')
        banner = ''
        if ab:
            cand = ASSET_BASE + 'sekai-jp-assets/event/%s/slide/top/event_01.webp' % ab
            if args.no_banner_check or fetch_status(cand) == 200:
                banner = cand
        start_at = int(e.get('startAt') or 0)
        closed_at = int(e.get('closedAt') or 0)
        future_events.append({
            'id': e['id'],
            'name': str(e.get('name') or ''),
            'eventType': str(e.get('eventType') or 'marathon'),
            'eventTypeLabel': EVENT_TYPE_LABEL.get(str(e.get('eventType') or 'marathon'), str(e.get('eventType') or '')),
            'unit': str(e.get('unit') or 'none'),
            'unitLabel': UNIT_LABEL.get(str(e.get('unit') or 'none'), '전체'),
            'assetbundleName': ab,
            'bannerUrl': banner,
            'startAt': start_at,
            'closedAt': closed_at,
            'jpStartDate': kst_date(start_at),
            'jpEndDate': kst_date(closed_at),
            'expectedKrStart': kst_date(start_at + lag_ms),
            'expectedKrEnd': kst_date(closed_at + lag_ms),
            'expectedKrStartAt': start_at + lag_ms,
            'expectedKrEndAt': closed_at + lag_ms,
        })
    future_events.sort(key=lambda x: x['startAt'])

    kr_upcoming_events = []
    for e in kr_events:
        if int(e.get('startAt') or 0) <= now_ms:
            continue
        jp_e = next((x for x in jp_events if x['id'] == e['id']), None)
        ab = str(e.get('assetbundleName') or '')
        banner = ''
        if ab:
            cand = ASSET_BASE + 'sekai-kr-assets/event/%s/slide/top/event_01.webp' % ab
            if args.no_banner_check or fetch_status(cand) == 200:
                banner = cand
        kr_upcoming_events.append({
            'id': e['id'],
            'name': str(e.get('name') or ''),
            'eventType': str(e.get('eventType') or 'marathon'),
            'eventTypeLabel': EVENT_TYPE_LABEL.get(str(e.get('eventType') or 'marathon'), str(e.get('eventType') or '')),
            'unitLabel': UNIT_LABEL.get(str(e.get('unit') or 'none'), '전체'),
            'assetbundleName': ab,
            'bannerUrl': banner,
            'startAt': int(e.get('startAt') or 0),
            'closedAt': int(e.get('closedAt') or 0),
            'krStartDate': kst_date(int(e.get('startAt') or 0)),
            'krEndDate': kst_date(int(e.get('closedAt') or 0)),
            'jpStartDate': kst_date(int(jp_e.get('startAt') or 0)) if jp_e else '',
        })
    kr_upcoming_events.sort(key=lambda x: x['startAt'])

    future_gachas = build_future_gachas(jp_gachas, kr_gachas, now_ms, lag_ms, no_banner_check=args.no_banner_check)

    future = {
        'generatedAt': today,
        'generatedAtIso': now.isoformat(timespec='seconds'),
        'sources': {
            'jp': 'Sekai-World/sekai-master-db-diff (musics.json · events.json · gachas.json)',
            'kr': 'Sekai-World/sekai-master-db-kr-diff (musics.json · events.json · gachas.json)',
        },
        'lagDays': lag_days,
        'lagEvidence': {
            'commonEvents': len(lags),
            'medianDays': lag_days,
            'recent20SharedEventLagDays': recent_lags,
            'note': '최근 한섭에 출시된 공통 이벤트 20개의 한섭 시작일 − 일섭 시작일 중앙값 %d일을 기준으로 예상 한섭 일정 = 일섭 + %d일로 계산합니다.' % (lag_days, lag_days),
        },
        'note': '예상 한섭 일정은 일섭 출시일 + 약 1년(%d일) 근사치이며 공식 확정 일정이 아닙니다. '
                '한섭 마스터 DB 에 이미 공식 일정이 등록된 곡(krUpcoming)·이벤트(krEvents)는 한섭 공식 날짜를 표시합니다.' % lag_days,
        'songs': future_songs,
        'events': future_events,
        'krEvents': kr_upcoming_events,
        'gachas': future_gachas,
    }

    # ------------------------------------------------------------ 리포트
    changed_numeric.sort(key=lambda x: (x['krLevel'] == x['jpLevel'], x['id']))
    print('\n===== 갱신 요약 (%s KST) =====' % now.strftime('%Y-%m-%d %H:%M'))
    print('songs_kr.json : %d곡 · %d채보 (한섭 공식 레벨 유지)' % (len(kr_songs), chart_stats['charts']))
    print('  일섭 기준 표기가 한섭과 달라지는 채보: %d개 (숫자 변경 %d개 + 같은 숫자 일섭 + %d개)' % (
        chart_stats['jpDiffLabel'], chart_stats['numericChanged'], chart_stats['plusSameLevel']))
    print('  그중 일섭 + 이면서 숫자가 다른 채보: %d개' % chart_stats['plusDiffLevel'])
    print('  예시(숫자가 바뀐 채보):')
    for x in changed_numeric[:10]:
        print('   - %s %s [%s] 한섭 %s → 일섭 %s' % (x['id'], x['title'], x['difficulty'], x['krLevel'], x['jpLabel']))
    print('songs_jp.json : %d곡 · %d채보 (jpOnly %d · krUpcoming %d · krReleased %d)' % (
        len(jp_songs), sum(len(s['difficulties']) for s in jp_songs),
        status_counts['jpOnly'], status_counts['krUpcoming'], status_counts['krReleased']))
    print('  jpTags 분류: %d곡' % len(jp_tags))
    print('jpPlus(한섭 곡): %d곡 · %d채보 · 한섭과 같은 레벨 %d · 다른 레벨 %d' % (plus_songs, plus_charts, matched, mismatched))
    print('future_kr.json: 곡 %d (krUpcoming %d · jpOnly %d · krReleased %d) · 이벤트 %d · 한섭 예정 이벤트 %d · 지연 %d일' % (
        len(future_songs),
        sum(1 for s in future_songs if s['kind'] == 'krUpcoming'),
        sum(1 for s in future_songs if s['kind'] == 'jpOnly'),
        sum(1 for s in future_songs if s['kind'] == 'krReleased'),
        len(future_events), len(kr_upcoming_events), lag_days))
    stale = [s for s in future_songs if s['stale']]
    print('  예상일이 이미 지난 한섭 미출시 곡(stale): %d개 %s' % (len(stale), [s['id'] for s in stale]))
    gacha_counts = {t: sum(1 for g in future_gachas if g['tag'] == t) for t in GACHA_TAGS}
    gacha_banner = sum(1 for g in future_gachas if g['bannerUrl'])
    print('future_kr.json: 뽑기 %d (JP %d · KR %d) · 태그 %s · 배너 %d/%d' % (
        len(future_gachas), len(jp_gachas), len(kr_gachas),
        ' · '.join('%s %d' % (GACHA_TAG_LABELS[t], gacha_counts[t]) for t in GACHA_TAGS),
        gacha_banner, len(future_gachas)))
    print('  복각·재등장: %s' % ', '.join('%s(%s)' % (g['id'], g['name'][:28]) for g in future_gachas if g['isRerun'])[:1200])
    if args.check:
        print('\n--check 모드: 파일을 쓰지 않았습니다.')
        return

    save_json(os.path.join(DATA, 'songs_kr.json'), kr_songs)
    save_json(os.path.join(DATA, 'songs_jp.json'), jp_songs)
    save_json(os.path.join(DATA, 'jackets.json'), jackets)
    save_json(os.path.join(DATA, 'song_meta.json'), meta)
    save_json(os.path.join(DATA, 'future_kr.json'), future)

    # ------------------------------------------------------------ data/constants.json (v1.2.1)
    print('[7/7] constants.json 갱신 (난이도 상수 Level+ · kr_N + jp_N)')
    const_path = os.path.join(DATA, 'constants.json')
    try:
        level_plus = fetch_json(LEVEL_PLUS_URL)
        old_const = load_json(const_path) if os.path.exists(const_path) else {}
        new_const, cstats = build_constants(old_const, kr_songs, jp_songs, level_plus, today)
        cdiff = diff_constants(old_const.get('entries'), new_const['entries'])
        print('  level-plus.json updatedAt %s · 엔트리 %d' % (new_const['updatedAt'], cstats['rawEntries']))
        print('  constants.json: kr_N %d/%d곡 · jp_N %d/%d곡 · 총 %d곡' % (
            cstats['krMatched'], cstats['krSongs'], cstats['jpMatched'], cstats['jpSongs'], cstats['totalMatched']))
        print('  상수 값 변경: 바뀐 곡 %d · 바뀐 필드 %d · 추가 %d · 제거 %d' % (
            cdiff['changedSongs'], cdiff['changedFields'], cdiff['added'], cdiff['removed']))
        save_json(const_path, new_const)
    except Exception as e:  # 상수 서버가 막히면 기존 constants.json 을 그대로 둔다
        print('  ! 난이도 상수 갱신 실패 (기존 constants.json 유지):', e)

    print('\n저장 완료: data/songs_kr.json · songs_jp.json · jackets.json · song_meta.json · future_kr.json · constants.json')


if __name__ == '__main__':
    main()

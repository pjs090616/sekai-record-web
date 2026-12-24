/*!
 * 세카이 레코드 — 공용 로직 (순수 JavaScript, DOM 없음)
 *
 * Android v1.1 앱의 Models.kt · SekaiLogic.kt · SekaiRepository.kt · CatalogSync.kt ·
 * SekaiViewModel.kt 를 웹앱에서 그대로 쓸 수 있도록 옮긴 코드예요.
 * 브라우저(<script>)와 검증 스크립트(QuickJS)에서 함께 사용합니다.
 *
 * 데이터 형식(JSON)은 Android 앱의 SekaiData 와 100% 호환됩니다.
 */
(function (global) {
  'use strict';

  var APP_NAME = '세카이 레코드';
  var APP_VERSION = '1.2.1';
  var SCHEMA = 1;
  /** songs_kr.json 내용이 바뀌면 올린다. (Android CatalogSync.CATALOG_VERSION 과 동일) */
  var CATALOG_VERSION = 1;
  var MAX_LEVEL = 40;
  var MAX_PLAY_LOGS = 200;
  var MAX_PLAY_LOG_TIMELINE = 12;
  var MAX_SONGS = 2000;
  var MAX_LOGS = 5000;
  var INQUIRY_EMAIL = 'pjs.852412@gmail.com';
  var CATALOG_PATH = './data/songs_kr.json';
  /** 친구 코드: 헷갈리는 0 · O · 1 · I 를 뺀 32글자(영문 대문자 + 숫자 2~9) 6자리. */
  var SHARE_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var SHARE_CODE_LENGTH = 6;
  var MAX_SHARED_RECORDS = 400;
  var MAX_SHARED_RECENT = 10;
  /** 공유 문서(profiles/{uid})가 Firestore 1MB 제한을 넘지 않도록 잡아 두는 글자 수 상한 */
  var MAX_SHARED_CHARS = 250000;
  var STORAGE_NAME = 'sekai_record_prefs';
  var STORAGE_KEY = 'sekai_data';

  // ---------------------------------------------------------------- 모델 정의

  /** 프로젝트 세카이 유닛. color 는 배지·점 색상에 쓴다. */
  var UNITS = [
    { name: 'LEO_NEED', label: 'Leo/need', shortLabel: 'Leo/need', color: '#33AAEE' },
    { name: 'MMJ', label: 'MORE MORE JUMP!', shortLabel: 'MMJ', color: '#88DD44' },
    { name: 'VBS', label: 'Vivid BAD SQUAD', shortLabel: 'VBS', color: '#EE1166' },
    { name: 'WONDERLANDS', label: '원더랜즈×쇼타임', shortLabel: '원더쇼', color: '#FF9900' },
    { name: 'NIGHTCODE', label: '25시, 나이트 코드에서.', shortLabel: '니고', color: '#884499' },
    { name: 'VIRTUAL_SINGER', label: '버추얼 싱어', shortLabel: '버추얼 싱어', color: '#33CCBB' },
    { name: 'ETC', label: '기타', shortLabel: '기타', color: '#8A94AD' }
  ];
  var UNIT_BY_NAME = {};
  UNITS.forEach(function (u) { UNIT_BY_NAME[u.name] = u; });
  /** 테마로 고를 수 있는 유닛 (기타 제외) */
  var THEME_UNIT_NAMES = ['LEO_NEED', 'MMJ', 'VBS', 'WONDERLANDS', 'NIGHTCODE', 'VIRTUAL_SINGER'];

  /** 난이도 6종. */
  var DIFFICULTIES = [
    { name: 'EASY', label: 'EASY', color: '#2ECC71' },
    { name: 'NORMAL', label: 'NORMAL', color: '#3498DB' },
    { name: 'HARD', label: 'HARD', color: '#F39C12' },
    { name: 'EXPERT', label: 'EXPERT', color: '#E74C3C' },
    { name: 'MASTER', label: 'MASTER', color: '#9B59B6' },
    { name: 'APPEND', label: 'APPEND', color: '#FF5FA2' }
  ];
  var DIFFICULTY_NAMES = DIFFICULTIES.map(function (d) { return d.name; });
  var DIFFICULTY_BY_NAME = {};
  DIFFICULTIES.forEach(function (d) { DIFFICULTY_BY_NAME[d.name] = d; });

  /** 클리어 상태. 순서(NONE < CLEAR < FC < AP)를 누적 카운트에 그대로 쓴다. */
  var STATUSES = [
    { name: 'NONE', label: '미클리어' },
    { name: 'CLEAR', label: '클리어' },
    { name: 'FC', label: 'FC' },
    { name: 'AP', label: 'AP' }
  ];
  var STATUS_BY_NAME = {};
  STATUSES.forEach(function (s) { STATUS_BY_NAME[s.name] = s; });

  /** 화면 모드 설정. */
  var APPEARANCES = [
    { name: 'SYSTEM', label: '시스템' },
    { name: 'DARK', label: '다크' },
    { name: 'LIGHT', label: '라이트' }
  ];
  var APPEARANCE_BY_NAME = {};
  APPEARANCES.forEach(function (a) { APPEARANCE_BY_NAME[a.name] = a; });

  /** 곡 목록 정렬 기준. */
  var SORTS = [
    { name: 'RECENT', label: '최근 수정순' },
    { name: 'CREATED', label: '등록순' },
    { name: 'TITLE', label: '이름순' },
    { name: 'LEVEL', label: '높은 레벨순' }
  ];
  var SORT_BY_NAME = {};
  SORTS.forEach(function (s) { SORT_BY_NAME[s.name] = s; });

  /** 통계의 레벨 구간. */
  var LEVEL_BUCKETS = [
    { label: 'Lv 1–20', min: 1, max: 20 },
    { label: 'Lv 21–25', min: 21, max: 25 },
    { label: 'Lv 26–28', min: 26, max: 28 },
    { label: 'Lv 29–30', min: 29, max: 30 },
    { label: 'Lv 31+', min: 31, max: MAX_LEVEL }
  ];

  /**
   * 유닛별 강조 테마 (Android Theme.kt 와 같은 값).
   * Leo/need(이치카 별하늘 블루 #33AAEE / 딥 네이비 #0D1B2A)를 기본으로 한다.
   */
  var UNIT_THEMES = {
    LEO_NEED: { accent: '#33AAEE', accentSoft: '#74C8F7', deep: '#0D1B2A', gradient: ['#0D1B2A', '#17527F', '#33AAEE'] },
    MMJ: { accent: '#88DD44', accentSoft: '#A9E877', deep: '#0F1F10', gradient: ['#0F1F10', '#2C5A1E', '#88DD44'] },
    VBS: { accent: '#EE1166', accentSoft: '#FF5D99', deep: '#220B16', gradient: ['#220B16', '#6A1238', '#EE1166'] },
    WONDERLANDS: { accent: '#FF9900', accentSoft: '#FFBB55', deep: '#241708', gradient: ['#241708', '#6E410B', '#FF9900'] },
    NIGHTCODE: { accent: '#884499', accentSoft: '#B98FDB', deep: '#170E23', gradient: ['#170E23', '#3E2157', '#884499'] },
    VIRTUAL_SINGER: { accent: '#33CCBB', accentSoft: '#74E3D6', deep: '#08211F', gradient: ['#08211F', '#12564E', '#33CCBB'] },
    ETC: { accent: '#8A94AD', accentSoft: '#AEB8CF', deep: '#141824', gradient: ['#141824', '#333B52', '#8A94AD'] }
  };

  // ---------------------------------------------------------------- 기본값 · 작은 도우미

  function unitFromName(name) {
    return UNIT_BY_NAME[name] ? name : 'ETC';
  }

  function unitOf(name) {
    return UNIT_BY_NAME[name] || UNIT_BY_NAME.ETC;
  }

  function themeFor(unitName) {
    return UNIT_THEMES[unitName] || UNIT_THEMES.LEO_NEED;
  }

  function difficultyFromName(name) {
    return DIFFICULTY_BY_NAME[name] ? name : null;
  }

  function statusFromName(name) {
    return STATUS_BY_NAME[name] ? name : 'NONE';
  }

  function appearanceFromName(name) {
    return APPEARANCE_BY_NAME[name] ? name : 'DARK';
  }

  function statusLabel(name) {
    return (STATUS_BY_NAME[name] || STATUS_BY_NAME.NONE).label;
  }

  function appearanceLabel(name) {
    return (APPEARANCE_BY_NAME[name] || APPEARANCE_BY_NAME.DARK).label;
  }

  function sortLabel(name) {
    return (SORT_BY_NAME[name] || SORT_BY_NAME.RECENT).label;
  }

  function clamp(value, min, max) {
    return value < min ? min : (value > max ? max : value);
  }

  function defaultProfile() {
    return { nickname: '이치카 팬', playerRank: 1, favoriteUnit: 'LEO_NEED', favoriteCharacter: '호시노 이치카', bio: '' };
  }

  function defaultSettings() {
    return { themeUnit: 'LEO_NEED', appearance: 'DARK' };
  }

  /** 난이도 기록 하나. 값이 없는 항목은 null 로 둔다. */
  function defaultRecord(level) {
    return {
      level: level || 0,
      status: 'NONE',
      score: null,
      perfect: null,
      great: null,
      good: null,
      bad: null,
      miss: null,
      memo: '',
      updatedAt: 0
    };
  }

  function defaultData() {
    return {
      profile: defaultProfile(),
      settings: defaultSettings(),
      songs: [],
      playLogs: [],
      seeded: false,
      catalogVersion: 0
    };
  }

  function newId(prefix) {
    var uuid = null;
    try {
      if (global.crypto && typeof global.crypto.randomUUID === 'function') uuid = global.crypto.randomUUID();
    } catch (e) { uuid = null; }
    if (!uuid) {
      uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = Math.floor(Math.random() * 16);
        var v = c === 'x' ? r : ((r & 0x3) | 0x8);
        return v.toString(16);
      });
    }
    return prefix + '_' + uuid;
  }

  function deepEqual(a, b) {
    if (a === b) return true;
    if (a == null || b == null) return a == null && b == null;
    if (typeof a !== 'object' || typeof b !== 'object') return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (Array.isArray(a)) {
      if (a.length !== b.length) return false;
      for (var i = 0; i < a.length; i++) if (!deepEqual(a[i], b[i])) return false;
      return true;
    }
    var ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (var j = 0; j < ka.length; j++) {
      if (!Object.prototype.hasOwnProperty.call(b, ka[j])) return false;
      if (!deepEqual(a[ka[j]], b[ka[j]])) return false;
    }
    return true;
  }

  function cloneJson(value) {
    return value == null ? value : JSON.parse(JSON.stringify(value));
  }

  // ---------------------------------------------------------------- 기록 도우미

  /** 판정 입력칸 중 하나라도 값이 들어갔는지 */
  function recHasJudgment(rec) {
    return !!rec && (rec.perfect != null || rec.great != null || rec.good != null || rec.bad != null || rec.miss != null);
  }

  /** 이 난이도에 남길 만한 기록이 하나라도 있는지 (레벨/상태/스코어) */
  function recHasContent(rec) {
    return !!rec && (rec.level > 0 || rec.status !== 'NONE' || rec.score != null);
  }

  /** 저장할 가치가 있는 기록인지 (판정만 적은 경우 포함) */
  function recIsNotEmpty(rec) {
    return !!rec && (recHasContent(rec) || recHasJudgment(rec) || !!(rec.memo && String(rec.memo).trim() !== ''));
  }

  /** 기록이 있는 난이도만 난이도 순으로 */
  function songRecordedDifficulties(song) {
    var out = [];
    if (!song || !song.records) return out;
    for (var i = 0; i < DIFFICULTY_NAMES.length; i++) {
      var d = DIFFICULTY_NAMES[i];
      if (song.records[d] && recIsNotEmpty(song.records[d])) out.push(d);
    }
    return out;
  }

  function songGetRecord(song, difficulty) {
    return (song && song.records && song.records[difficulty]) || null;
  }

  function songMaxLevel(song) {
    var max = 0;
    if (!song || !song.records) return 0;
    for (var i = 0; i < DIFFICULTY_NAMES.length; i++) {
      var rec = song.records[DIFFICULTY_NAMES[i]];
      if (rec && recHasContent(rec) && rec.level > max) max = rec.level;
    }
    return max;
  }

  function songUpdatedAt(song) {
    var max = song.createdAt || 0;
    if (song.records) {
      for (var i = 0; i < DIFFICULTY_NAMES.length; i++) {
        var rec = song.records[DIFFICULTY_NAMES[i]];
        if (rec && (rec.updatedAt || 0) > max) max = rec.updatedAt || 0;
      }
    }
    return max;
  }

  // ---------------------------------------------------------------- 계산 · 표시 형식

  /** (P*3 + G*2 + Good*1) / (total*3) * 100. 판정이 하나도 없으면 null. */
  function accuracyPercent(rec) {
    if (!rec) return null;
    var p = rec.perfect || 0;
    var g = rec.great || 0;
    var gd = rec.good || 0;
    var b = rec.bad || 0;
    var m = rec.miss || 0;
    var total = p + g + gd + b + m;
    if (total <= 0) return null;
    var weighted = p * 3.0 + g * 2.0 + gd * 1.0;
    return (weighted / (total * 3.0)) * 100.0;
  }

  function formatAccuracy(value) {
    return value == null ? '—' : value.toFixed(2) + '%';
  }

  function formatNumber(value) {
    var n = Math.round(Number(value) || 0);
    var neg = n < 0;
    var s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return neg ? '-' + s : s;
  }

  /** 0~1 비율을 백분율 문자열로. */
  function formatRate(rate) {
    return rate == null ? '—' : (rate * 100).toFixed(2) + '%';
  }

  function levelRangeLabel(min, max) {
    if (min == null && max == null) return '레벨 전체';
    if (min != null && max != null) return min === max ? 'Lv ' + min : 'Lv ' + min + '–' + max;
    if (min != null) return 'Lv ' + min + '+';
    return 'Lv –' + (max == null ? MAX_LEVEL : max);
  }

  // ---------------------------------------------------------------- 날짜

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatDate(millis) {
    var d = new Date(millis);
    return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate());
  }

  function formatDateTime(millis) {
    var d = new Date(millis);
    return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function isoDate(millis) {
    var d = new Date(millis);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function todayIso(now) {
    return isoDate(now == null ? Date.now() : now);
  }

  /** "방금 전", "5분 전", "3시간 전", "2일 전", 그 이상은 날짜+시각 형식. */
  function relativeTime(millis, now) {
    if (!millis || millis <= 0) return '—';
    var current = now == null ? Date.now() : now;
    var diff = current - millis;
    if (diff < 60000) return '방금 전';
    if (diff < 3600000) return Math.floor(diff / 60000) + '분 전';
    if (diff < 86400000) return Math.floor(diff / 3600000) + '시간 전';
    if (diff < 7 * 86400000) return Math.floor(diff / 86400000) + '일 전';
    return formatDateTime(millis);
  }

  // ---------------------------------------------------------------- 통계

  /** 차트로 집계하는 기록: 레벨·상태·스코어 중 하나라도 적은 난이도 기록 */
  function contentRecords(songs) {
    var out = [];
    for (var i = 0; i < songs.length; i++) {
      var records = songs[i].records || {};
      for (var j = 0; j < DIFFICULTY_NAMES.length; j++) {
        var rec = records[DIFFICULTY_NAMES[j]];
        if (rec && recHasContent(rec)) out.push(rec);
      }
    }
    return out;
  }

  function breakdownOf(records) {
    var ap = 0, fc = 0, clear = 0, none = 0;
    for (var i = 0; i < records.length; i++) {
      switch (records[i].status) {
        case 'AP': ap++; break;
        case 'FC': fc++; break;
        case 'CLEAR': clear++; break;
        default: none++; break;
      }
    }
    return { ap: ap, fc: fc, clear: clear, none: none, total: ap + fc + clear + none, cleared: ap + fc + clear, fcOrAbove: ap + fc };
  }

  function overallStats(songs) {
    var b = breakdownOf(contentRecords(songs));
    return {
      songCount: songs.length,
      chartCount: b.total,
      clearCount: b.cleared,
      fcCount: b.fcOrAbove,
      apCount: b.ap
    };
  }

  function ratioOf(stats, count) {
    if (stats.chartCount <= 0) return 0;
    var r = count / stats.chartCount;
    return r < 0 ? 0 : (r > 1 ? 1 : r);
  }

  function difficultyStats(songs) {
    return DIFFICULTIES.map(function (d) {
      var records = [];
      for (var i = 0; i < songs.length; i++) {
        var rec = songGetRecord(songs[i], d.name);
        if (rec && recHasContent(rec)) records.push(rec);
      }
      return { difficulty: d.name, breakdown: breakdownOf(records) };
    });
  }

  function levelBucketStats(songs) {
    var records = contentRecords(songs);
    return LEVEL_BUCKETS.map(function (bucket) {
      var inBucket = records.filter(function (r) { return r.level >= bucket.min && r.level <= bucket.max; });
      return { bucket: bucket, breakdown: breakdownOf(inBucket) };
    });
  }

  function unitStats(songs) {
    return UNITS.map(function (unit) {
      var unitSongs = songs.filter(function (s) { return s.unit === unit.name; });
      return { unit: unit.name, songCount: unitSongs.length, breakdown: breakdownOf(contentRecords(unitSongs)) };
    });
  }

  // ---------------------------------------------------------------- 곡 검색 · 필터

  function normalizeFilter(spec) {
    spec = spec || {};
    return {
      query: spec.query || '',
      unit: spec.unit || null,
      difficulty: spec.difficulty || null,
      status: spec.status || null,
      favoriteOnly: !!spec.favoriteOnly,
      minLevel: spec.minLevel == null ? null : spec.minLevel,
      maxLevel: spec.maxLevel == null ? null : spec.maxLevel,
      sort: SORT_BY_NAME[spec.sort] ? spec.sort : 'RECENT'
    };
  }

  function hasActiveChips(spec) {
    var s = normalizeFilter(spec);
    return s.unit != null || s.difficulty != null || s.status != null || s.favoriteOnly || s.minLevel != null || s.maxLevel != null;
  }

  function isDefaultFilter(spec) {
    var s = normalizeFilter(spec);
    return !hasActiveChips(s) && String(s.query).trim() === '' && s.sort === 'RECENT';
  }

  function filterSongs(songs, spec) {
    var s = normalizeFilter(spec);
    var q = s.query.trim().toLowerCase();
    var unit = s.unit;
    var diff = s.difficulty;
    var status = s.status;
    var minLevel = s.minLevel == null ? null : clamp(s.minLevel, 1, MAX_LEVEL);
    var maxLevel = s.maxLevel == null ? null : clamp(s.maxLevel, 1, MAX_LEVEL);
    var matched = [];

    for (var i = 0; i < songs.length; i++) {
      var song = songs[i];
      if (q) {
        var haystack = (song.title + ' ' + (song.altTitle || '') + ' ' + (song.artist || '')).toLowerCase();
        if (haystack.indexOf(q) === -1) continue;
      }
      if (s.favoriteOnly && !song.favorite) continue;
      if (unit != null && song.unit !== unit) continue;

      var candidates;
      if (diff != null) {
        var rec = songGetRecord(song, diff);
        if (!rec || !recHasContent(rec)) continue;
        candidates = [rec];
      } else {
        candidates = [];
        for (var d = 0; d < DIFFICULTY_NAMES.length; d++) {
          var r = songGetRecord(song, DIFFICULTY_NAMES[d]);
          if (r && recHasContent(r)) candidates.push(r);
        }
      }
      if (status != null) {
        var statusOk = false;
        for (var c = 0; c < candidates.length; c++) if (candidates[c].status === status) { statusOk = true; break; }
        if (!statusOk) continue;
      }
      if (minLevel != null || maxLevel != null) {
        var inRange = false;
        for (var k = 0; k < candidates.length; k++) {
          var cr = candidates[k];
          if ((minLevel == null || cr.level >= minLevel) && (maxLevel == null || cr.level <= maxLevel)) { inRange = true; break; }
        }
        if (!inRange) continue;
      }
      matched.push(song);
    }

    var out = matched.slice();
    if (s.sort === 'RECENT') {
      out.sort(function (a, b) { return songUpdatedAt(b) - songUpdatedAt(a); });
    } else if (s.sort === 'CREATED') {
      out.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
    } else if (s.sort === 'TITLE') {
      out.sort(function (a, b) {
        var sa = a.isSample ? 1 : 0, sb = b.isSample ? 1 : 0;
        if (sa !== sb) return sa - sb;
        var ta = String(a.title).toLowerCase(), tb = String(b.title).toLowerCase();
        return ta < tb ? -1 : (ta > tb ? 1 : 0);
      });
    } else if (s.sort === 'LEVEL') {
      out.sort(function (a, b) { return songMaxLevel(b) - songMaxLevel(a); });
    }
    return out;
  }

  // ---------------------------------------------------------------- 카탈로그 (한섭 전곡 DB)

  function parseCatalog(arr) {
    var out = [];
    if (!Array.isArray(arr)) return out;
    for (var i = 0; i < arr.length; i++) {
      var o = arr[i];
      if (!o || typeof o !== 'object') continue;
      var id = optString(o, 'id').trim();
      var title = optString(o, 'title').trim();
      if (!id || !title) continue;
      var records = {};
      var hasRecord = false;
      var diffObj = (o.difficulties && typeof o.difficulties === 'object') ? o.difficulties : null;
      if (diffObj) {
        for (var d = 0; d < DIFFICULTY_NAMES.length; d++) {
          var name = DIFFICULTY_NAMES[d];
          var lv = optInt(diffObj, name, 0);
          if (lv > 0) {
            records[name] = defaultRecord(clamp(lv, 1, MAX_LEVEL));
            hasRecord = true;
          }
        }
      }
      if (!hasRecord) continue;
      out.push({
        id: id.slice(0, 80),
        title: title.slice(0, 80),
        altTitle: optString(o, 'altTitle').trim().slice(0, 80),
        artist: optString(o, 'artist').trim().slice(0, 60),
        unit: unitFromName(optString(o, 'unit')),
        favorite: false,
        isSample: false,
        createdAt: 0,
        records: records
      });
    }
    return out;
  }

  function normalizeKey(text) {
    return String(text == null ? '' : text).trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function freshSong(cat) {
    return {
      id: cat.id,
      title: cat.title,
      altTitle: cat.altTitle,
      artist: cat.artist,
      unit: cat.unit,
      favorite: false,
      isSample: false,
      createdAt: 0,
      records: cloneJson(cat.records)
    };
  }

  function mergeOne(existing, cat) {
    var legacySample = !!existing.isSample;
    var title = legacySample ? cat.title : existing.title;
    var altTitle;
    if (existing.altTitle && String(existing.altTitle).trim() !== '') altTitle = existing.altTitle;
    else if (legacySample) altTitle = cat.altTitle;
    else if (cat.title && String(cat.title).trim() !== '' && cat.title !== title) altTitle = cat.title;
    else if (cat.altTitle && String(cat.altTitle).trim() !== '' && cat.altTitle !== title) altTitle = cat.altTitle;
    else altTitle = '';
    var artist = (legacySample || !existing.artist || String(existing.artist).trim() === '') ? cat.artist : existing.artist;
    var unit = legacySample ? cat.unit : unitFromName(existing.unit);

    var records = {};
    for (var i = 0; i < DIFFICULTY_NAMES.length; i++) {
      var name = DIFFICULTY_NAMES[i];
      var old = existing.records ? existing.records[name] : null;
      var catLevel = (cat.records && cat.records[name]) ? cat.records[name].level : 0;
      if (old && old.level === 0 && catLevel > 0) {
        records[name] = Object.assign({}, old, { level: catLevel });
      } else if (old && recIsNotEmpty(old)) {
        records[name] = old;
      } else if (catLevel > 0) {
        records[name] = defaultRecord(catLevel);
      }
    }
    return Object.assign({}, existing, {
      title: title,
      altTitle: altTitle,
      artist: artist,
      unit: unit,
      isSample: false,
      records: records
    });
  }

  /**
   * 번들된 한섭 전곡 DB(songs_kr.json)를 기존 데이터에 비파괴적으로 합친다.
   * - 사용자가 적은 클리어 상태·스코어·판정·메모·즐겨찾기는 그대로 둔다.
   * - 기존 곡과 카탈로그 곡은 id 또는 제목(한국어 제목·원제 모두)으로 매칭한다.
   * - 기존 난이도 기록에 레벨이 비어 있으면 카탈로그 레벨로 채우고,
   *   카탈로그에만 있는 난이도는 미클리어(레벨만 채운) 기록으로 추가한다.
   * - 카탈로그에 없는 기존 곡(사용자가 직접 추가한 곡 포함)은 건드리지 않는다.
   * - v1.0의 샘플 6곡(isSample = true)은 카탈로그 곡으로 승격된다.
   */
  function syncCatalog(data, catalog) {
    if (!catalog || catalog.length === 0) {
      return { data: data, addedCount: 0, updatedCount: 0, totalCount: data.songs.length, changed: false };
    }
    var byId = {};
    var byTitle = {};
    for (var i = 0; i < catalog.length; i++) {
      var c = catalog[i];
      byId[c.id] = c;
      var key = normalizeKey(c.title);
      if (key && !Object.prototype.hasOwnProperty.call(byTitle, key)) byTitle[key] = c;
      if (c.altTitle && String(c.altTitle).trim() !== '') {
        var altKey = normalizeKey(c.altTitle);
        if (altKey && !Object.prototype.hasOwnProperty.call(byTitle, altKey)) byTitle[altKey] = c;
      }
    }

    var matched = {};
    var songs = [];
    var updated = 0;
    for (var s = 0; s < data.songs.length; s++) {
      var song = data.songs[s];
      var match = null;
      if (Object.prototype.hasOwnProperty.call(byId, song.id) && !matched[song.id]) match = byId[song.id];
      if (!match) {
        var keys = [song.title, song.altTitle];
        for (var k = 0; k < keys.length; k++) {
          var nk = normalizeKey(keys[k]);
          if (!nk) continue;
          var found = Object.prototype.hasOwnProperty.call(byTitle, nk) ? byTitle[nk] : null;
          if (found && !matched[found.id]) { match = found; break; }
        }
      }
      if (!match) {
        songs.push(song);
      } else {
        matched[match.id] = true;
        var merged = mergeOne(song, match);
        if (!deepEqual(merged, song)) updated++;
        songs.push(merged);
      }
    }

    var added = [];
    for (var j = 0; j < catalog.length; j++) {
      if (!matched[catalog[j].id]) added.push(freshSong(catalog[j]));
    }

    var mergedData = Object.assign({}, data, {
      songs: songs.concat(added),
      seeded: true,
      catalogVersion: CATALOG_VERSION
    });
    return {
      data: mergedData,
      addedCount: added.length,
      updatedCount: updated,
      totalCount: mergedData.songs.length,
      changed: added.length > 0 || updated > 0
    };
  }

  // ---------------------------------------------------------------- JSON 읽기 (Android SekaiRepository 이식)

  function optString(o, key) {
    if (!o) return '';
    var v = o[key];
    if (v == null) return '';
    return String(v);
  }

  function strictInt(v) {
    if (v == null) return null;
    if (typeof v === 'number') {
      if (!isFinite(v)) return null;
      return Math.trunc(v);
    }
    var s = String(v).trim();
    if (!/^[+-]?\d+$/.test(s)) return null;
    var n = parseInt(s, 10);
    return isFinite(n) ? n : null;
  }

  /** org.json 의 optInt(key, fallback) 과 비슷하게 동작한다. */
  function optInt(o, key, fallback) {
    if (!o || o[key] == null) return fallback;
    var n = strictInt(o[key]);
    return n == null ? fallback : n;
  }

  function optLong(o, key, fallback) {
    return optInt(o, key, fallback);
  }

  function optDouble(o, key) {
    if (!o || o[key] == null) return NaN;
    if (typeof o[key] === 'number') return o[key];
    var s = String(o[key]).trim();
    if (s === '') return NaN;
    return Number(s);
  }

  function optBoolean(o, key, fallback) {
    if (!o || o[key] == null) return fallback;
    var v = o[key];
    if (typeof v === 'boolean') return v;
    if (typeof v === 'string') {
      var s = v.toLowerCase();
      if (s === 'true') return true;
      if (s === 'false') return false;
    }
    return fallback;
  }

  /** o.optString(key).trim().toIntOrNull() */
  function optNullableInt(o, key) {
    if (!o || o[key] == null) return null;
    return strictInt(o[key]);
  }

  function parseRecord(o) {
    if (!o || typeof o !== 'object') return defaultRecord(0);
    return {
      level: clamp(optInt(o, 'level', 0), 0, MAX_LEVEL),
      status: statusFromName(optString(o, 'status')),
      score: atLeastZero(optNullableInt(o, 'score')),
      perfect: atLeastZero(optNullableInt(o, 'perfect')),
      great: atLeastZero(optNullableInt(o, 'great')),
      good: atLeastZero(optNullableInt(o, 'good')),
      bad: atLeastZero(optNullableInt(o, 'bad')),
      miss: atLeastZero(optNullableInt(o, 'miss')),
      memo: optString(o, 'memo').slice(0, 200),
      updatedAt: optLong(o, 'updatedAt', 0)
    };
  }

  function atLeastZero(v) {
    return v == null ? null : Math.max(0, v);
  }

  function parseSong(o) {
    if (!o || typeof o !== 'object') return null;
    var title = optString(o, 'title').trim();
    if (!title) return null;
    var id = optString(o, 'id').trim() || newId('song');
    var records = {};
    var recObj = o.records && typeof o.records === 'object' ? o.records : null;
    if (recObj) {
      for (var i = 0; i < DIFFICULTY_NAMES.length; i++) {
        var d = DIFFICULTY_NAMES[i];
        var r = recObj[d];
        if (!r || typeof r !== 'object') continue;
        var rec = parseRecord(r);
        if (recIsNotEmpty(rec)) records[d] = rec;
      }
    }
    return {
      id: id.slice(0, 80),
      title: title.slice(0, 80),
      altTitle: optString(o, 'altTitle').trim().slice(0, 80),
      artist: optString(o, 'artist').trim().slice(0, 60),
      unit: unitFromName(optString(o, 'unit')),
      favorite: optBoolean(o, 'favorite', false),
      isSample: optBoolean(o, 'isSample', false),
      createdAt: optLong(o, 'createdAt', 0),
      records: records
    };
  }

  function parsePlayLog(o) {
    if (!o || typeof o !== 'object') return null;
    var title = optString(o, 'songTitle').trim();
    if (!title) return null;
    var diff = difficultyFromName(optString(o, 'difficulty'));
    if (!diff) return null;
    var accuracy = null;
    if (o.accuracy != null) {
      var a = optDouble(o, 'accuracy');
      if (!isNaN(a)) accuracy = a;
    }
    var songId = optString(o, 'songId').trim();
    return {
      id: optString(o, 'id').trim() || newId('log'),
      songId: songId ? songId : null,
      songTitle: title.slice(0, 80),
      difficulty: diff,
      status: statusFromName(optString(o, 'status')),
      score: atLeastZero(optNullableInt(o, 'score')),
      accuracy: accuracy,
      timestamp: optLong(o, 'timestamp', 0),
      memo: optString(o, 'memo').slice(0, 200)
    };
  }

  function parseProfile(o) {
    if (!o || typeof o !== 'object') return defaultProfile();
    return {
      nickname: optString(o, 'nickname').trim().slice(0, 20) || '이치카 팬',
      playerRank: clamp(optInt(o, 'playerRank', 1), 0, 9999),
      favoriteUnit: unitFromName(optString(o, 'favoriteUnit')),
      favoriteCharacter: optString(o, 'favoriteCharacter').trim().slice(0, 30) || '호시노 이치카',
      bio: optString(o, 'bio').slice(0, 200)
    };
  }

  function parseSettings(o) {
    if (!o || typeof o !== 'object') return defaultSettings();
    var parsedTheme = unitFromName(optString(o, 'themeUnit'));
    return {
      themeUnit: parsedTheme === 'ETC' ? 'LEO_NEED' : parsedTheme,
      appearance: appearanceFromName(optString(o, 'appearance'))
    };
  }

  function parseArray(arr, parseFn) {
    var out = [];
    if (!Array.isArray(arr)) return out;
    var limit = Math.min(arr.length, MAX_LOGS);
    for (var i = 0; i < limit; i++) {
      var obj = arr[i];
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) continue;
      var item = parseFn(obj);
      if (item == null) continue;
      out.push(item);
    }
    return out;
  }

  function distinctById(list) {
    var seen = {};
    var out = [];
    for (var i = 0; i < list.length; i++) {
      if (Object.prototype.hasOwnProperty.call(seen, list[i].id)) continue;
      seen[list[i].id] = true;
      out.push(list[i]);
    }
    return out;
  }

  function parseData(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return defaultData();
    var songs = distinctById(parseArray(o.songs, parseSong)).slice(0, MAX_SONGS);
    var playLogs = distinctById(parseArray(o.playLogs, parsePlayLog)).slice(0, MAX_LOGS);
    return {
      profile: parseProfile(o.profile),
      settings: parseSettings(o.settings),
      songs: songs,
      playLogs: playLogs,
      seeded: optBoolean(o, 'seeded', false),
      catalogVersion: optInt(o, 'catalogVersion', 0)
    };
  }

  /**
   * 저장된 문자열(또는 백업 문자열)을 읽어 SekaiData 로 바꾼다. 실패하면 null.
   * 예전 버전 백업에 남아 있는 crystalLogs / gachaEntries 같은 모르는 키는 그냥 무시한다.
   */
  function parseStored(raw) {
    if (typeof raw !== 'string' || raw.trim() === '') return null;
    try {
      var o = JSON.parse(raw);
      if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
      return parseData(o);
    } catch (e) {
      return null;
    }
  }

  /**
   * 백업 JSON 문자열을 검증해서 읽는다.
   * JSON 형식이 아니거나 곡 목록(songs)이 없으면 null 을 돌려준다.
   */
  function parseBackup(raw) {
    if (typeof raw !== 'string') return null;
    var text = raw.replace(/^\uFEFF/, '').trim();
    if (!text || text.charAt(0) !== '{') return null;
    try {
      var o = JSON.parse(text);
      if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
      if (!Object.prototype.hasOwnProperty.call(o, 'songs') || !Array.isArray(o.songs)) return null;
      var parsed = parseData(o);
      if (!parsed) return null;
      return Object.assign({}, parsed, { seeded: true });
    } catch (e) {
      return null;
    }
  }

  // ---------------------------------------------------------------- JSON 쓰기

  function recordToJson(rec) {
    var o = {};
    o.level = rec.level || 0;
    o.status = rec.status || 'NONE';
    if (rec.score != null) o.score = rec.score;
    if (rec.perfect != null) o.perfect = rec.perfect;
    if (rec.great != null) o.great = rec.great;
    if (rec.good != null) o.good = rec.good;
    if (rec.bad != null) o.bad = rec.bad;
    if (rec.miss != null) o.miss = rec.miss;
    o.memo = rec.memo == null ? '' : rec.memo;
    o.updatedAt = rec.updatedAt || 0;
    return o;
  }

  function songToJson(s) {
    var records = {};
    for (var i = 0; i < DIFFICULTY_NAMES.length; i++) {
      var d = DIFFICULTY_NAMES[i];
      var rec = s.records ? s.records[d] : null;
      if (rec) records[d] = recordToJson(rec);
    }
    return {
      id: s.id,
      title: s.title,
      altTitle: s.altTitle || '',
      artist: s.artist || '',
      unit: unitFromName(s.unit),
      favorite: !!s.favorite,
      isSample: !!s.isSample,
      createdAt: s.createdAt || 0,
      records: records
    };
  }

  function playLogToJson(l) {
    var o = { id: l.id };
    if (l.songId != null && l.songId !== '') o.songId = l.songId;
    o.songTitle = l.songTitle;
    o.difficulty = l.difficulty;
    o.status = l.status || 'NONE';
    if (l.score != null) o.score = l.score;
    if (l.accuracy != null) o.accuracy = l.accuracy;
    o.timestamp = l.timestamp || 0;
    o.memo = l.memo == null ? '' : l.memo;
    return o;
  }

  function toJsonObject(d, exportedAt) {
    var o = { schema: SCHEMA, app: APP_NAME };
    if (exportedAt != null) o.exportedAt = exportedAt;
    o.seeded = !!d.seeded;
    o.catalogVersion = d.catalogVersion || 0;
    o.profile = {
      nickname: d.profile.nickname,
      playerRank: d.profile.playerRank,
      favoriteUnit: d.profile.favoriteUnit,
      favoriteCharacter: d.profile.favoriteCharacter,
      bio: d.profile.bio
    };
    o.settings = {
      themeUnit: d.settings.themeUnit,
      appearance: d.settings.appearance
    };
    o.songs = (d.songs || []).map(songToJson);
    o.playLogs = (d.playLogs || []).map(playLogToJson);
    return o;
  }

  /** localStorage 저장용 (Android 의 save() 와 같은 압축 JSON). */
  function serializeForStorage(d) {
    return JSON.stringify(toJsonObject(d, null));
  }

  /** 백업 파일용 (읽기 좋게 들여쓰기, exportedAt 포함). */
  function exportJson(d, exportedAt) {
    var stamp = exportedAt == null ? Date.now() : exportedAt;
    return JSON.stringify(toJsonObject(d, stamp), null, 2);
  }

  // ---------------------------------------------------------------- 데이터 변경 (Android SekaiViewModel 이식)

  function saveProfile(data, profile) {
    var cleaned = {
      nickname: String(profile.nickname == null ? '' : profile.nickname).trim().slice(0, 20) || '이치카 팬',
      playerRank: clamp(Math.trunc(Number(profile.playerRank) || 0), 0, 9999),
      favoriteUnit: unitFromName(profile.favoriteUnit),
      favoriteCharacter: String(profile.favoriteCharacter == null ? '' : profile.favoriteCharacter).trim().slice(0, 30) || '호시노 이치카',
      bio: String(profile.bio == null ? '' : profile.bio).trim().slice(0, 200)
    };
    return Object.assign({}, data, { profile: cleaned });
  }

  function setThemeUnit(data, unit) {
    var safe = unit === 'ETC' ? 'LEO_NEED' : (UNIT_BY_NAME[unit] ? unit : 'LEO_NEED');
    return Object.assign({}, data, { settings: Object.assign({}, data.settings, { themeUnit: safe }) });
  }

  function setAppearance(data, mode) {
    return Object.assign({}, data, { settings: Object.assign({}, data.settings, { appearance: appearanceFromName(mode) }) });
  }

  function addSong(data, fields) {
    var t = String(fields.title == null ? '' : fields.title).trim();
    if (!t) return { ok: false, data: data, song: null };
    var song = {
      id: newId('song'),
      title: t.slice(0, 80),
      altTitle: String(fields.altTitle == null ? '' : fields.altTitle).trim().slice(0, 80),
      artist: String(fields.artist == null ? '' : fields.artist).trim().slice(0, 60),
      unit: unitFromName(fields.unit),
      favorite: !!fields.favorite,
      isSample: false,
      createdAt: Date.now(),
      records: {}
    };
    return { ok: true, data: Object.assign({}, data, { songs: [song].concat(data.songs) }), song: song };
  }

  function updateSong(data, id, fields) {
    var t = String(fields.title == null ? '' : fields.title).trim();
    if (!t) return { ok: false, data: data };
    var next = Object.assign({}, data, {
      songs: data.songs.map(function (s) {
        if (s.id !== id) return s;
        return Object.assign({}, s, {
          title: t.slice(0, 80),
          altTitle: String(fields.altTitle == null ? '' : fields.altTitle).trim().slice(0, 80),
          artist: String(fields.artist == null ? '' : fields.artist).trim().slice(0, 60),
          unit: unitFromName(fields.unit),
          favorite: !!fields.favorite
        });
      })
    });
    return { ok: true, data: next };
  }

  function toggleFavorite(data, id) {
    return Object.assign({}, data, {
      songs: data.songs.map(function (s) {
        if (s.id !== id) return s;
        return Object.assign({}, s, { favorite: !s.favorite });
      })
    });
  }

  function deleteSong(data, id) {
    return Object.assign({}, data, {
      songs: data.songs.filter(function (s) { return s.id !== id; })
    });
  }

  function deleteRecord(data, songId, difficulty) {
    return Object.assign({}, data, {
      songs: data.songs.map(function (s) {
        if (s.id !== songId) return s;
        var records = Object.assign({}, s.records);
        delete records[difficulty];
        return Object.assign({}, s, { records: records });
      })
    });
  }

  /**
   * 난이도 기록을 저장한다.
   * 상태가 미클리어가 아니거나 스코어가 있으면 재생 기록(playLogs) 맨 앞에 한 줄 남긴다.
   */
  function saveRecord(data, songId, difficulty, record) {
    if (!recIsNotEmpty(record)) return deleteRecord(data, songId, difficulty);
    var now = Date.now();
    var song = null;
    for (var i = 0; i < data.songs.length; i++) if (data.songs[i].id === songId) { song = data.songs[i]; break; }
    if (!song) return data;

    var cleaned = {
      level: record.level > 0 ? Math.min(record.level, MAX_LEVEL) : 0,
      status: statusFromName(record.status),
      score: record.score != null ? Math.max(0, record.score) : null,
      perfect: record.perfect != null ? Math.max(0, record.perfect) : null,
      great: record.great != null ? Math.max(0, record.great) : null,
      good: record.good != null ? Math.max(0, record.good) : null,
      bad: record.bad != null ? Math.max(0, record.bad) : null,
      miss: record.miss != null ? Math.max(0, record.miss) : null,
      memo: String(record.memo == null ? '' : record.memo).trim().slice(0, 200),
      updatedAt: now
    };
    var newSongs = data.songs.map(function (s) {
      if (s.id !== songId) return s;
      var records = Object.assign({}, s.records);
      records[difficulty] = cleaned;
      return Object.assign({}, s, { records: records });
    });
    var newLogs = data.playLogs;
    if (cleaned.status !== 'NONE' || cleaned.score != null) {
      var log = {
        id: newId('log'),
        songId: song.id,
        songTitle: song.title,
        difficulty: difficulty,
        status: cleaned.status,
        score: cleaned.score,
        accuracy: accuracyPercent(cleaned),
        timestamp: now,
        memo: cleaned.memo
      };
      newLogs = [log].concat(data.playLogs).slice(0, MAX_PLAY_LOGS);
    }
    return Object.assign({}, data, { songs: newSongs, playLogs: newLogs });
  }

  /** 백업에서 복원: 설정을 안전하게 다듬고, 빠진 한섭 전곡 목록은 다시 채운다. */
  function replaceAll(imported, catalog) {
    var safeSettings = Object.assign({}, imported.settings, {
      themeUnit: imported.settings.themeUnit === 'ETC' ? 'LEO_NEED' : imported.settings.themeUnit
    });
    var prepared = Object.assign({}, imported, { settings: safeSettings, seeded: true, catalogVersion: 0 });
    return syncCatalog(prepared, catalog).data;
  }

  /** 한섭 전곡 DB를 다시 동기화한다 (사용자 기록은 그대로). */
  function resyncCatalog(data, catalog) {
    return syncCatalog(data, catalog);
  }

  // ---------------------------------------------------------------- 친구 공유 (프로필 · 채보 기록)

  function defaultShareRandom() {
    try {
      if (global.crypto && typeof global.crypto.getRandomValues === 'function') {
        var arr = new Uint32Array(1);
        global.crypto.getRandomValues(arr);
        return arr[0] / 4294967296;
      }
    } catch (e) { /* 아래 Math.random 으로 대체 */ }
    return Math.random();
  }

  /** 6자리 친구 코드를 만든다 (예: SK4829). rand 는 0~1 난수 함수(검증용). */
  function generateShareCode(rand) {
    var r = typeof rand === 'function' ? rand : defaultShareRandom;
    var out = '';
    for (var i = 0; i < SHARE_CODE_LENGTH; i++) {
      var v = r();
      if (!(v >= 0 && v < 1)) v = 0;
      out += SHARE_CODE_ALPHABET.charAt(Math.floor(v * SHARE_CODE_ALPHABET.length) % SHARE_CODE_ALPHABET.length);
    }
    return out;
  }

  /** 입력된 친구 코드를 정리한다: 대문자 · 영숫자만 · 최대 6자리. */
  function normalizeShareCode(raw) {
    return String(raw == null ? '' : raw).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, SHARE_CODE_LENGTH);
  }

  /** 6자리 대문자·숫자(0 · O · 1 · I 제외)인지 검사한다. */
  function isValidShareCode(code) {
    return typeof code === 'string' && /^[A-HJ-NP-Z2-9]{6}$/.test(code);
  }

  /** 사용자가 직접 적은 기록(상태 · 스코어 · 판정 · 메모 중 하나라도 있음). 카탈로그 기본값은 제외. */
  function recHasPlayerData(rec) {
    if (!rec) return false;
    if (rec.status !== 'NONE') return true;
    if (rec.score != null) return true;
    if (recHasJudgment(rec)) return true;
    return !!(rec.memo && String(rec.memo).trim() !== '');
  }

  /**
   * 공유용 채보 기록 목록: 사용자가 실제로 남긴 기록만(미플레이 카탈로그 기본값 제외),
   * 최근 수정순으로 최대 maxCount개. 문서 크기 상한(MAX_SHARED_CHARS)을 넘지 않게 자른다.
   */
  function sharedRecordEntries(data, maxCount) {
    var cap = maxCount == null ? MAX_SHARED_RECORDS : Math.max(0, Math.trunc(maxCount));
    var songs = (data && data.songs) || [];
    var rows = [];
    for (var i = 0; i < songs.length; i++) {
      var song = songs[i];
      if (!song || !song.records) continue;
      for (var d = 0; d < DIFFICULTY_NAMES.length; d++) {
        var diff = DIFFICULTY_NAMES[d];
        var rec = song.records[diff];
        if (!recHasPlayerData(rec)) continue;
        var acc = accuracyPercent(rec);
        rows.push({
          songId: String(song.id || '').slice(0, 80),
          title: String(song.title || '').slice(0, 80),
          altTitle: String(song.altTitle || '').slice(0, 80),
          unit: unitFromName(song.unit),
          difficulty: diff,
          level: rec.level > 0 ? rec.level : 0,
          status: statusFromName(rec.status),
          score: rec.score == null ? null : Math.max(0, Math.trunc(rec.score)),
          accuracy: acc == null ? null : Math.round(acc * 100) / 100,
          memo: String(rec.memo == null ? '' : rec.memo).trim().slice(0, 200),
          updatedAt: rec.updatedAt || 0
        });
      }
    }
    rows.sort(function (a, b) { return b.updatedAt - a.updatedAt; });
    var out = [];
    var chars = 0;
    for (var k = 0; k < rows.length && out.length < cap; k++) {
      var row = rows[k];
      delete row.updatedAt;
      var size = JSON.stringify(row).length;
      if (out.length > 0 && chars + size > MAX_SHARED_CHARS) break;
      chars += size;
      out.push(row);
    }
    return out;
  }

  /** 공유용 최근 플레이(playLogs 최신순 최대 10개). 원제·레벨은 곡 정보에서 채운다. */
  function sharedRecentPlays(data, maxCount) {
    var cap = maxCount == null ? MAX_SHARED_RECENT : Math.max(0, Math.trunc(maxCount));
    var songs = (data && data.songs) || [];
    var logs = (data && data.playLogs) || [];
    var byId = {};
    for (var i = 0; i < songs.length; i++) if (songs[i]) byId[songs[i].id] = songs[i];
    var out = [];
    for (var j = 0; j < logs.length && out.length < cap; j++) {
      var log = logs[j];
      if (!log) continue;
      var diff = difficultyFromName(log.difficulty);
      if (!diff) continue;
      var song = log.songId ? byId[log.songId] : null;
      var rec = song && song.records ? song.records[diff] : null;
      out.push({
        songTitle: String(log.songTitle || '').slice(0, 80),
        altTitle: song ? String(song.altTitle || '').slice(0, 80) : '',
        difficulty: diff,
        level: rec && rec.level > 0 ? rec.level : 0,
        status: statusFromName(log.status),
        score: log.score == null ? null : Math.max(0, Math.trunc(log.score)),
        accuracy: log.accuracy == null ? null : Math.round(Number(log.accuracy) * 100) / 100,
        playedAt: log.timestamp > 0 ? new Date(log.timestamp).toISOString() : ''
      });
    }
    return out;
  }

  /** 공유 프로필의 요약 통계(통계 탭의 overallStats 와 같은 값). */
  function sharedStats(data) {
    var overall = overallStats((data && data.songs) || []);
    return {
      totalSongs: overall.songCount,
      recordedCharts: overall.chartCount,
      clearCount: overall.clearCount,
      fcCount: overall.fcCount,
      apCount: overall.apCount
    };
  }

  /**
   * Firestore profiles/{uid} 문서에 넣을 공유 프로필을 만든다.
   * (uid 와 저장 시각은 cloud.js 가 붙인다.)
   */
  function buildSharedProfile(data, opts) {
    opts = opts || {};
    var profile = (data && data.profile) || defaultProfile();
    var code = normalizeShareCode(opts.shareCode || '');
    return {
      username: normalizeUsername(opts.username || '').slice(0, 20),
      shareCode: isValidShareCode(code) ? code : '',
      nickname: String(profile.nickname == null ? '' : profile.nickname).trim().slice(0, 20) || '이치카 팬',
      rank: clamp(Math.trunc(Number(profile.playerRank) || 0), 0, 9999),
      favoriteUnit: unitFromName(profile.favoriteUnit),
      favoriteCharacter: String(profile.favoriteCharacter == null ? '' : profile.favoriteCharacter).trim().slice(0, 30) || '호시노 이치카',
      bio: String(profile.bio == null ? '' : profile.bio).trim().slice(0, 200),
      isPublic: opts.isPublic !== false,
      stats: sharedStats(data),
      recentPlays: sharedRecentPlays(data),
      records: sharedRecordEntries(data),
      schemaVersion: 1,
      updatedAt: opts.updatedAt || new Date().toISOString()
    };
  }

  function parseSharedTime(value) {
    if (typeof value === 'string') return Date.parse(value) || 0;
    if (typeof value === 'number') return value;
    if (value && typeof value === 'object') {
      if (typeof value.toDate === 'function') {
        try { return value.toDate().getTime() || 0; } catch (e) { return 0; }
      }
      if (typeof value.seconds === 'number') return value.seconds * 1000;
    }
    return 0;
  }

  /** 친구 문서(Firestore 에서 읽은 값)를 화면에 안전하게 그릴 수 있는 형태로 다듬는다. */
  function parseSharedProfile(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
    var stats = (o.stats && typeof o.stats === 'object') ? o.stats : {};
    var rawRecords = Array.isArray(o.records) ? o.records : [];
    var records = [];
    for (var i = 0; i < rawRecords.length && records.length < MAX_SHARED_RECORDS; i++) {
      var r = rawRecords[i];
      if (!r || typeof r !== 'object') continue;
      var rdiff = difficultyFromName(optString(r, 'difficulty'));
      if (!rdiff) continue;
      var racc = null;
      if (r.accuracy != null && isFinite(Number(r.accuracy))) racc = Number(r.accuracy);
      records.push({
        songId: optString(r, 'songId').slice(0, 80),
        title: optString(r, 'title').trim().slice(0, 80),
        altTitle: optString(r, 'altTitle').trim().slice(0, 80),
        unit: unitFromName(optString(r, 'unit')),
        difficulty: rdiff,
        level: clamp(optInt(r, 'level', 0), 0, MAX_LEVEL),
        status: statusFromName(optString(r, 'status')),
        score: atLeastZero(optNullableInt(r, 'score')),
        accuracy: racc,
        memo: optString(r, 'memo').slice(0, 200)
      });
    }
    var rawRecent = Array.isArray(o.recentPlays) ? o.recentPlays : [];
    var recent = [];
    for (var j = 0; j < rawRecent.length && recent.length < MAX_SHARED_RECENT; j++) {
      var p = rawRecent[j];
      if (!p || typeof p !== 'object') continue;
      var pdiff = difficultyFromName(optString(p, 'difficulty'));
      if (!pdiff) continue;
      var pacc = null;
      if (p.accuracy != null && isFinite(Number(p.accuracy))) pacc = Number(p.accuracy);
      recent.push({
        songTitle: optString(p, 'songTitle').trim().slice(0, 80),
        altTitle: optString(p, 'altTitle').trim().slice(0, 80),
        difficulty: pdiff,
        level: clamp(optInt(p, 'level', 0), 0, MAX_LEVEL),
        status: statusFromName(optString(p, 'status')),
        score: atLeastZero(optNullableInt(p, 'score')),
        accuracy: pacc,
        playedAt: optString(p, 'playedAt').slice(0, 40)
      });
    }
    return {
      uid: optString(o, 'uid').slice(0, 80),
      username: normalizeUsername(optString(o, 'username')).slice(0, 20),
      shareCode: normalizeShareCode(optString(o, 'shareCode')),
      nickname: optString(o, 'nickname').trim().slice(0, 20) || '이름 없는 친구',
      rank: clamp(optInt(o, 'rank', 1), 0, 9999),
      favoriteUnit: unitFromName(optString(o, 'favoriteUnit')),
      favoriteCharacter: optString(o, 'favoriteCharacter').trim().slice(0, 30),
      bio: optString(o, 'bio').slice(0, 200),
      isPublic: optBoolean(o, 'isPublic', false),
      stats: {
        totalSongs: Math.max(0, optInt(stats, 'totalSongs', 0)),
        recordedCharts: Math.max(0, optInt(stats, 'recordedCharts', 0)),
        clearCount: Math.max(0, optInt(stats, 'clearCount', 0)),
        fcCount: Math.max(0, optInt(stats, 'fcCount', 0)),
        apCount: Math.max(0, optInt(stats, 'apCount', 0))
      },
      recentPlays: recent,
      records: records,
      updatedAt: parseSharedTime(o.updatedAt)
    };
  }

  // ---------------------------------------------------------------- 계정 (아이디 + 비밀번호)

  var EMAIL_DOMAIN = 'sekai-record.app';
  var USERNAME_PATTERN = /^[a-z0-9_.-]{3,20}$/;
  var MIN_PASSWORD_LENGTH = 6;
  var MAX_PASSWORD_LENGTH = 72;

  /** 아이디는 앞뒤 공백을 지우고 소문자로 맞춘다. */
  function normalizeUsername(value) {
    return String(value == null ? '' : value).trim().toLowerCase();
  }

  /** 아이디 형식: 소문자·숫자·_ . - 로 3~20자 (정규화한 값을 넣는다) */
  function isValidUsername(value) {
    return USERNAME_PATTERN.test(String(value == null ? '' : value));
  }

  /**
   * 아이디를 Firebase Email/Password 로그인용 합성 이메일로 바꾼다.
   * (화면에는 아이디만 보여 주고 이 도메인은 알리지 않는다. Android 앱과 같은 규칙)
   */
  function usernameToEmail(username) {
    var u = normalizeUsername(username);
    return isValidUsername(u) ? u + '@' + EMAIL_DOMAIN : '';
  }

  function isValidPassword(password) {
    return typeof password === 'string' && password.length >= MIN_PASSWORD_LENGTH && password.length <= MAX_PASSWORD_LENGTH;
  }

  /** 아이디 검증. 문제가 있으면 한국어 안내 문구, 없으면 null. (Android ShareLogic.usernameError 와 같은 문구) */
  function usernameError(username) {
    var u = username == null ? '' : String(username);
    if (u === '') return '아이디를 입력해 주세요.';
    if (!isValidUsername(u)) return '아이디는 3~20자의 영문 소문자, 숫자, 밑줄(_), 점(.), 하이픈(-)만 쓸 수 있어요.';
    return null;
  }

  /**
   * 서버(profiles/{uid})에서 읽은 프로필·기록을 이 기기 기록에 병합한다.
   * - 프로필(닉네임·랭크·최애·소개)은 서버 값으로 맞춘다.
   * - 기록은 서버에 있는 곡·난이도만 덮어쓰고(판정 횟수는 이 기기 값이 있으면 유지), 없던 기록은 새로 넣는다.
   */
  function importSharedProfile(data, profile) {
    if (!data || !Array.isArray(data.songs) || !profile) {
      return { data: data, applied: 0, added: 0, updated: 0, skipped: 0, profileApplied: false };
    }
    var byId = {};
    for (var i = 0; i < data.songs.length; i++) if (data.songs[i]) byId[data.songs[i].id] = data.songs[i];
    var serverRecords = Array.isArray(profile.records) ? profile.records : [];
    var updates = {};
    var added = 0, updated = 0, skipped = 0;
    var now = Date.now();
    for (var j = 0; j < serverRecords.length; j++) {
      var r = serverRecords[j];
      if (!r || !r.difficulty || !DIFFICULTY_BY_NAME[r.difficulty]) { skipped++; continue; }
      var song = (r.songId && byId[r.songId]) ? byId[r.songId] : null;
      if (!song) {
        for (var k = 0; k < data.songs.length; k++) {
          var s = data.songs[k];
          if (!s) continue;
          if ((r.title && s.title === r.title) || (r.altTitle && s.altTitle === r.altTitle)) { song = s; break; }
        }
      }
      if (!song) { skipped++; continue; }
      var existing = song.records && song.records[r.difficulty] ? song.records[r.difficulty] : null;
      var base = existing ? parseRecord(existing) : defaultRecord(0);
      var incoming = {
        level: r.level > 0 ? r.level : base.level,
        status: statusFromName(r.status),
        score: r.score == null ? null : Math.max(0, Math.trunc(r.score)),
        memo: String(r.memo == null ? '' : r.memo).trim().slice(0, 200)
      };
      var hasData = incoming.status !== 'NONE' || incoming.score != null || incoming.memo !== '';
      if (!hasData) { skipped++; continue; }
      var merged = Object.assign({}, base, incoming);
      var same = !!existing &&
        base.level === merged.level && base.status === merged.status &&
        (base.score == null ? merged.score == null : base.score === merged.score) &&
        String(base.memo || '') === merged.memo;
      if (same) { skipped++; continue; }
      merged.updatedAt = now;
      if (!recHasPlayerData(existing)) added++; else updated++;
      if (!updates[song.id]) updates[song.id] = {};
      updates[song.id][r.difficulty] = merged;
    }
    var songIds = Object.keys(updates);
    var songs;
    if (songIds.length === 0) {
      songs = data.songs;
    } else {
      songs = data.songs.map(function (s) {
        if (!s || !updates[s.id]) return s;
        var records = Object.assign({}, s.records);
        Object.keys(updates[s.id]).forEach(function (d) { records[d] = updates[s.id][d]; });
        return Object.assign({}, s, { records: records });
      });
    }
    var cur = parseProfile(data.profile || {});
    var nextProfile = {
      nickname: String(profile.nickname || '').trim().slice(0, 20) || cur.nickname,
      playerRank: typeof profile.rank === 'number' && isFinite(profile.rank) ? clamp(Math.trunc(profile.rank), 0, 9999) : cur.playerRank,
      favoriteUnit: unitFromName(profile.favoriteUnit),
      favoriteCharacter: String(profile.favoriteCharacter == null ? '' : profile.favoriteCharacter).trim().slice(0, 30) || cur.favoriteCharacter,
      bio: String(profile.bio == null ? '' : profile.bio).trim().slice(0, 200)
    };
    return {
      data: Object.assign({}, data, { profile: nextProfile, songs: songs }),
      applied: added + updated,
      added: added,
      updated: updated,
      skipped: skipped,
      profileApplied: true
    };
  }

  // ---------------------------------------------------------------- 내보내기

  var SekaiLogic = {
    APP_NAME: APP_NAME,
    APP_VERSION: APP_VERSION,
    SCHEMA: SCHEMA,
    CATALOG_VERSION: CATALOG_VERSION,
    MAX_LEVEL: MAX_LEVEL,
    MAX_PLAY_LOGS: MAX_PLAY_LOGS,
    MAX_PLAY_LOG_TIMELINE: MAX_PLAY_LOG_TIMELINE,
    MAX_SONGS: MAX_SONGS,
    MAX_LOGS: MAX_LOGS,
    INQUIRY_EMAIL: INQUIRY_EMAIL,
    CATALOG_PATH: CATALOG_PATH,
    EMAIL_DOMAIN: EMAIL_DOMAIN,
    MIN_PASSWORD_LENGTH: MIN_PASSWORD_LENGTH,
    MAX_PASSWORD_LENGTH: MAX_PASSWORD_LENGTH,
    SHARE_CODE_ALPHABET: SHARE_CODE_ALPHABET,
    SHARE_CODE_LENGTH: SHARE_CODE_LENGTH,
    MAX_SHARED_RECORDS: MAX_SHARED_RECORDS,
    MAX_SHARED_RECENT: MAX_SHARED_RECENT,
    STORAGE_NAME: STORAGE_NAME,
    STORAGE_KEY: STORAGE_KEY,
    UNITS: UNITS,
    UNIT_BY_NAME: UNIT_BY_NAME,
    THEME_UNIT_NAMES: THEME_UNIT_NAMES,
    DIFFICULTIES: DIFFICULTIES,
    DIFFICULTY_NAMES: DIFFICULTY_NAMES,
    DIFFICULTY_BY_NAME: DIFFICULTY_BY_NAME,
    STATUSES: STATUSES,
    STATUS_BY_NAME: STATUS_BY_NAME,
    APPEARANCES: APPEARANCES,
    SORTS: SORTS,
    SORT_BY_NAME: SORT_BY_NAME,
    LEVEL_BUCKETS: LEVEL_BUCKETS,
    UNIT_THEMES: UNIT_THEMES,

    unitFromName: unitFromName,
    unitOf: unitOf,
    themeFor: themeFor,
    difficultyFromName: difficultyFromName,
    statusFromName: statusFromName,
    appearanceFromName: appearanceFromName,
    statusLabel: statusLabel,
    appearanceLabel: appearanceLabel,
    sortLabel: sortLabel,
    clamp: clamp,

    defaultProfile: defaultProfile,
    defaultSettings: defaultSettings,
    defaultRecord: defaultRecord,
    defaultData: defaultData,
    newId: newId,
    deepEqual: deepEqual,
    cloneJson: cloneJson,

    recHasJudgment: recHasJudgment,
    recHasContent: recHasContent,
    recIsNotEmpty: recIsNotEmpty,
    songRecordedDifficulties: songRecordedDifficulties,
    songGetRecord: songGetRecord,
    songMaxLevel: songMaxLevel,
    songUpdatedAt: songUpdatedAt,

    accuracyPercent: accuracyPercent,
    formatAccuracy: formatAccuracy,
    formatNumber: formatNumber,
    formatRate: formatRate,
    levelRangeLabel: levelRangeLabel,

    pad2: pad2,
    formatDate: formatDate,
    formatDateTime: formatDateTime,
    isoDate: isoDate,
    todayIso: todayIso,
    relativeTime: relativeTime,

    breakdownOf: breakdownOf,
    overallStats: overallStats,
    ratioOf: ratioOf,
    difficultyStats: difficultyStats,
    levelBucketStats: levelBucketStats,
    unitStats: unitStats,

    normalizeFilter: normalizeFilter,
    hasActiveChips: hasActiveChips,
    isDefaultFilter: isDefaultFilter,
    filterSongs: filterSongs,

    parseCatalog: parseCatalog,
    normalizeKey: normalizeKey,
    syncCatalog: syncCatalog,

    parseRecord: parseRecord,
    parseSong: parseSong,
    parsePlayLog: parsePlayLog,
    parseProfile: parseProfile,
    parseSettings: parseSettings,
    parseData: parseData,
    parseStored: parseStored,
    parseBackup: parseBackup,
    toJsonObject: toJsonObject,
    serializeForStorage: serializeForStorage,
    exportJson: exportJson,

    saveProfile: saveProfile,
    setThemeUnit: setThemeUnit,
    setAppearance: setAppearance,
    addSong: addSong,
    updateSong: updateSong,
    toggleFavorite: toggleFavorite,
    deleteSong: deleteSong,
    saveRecord: saveRecord,
    deleteRecord: deleteRecord,
    replaceAll: replaceAll,
    resyncCatalog: resyncCatalog,

    generateShareCode: generateShareCode,
    normalizeShareCode: normalizeShareCode,
    isValidShareCode: isValidShareCode,
    recHasPlayerData: recHasPlayerData,
    sharedRecordEntries: sharedRecordEntries,
    sharedRecentPlays: sharedRecentPlays,
    sharedStats: sharedStats,
    buildSharedProfile: buildSharedProfile,
    importSharedProfile: importSharedProfile,
    parseSharedTime: parseSharedTime,
    parseSharedProfile: parseSharedProfile,
    normalizeUsername: normalizeUsername,
    isValidUsername: isValidUsername,
    usernameError: usernameError,
    usernameToEmail: usernameToEmail,
    isValidPassword: isValidPassword
  };

  global.SekaiLogic = SekaiLogic;
})(typeof globalThis !== 'undefined' ? globalThis : this);

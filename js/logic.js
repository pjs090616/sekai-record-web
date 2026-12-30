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
  // v1.2.0: 한섭/일섭 서버별 난이도 — 채보마다 한섭 공식 레벨(krLevel) · 일섭 최신 패치 레벨(jpLevel + jpIsPlus), 일섭 전용 곡(jp_N) · 미래시 · 자작패턴 게시판
  // v1.2.1: 최신 난이도 상수(2026-12-26 · kr_N + jp_N 745곡) · 서열표에서 메들리 제외 · 상수 없는 일반 곡도 자기 공식 레벨 구간에 배치
  // v1.2.2: 미래시 독립 탭 (이벤트 | 뽑기·복각 | 곡) · future_kr.json gachas (복각·재등장/페스/한정/생일/통상 분류)
  // v1.2.3: 미래시 멤버·하코·번역 — 이벤트 하코/혼합/월드 링크 + 보너스 멤버 + 속성 + 한국어 제목, 뽑기 픽업/복각 멤버 + 한국어 제목
  // v1.2.4: 미래시 비주얼 업그레이드 — 이벤트 배경사진(event/{ab}/screen/bg.webp) · 뽑기 픽업 멤버 각전/각후 썸네일 + 큰 일러스트 라이트박스
  // v1.2.5: 이벤트 ★4 — 이벤트별 fourStarCards · fourStarMemberIds(eventCards.json ⋈ cards.json) · 큰 썸네일 + 전체 화면 확대 라이트박스(이름 표시)
  var APP_VERSION = '1.2.5';
  // v1.1.4 원격 점검 모드 — siteConfig/status 단일 문서 (Android v1.1.4 와 100% 같은 스키마)
  //   { maintenance: boolean, message: string (<=300자), eta: string (<=80자), updatedAt: string (ISO), updatedBy: string }
  var SITE_CONFIG_COLLECTION = 'siteConfig';
  var SITE_STATUS_DOC_ID = 'status';
  var MAINTENANCE_MESSAGE_MAX = 300;
  var MAINTENANCE_ETA_MAX = 80;
  var MAINTENANCE_TITLE = '점검 중입니다';
  var MAINTENANCE_DEFAULT_MESSAGE = '더 나은 서비스를 위해 점검을 진행하고 있어요. 잠시 후 다시 이용해 주세요.';
  var MAINTENANCE_ETA_LABEL = '예상 완료 시간';
  var MAINTENANCE_RECHECK_LABEL = '다시 확인';
  var MAINTENANCE_ADMIN_LOGIN_LABEL = '관리자 로그인';
  var MAINTENANCE_ADMIN_ONLY_MESSAGE = '현재 점검 중이에요. 관리자 계정만 이용할 수 있어요.';
  var MAINTENANCE_BANNER_TEXT = '점검 모드 켜짐 · 일반 이용자 접속 차단 중';
  var MAINTENANCE_BANNER_ACTION_LABEL = '관리자 탭에서 끄기';
  var MAINTENANCE_CARD_TITLE = '사이트 점검 모드';
  var MAINTENANCE_STATUS_ON_LABEL = '점검 중';
  var MAINTENANCE_STATUS_OFF_LABEL = '정상 운영 중';
  var MAINTENANCE_ON_LABEL = '점검 모드 켜기';
  var MAINTENANCE_OFF_LABEL = '점검 모드 끄기';
  var MAINTENANCE_MESSAGE_ERROR = '점검 안내 문구는 300자 이하로 입력해 주세요.';
  var MAINTENANCE_ETA_ERROR = '예상 완료 시간은 80자 이하로 입력해 주세요.';
  // v1.1.5 계정 정지(accountBans/{uid}) — 8단계 기간 · 사유(<=300자)
  //   { uid, permanent, bannedUntil(ISO · permanent면 ''), durationKey, reason, bannedAt(ISO), bannedBy }
  var ACCOUNT_BANS_COLLECTION = 'accountBans';
  var BAN_REASON_MAX = 300;
  var BAN_DURATIONS = [
    { key: '1h', label: '1시간', ms: 60 * 60 * 1000 },
    { key: '6h', label: '6시간', ms: 6 * 60 * 60 * 1000 },
    { key: '12h', label: '12시간', ms: 12 * 60 * 60 * 1000 },
    { key: '1d', label: '1일', ms: 24 * 60 * 60 * 1000 },
    { key: '7d', label: '7일', ms: 7 * 24 * 60 * 60 * 1000 },
    { key: '31d', label: '31일', ms: 31 * 24 * 60 * 60 * 1000 },
    { key: '1y', label: '1년', ms: 365 * 24 * 60 * 60 * 1000 },
    { key: 'permanent', label: '영구 정지', ms: 0 }
  ];
  var BAN_BANNER_TITLE = '커뮤니티 이용 정지 중';
  var BAN_SONGS_ALLOWED_LABEL = '곡 기록·통계는 이용 가능';
  var BAN_RECHECK_LABEL = '다시 확인';
  var BAN_APPLY_LABEL = '정지 적용';
  var BAN_RELEASE_LABEL = '정지 해제';
  var BAN_BUTTON_LABEL = '계정 정지';
  var BAN_STATUS_BADGE = '정지 중';
  var BAN_NOT_BANNED_LABEL = '정지되지 않음';
  var BAN_PERMANENT_LABEL = '영구 정지';
  var BAN_DURATION_ERROR = '정지 기간을 선택해 주세요.';
  var BAN_REASON_ERROR = '정지 사유는 300자 이하로 입력해 주세요.';
  var BAN_NOTICE_TAIL = '(곡 기록·통계는 계속 이용할 수 있어요.)';
  var BAN_BLOCKED_MESSAGE_PREFIX = '커뮤니티 이용이 정지된 계정이에요.';
  var BAN_APPLIED_TOAST = '계정을 정지했어요.';
  var BAN_RELEASED_TOAST = '정지 해제했어요.';
  var BAN_RELEASE_CONFIRM_TITLE = '정지 해제';
  // v1.1.6 고유 식별코드 SR-XXXX-XXXX — 계정 uid 에서만 계산한다 (추가 DB 쓰기 · 규칙 변경 없음)
  //   userCodeFromUid(uid) = SHA-256('sekai-record-uid-v1:' + uid.trim()) 대문자 hex 앞 8자 → SR-XXXX-XXXX
  var USER_CODE_SALT = 'sekai-record-uid-v1:';
  var USER_CODE_PREFIX = 'SR-';
  var USER_CODE_LABEL = '식별코드';
  var USER_CODE_COPY_LABEL = '복사';
  var USER_CODE_SIGNUP_NOTICE = '전화번호 없이 이메일로 간편 가입할 수 있고, 계정마다 고유 식별코드(SR-XXXX-XXXX)가 자동 발급돼요.';
  var USER_CODE_COPIED_TOAST_PREFIX = '식별코드를 복사했어요: ';
  // v1.1.7 계정 · 로그인 · 비밀번호 찾기 문구 (식별코드는 본인 계정 카드 · 관리자 화면에만 · 공개 프로필에는 표시하지 않는다)
  var ACCOUNT_CODE_NOTICE = '다른 사람에게 공개되지 않아요. 비번 분실 문의나 본인 확인 시 써 주세요.';
  var LOGIN_INPUT_LABEL = '아이디 또는 이메일';
  var LOGIN_INPUT_PLACEHOLDER = 'ichika_fan 또는 you@example.com';
  var RESET_INPUT_LABEL = '이메일 또는 식별코드';
  var RESET_INPUT_PLACEHOLDER = 'you@example.com 또는 SR-XXXX-XXXX';
  var RESET_EMPTY_ERROR = '이메일 또는 식별코드를 입력해 주세요.';
  var RESET_CODE_FORMAT_ERROR = '식별코드 형식이 올바르지 않아요. 예: SR-XXXX-XXXX';
  var RESET_INVALID_ERROR = '이메일 또는 식별코드를 올바르게 입력해 주세요. 예: you@example.com 또는 SR-XXXX-XXXX';
  var PASSWORD_RESET_CODE_BUTTON_LABEL = '관리자에게 재설정 요청 보내기';
  var PASSWORD_RESET_INQUIRY_TITLE = '계정 · 비밀번호 찾기';
  var PASSWORD_RESET_INQUIRY_BODY_HEADER = '비밀번호 재설정 요청';
  var PASSWORD_RESET_INQUIRY_BODY_TAIL = '(아이디/닉네임 등 본인 확인에 도움 될 내용을 적어 주세요)';
  // v1.1.8 식별코드 → 이메일 인덱스 userCodeIndex/{codeHash} — 비밀번호 찾기에서 식별코드만으로 재설정 메일을 자동 발송한다
  //   codeHash = SHA-256('sekai-record-code-reset-v1:' + normalizeUserCode(code)) 소문자 hex 64자 (대문자 SR-XXXX-XXXX 기준)
  //   · 가입 직후 · 로그인 · 로그인 세션 복원 시 { uid, email, updatedAt } 를 best-effort 로 저장/갱신 (이메일은 어떤 화면에도 표시하지 않는다)
  var USER_CODE_RESET_SALT = 'sekai-record-code-reset-v1:';
  var USER_CODE_INDEX_COLLECTION = 'userCodeIndex';
  var PASSWORD_RESET_CODE_SENT_MESSAGE = '식별코드에 연결된 가입 이메일로 비밀번호 재설정 메일을 보냈어요. 메일함(스팸함 포함)을 확인해 주세요.';
  var PASSWORD_RESET_CODE_NOT_FOUND_MESSAGE = '아직 등록되지 않은 식별코드예요. 이메일로 찾거나 아래 버튼으로 관리자에게 문의해 주세요.';
  // v1.1.8: 식별코드가 아직 인덱스(userCodeIndex)에 없을 때 보여 주는 404 폴백 안내 (v1.1.7 문구 대체 · 이름 호환 유지)
  var PASSWORD_RESET_CODE_NOTICE = PASSWORD_RESET_CODE_NOT_FOUND_MESSAGE;
  // v1.1.6 레거시 전화번호 해시 삭제(선택) — v1.1.5 에서 전화번호로 가입한 기존 유저 전용. 신규 회원가입에서는 절대 쓰지 않는다.
  var LEGACY_PHONE_DELETE_LABEL = '기존 전화번호 기록 삭제';
  var LEGACY_PHONE_DELETE_TITLE = '기존 전화번호 기록 삭제';
  var LEGACY_PHONE_DELETE_NOTICE = 'v1.1.5에서 가입할 때 입력한 전화번호를 다시 입력하면, 서버에 남은 해시(phoneIndex) 기록을 본인 확인 후 즉시 삭제해요.';
  var LEGACY_PHONE_DELETE_FIELD_LABEL = 'v1.1.5 가입 전화번호';
  var LEGACY_PHONE_DELETE_PLACEHOLDER = '010-1234-5678';
  var LEGACY_PHONE_DELETE_BUTTON = '삭제';
  var LEGACY_PHONE_DELETE_SUCCESS = '기존 전화번호 해시 기록을 삭제했어요. 이제 식별코드(SR-XXXX-XXXX)로만 관리돼요.';
  var LEGACY_PHONE_DELETE_NOT_FOUND = '저장된 전화번호 해시 기록이 없어요.';
  var LEGACY_PHONE_DELETE_FORBIDDEN = '현재 계정에 등록된 번호가 아니에요.';
  var LEGACY_PHONE_DELETE_ERROR = '전화번호 기록을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.';
  var LEGACY_PHONE_DELETE_LOGIN_REQUIRED = '로그인한 뒤 다시 시도해 주세요.';
  // v1.1.5 레거시 phoneIndex/{phoneHash} — 전화번호 원문은 절대 저장하지 않는다 (SHA-256 해시만 · v1.1.6 부터 삭제 전용)
  var PHONE_INDEX_COLLECTION = 'phoneIndex';
  var PHONE_SALT = 'sekai-record-phone-v1:';
  var PHONE_ERROR = '올바른 휴대폰 번호를 입력해 주세요. (예: 010-1234-5678)';
  var SCHEMA = 1;
  /** songs_kr.json · songs_jp.json 내용이 바뀌면 올린다. (Android CatalogSync.CATALOG_VERSION 과 동일) */
  var CATALOG_VERSION = 2;
  var MAX_LEVEL = 40;
  var MAX_PLAY_LOGS = 200;
  var MAX_PLAY_LOG_TIMELINE = 12;
  var MAX_SONGS = 2000;
  var MAX_LOGS = 5000;
  var CATALOG_PATH = './data/songs_kr.json';
  /** v1.2.0 일섭 추가 곡(한섭 카탈로그에 없는 일섭 곡 jp_N) · 미래시 데이터 경로 */
  var JP_SONGS_PATH = './data/songs_jp.json';
  var FUTURE_PATH = './data/future_kr.json';
  var JP_SONG_PREFIX = 'jp_';
  var JP_ONLY_BADGE = '일섭 전용';
  /** 서버별 레벨 기준 — 'kr' = 한섭 공식 레벨(krLevel) · 'jp' = 일섭 최신 패치 레벨(jpLevel + jpIsPlus) */
  var CHART_SERVER_KR = 'kr';
  var CHART_SERVER_JP = 'jp';
  var CHART_SERVERS = [
    { name: 'jp', label: '일섭 기준', shortLabel: '일섭' },
    { name: 'kr', label: '한섭 기준', shortLabel: '한섭' }
  ];
  /** 곡 기록 탭 서버 필터 칩 — 전체 | 한섭 | 일섭 (기본 전체 · 전체는 일섭 최신 패치 레벨로 표시) */
  var SONG_SERVER_FILTERS = [
    { name: 'all', label: '전체' },
    { name: 'kr', label: '한섭' },
    { name: 'jp', label: '일섭' }
  ];
  var KR_SERVER_BASIS_NOTE = '한섭 기준 · 한섭 공식 레벨(미출시 일섭 곡 제외)';
  var JP_SERVER_BASIS_NOTE = '일섭 기준 · 일섭 최신 난이도 패치 레벨(+ 포함)';
  var JP_EXPECTED_TAG = '일섭 + 1년 예상';
  var KR_OFFICIAL_TAG = '한섭 공식 일정';
  /** v1.2.2 미래시 뽑기·복각 분류 태그 (rerun = 복각·재등장) */
  var FUTURE_GACHA_TAGS = ['rerun', 'fes', 'limited', 'birthday', 'normal', 'other'];
  var FUTURE_GACHA_TAG_LABELS = {
    rerun: '복각·재등장',
    fes: '페스',
    limited: '한정',
    birthday: '생일',
    normal: '통상',
    other: '특수·유료'
  };
  /** v1.2.2 미래시 뽑기·복각 필터 칩 — 전체 | 복각·재등장 | 한정·페스 | 생일 | 통상(특수·유료 포함) */
  var FUTURE_GACHA_FILTERS = [
    { name: 'all', label: '전체' },
    { name: 'rerun', label: '복각·재등장' },
    { name: 'limited_fes', label: '한정·페스' },
    { name: 'birthday', label: '생일' },
    { name: 'normal', label: '통상' }
  ];
  /** v1.2.2 미래시 이벤트 필터 칩 — 전체 | 한섭 예정 | 일섭 예상 */
  var FUTURE_EVENT_FILTERS = [
    { name: 'all', label: '전체' },
    { name: 'kr', label: '한섭 예정' },
    { name: 'jp', label: '일섭 예상' }
  ];
  /** v1.2.2 미래시 뽑기·복각 면책 문구 */
  var FUTURE_GACHA_DISCLAIMER = '※ 일섭 일정 + 약 365일 기준 예상이며, 공식 확정 일정이 아닙니다. 복각·콜라보·특별 뽑기는 한섭과 다르거나 제외될 수 있습니다.';
  /** v1.2.3 미래시 이벤트 하코/혼합/월드 링크 분류 */
  var FUTURE_FOCUS_TYPES = ['hako', 'mixed', 'world_link'];
  var FUTURE_FOCUS_LABELS = { hako: '하코', mixed: '혼합', world_link: '월드 링크' };
  /** v1.2.3 미래시 이벤트 유형 필터 칩 — 전체 | 하코 | 혼합 | 월드 링크 */
  var FUTURE_FOCUS_FILTERS = [
    { name: 'all', label: '전체' },
    { name: 'hako', label: '하코' },
    { name: 'mixed', label: '혼합' },
    { name: 'world_link', label: '월드 링크' }
  ];
  /** v1.2.3 미래시 유닛 코드(마스터 DB) → 표시 이름 · event.focusUnitLabel 과 같은 값 */
  var FUTURE_UNIT_LABELS = {
    light_sound: 'Leo/need', idol: 'MORE MORE JUMP!', street: 'Vivid BAD SQUAD',
    theme_park: 'Wonderlands×Showtime', school_refusal: '25시, 나이트코드에서.', piapro: 'VIRTUAL SINGER'
  };
  /** v1.2.3 미래시 이벤트 보너스 속성 → 한국어 */
  var FUTURE_ATTR_LABELS = { cute: '큐트', cool: '쿨', pure: '퓨어', happy: '해피', mysterious: '미스테리어스' };
  /** v1.2.3 미래시 뽑기 픽업 카드 rarity 코드 → 표시 */
  var FUTURE_RARITY_LABELS = { '4': '★4', bd: 'BD', '3': '★3', '2': '★2', '1': '★1' };
  /** v1.2.3 카드 얼굴 썸네일 — assetbundleName(res001_no044) → thumbnail/chara/{ab}_normal.webp (4~5KB) */
  var FUTURE_CARD_THUMB_TMPL = 'https://storage.sekai.best/sekai-jp-assets/thumbnail/chara/%s_normal.webp';
  /** v1.2.4 카드 각후(특훈 후) 얼굴 썸네일 — ★4 · ★3 카드에만 존재 (BD 생일 카드는 없음) */
  var FUTURE_CARD_AFTER_THUMB_TMPL = 'https://storage.sekai.best/sekai-jp-assets/thumbnail/chara/%s_after_training.webp';
  /** v1.2.4 카드 큰 일러스트 — character/member/{ab}/card_normal.webp · card_after_training.webp (라이트박스를 열 때만 로드) */
  var FUTURE_CARD_FULL_TMPL = 'https://storage.sekai.best/sekai-jp-assets/character/member/%s/card_%s.webp';
  /** v1.2.4 각후(특훈 후) 일러스트가 있는 rarity — ★4 · ★3 만 (BD 생일 카드는 각전만) */
  var FUTURE_AFTER_RARITIES = ['4', '3'];
  /** v1.2.4 이벤트 배경사진 — event/{assetbundleName}/screen/bg.webp (2048×1261 · 41/41 이벤트 200 확인) */
  var FUTURE_EVENT_BG_TMPL = 'https://storage.sekai.best/sekai-jp-assets/event/%s/screen/bg.webp';
  var FUTURE_EVENT_AB_RE = /^[A-Za-z0-9_]{1,60}$/;
  /** v1.2.4 뽑기 카드 일러스트 보기 토글 — 각전 | 각후 | 둘 다 (기본 둘 다 = 각전·각후 나란히) */
  var FUTURE_PICKUP_VIEWS = [
    { name: 'normal', label: '각전' },
    { name: 'after', label: '각후' },
    { name: 'both', label: '둘 다' }
  ];
  var FUTURE_DEFAULT_PICKUP_VIEW = 'both';
  var FUTURE_AB_RE = /^res\d+_no\d+$/;
  var FUTURE_DEFAULT_CHAR_COLOR = '#8A94AD';
  var FUTURE_MAX_PICKUP_MEMBERS = 8;
  /** v1.2.5 이벤트 ★4 카드 최대 장수 — 월드 링크 'Connect to SEKAI!' 26명이 가장 많다 */
  var FUTURE_MAX_EVENT_CARDS = 30;
  /** 친구 코드: 헷갈리는 0 · O · 1 · I 를 뺀 32글자(영문 대문자 + 숫자 2~9) 6자리. */
  var SHARE_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var SHARE_CODE_LENGTH = 6;
  var MAX_SHARED_RECORDS = 400;
  var MAX_SHARED_RECENT = 10;
  /** 공유 문서(profiles/{uid})가 Firestore 1MB 제한을 넘지 않도록 잡아 두는 글자 수 상한 */
  var MAX_SHARED_CHARS = 250000;
  /** 프로필 사진: 160×160 JPEG 로 줄인 data URL. Firestore Storage 없이 profiles/{uid}.photoData 로 저장한다. */
  var PHOTO_SIZE = 160;
  var PHOTO_JPEG_QUALITY = 0.72;
  var PHOTO_RETRY_QUALITY = 0.55;
  /** 사진 문자열(data URL) 글자 수 상한 (약 45KB · Android v1.3 과 동일) */
  var MAX_PHOTO_CHARS = 60000;
  /** 커뮤니티 게시판 카테고리 (v1.5.4: '친구모집' → '라이브 팟' 이름 변경 · v1.2.0: 자작패턴 추가) */
  var POST_CATEGORIES = ['이벤트런', '자랑', '질문', '잡담', '라이브 팟', '자작패턴'];
  /** v1.2.0 자작패턴 카테고리 — 선택 필드 chartLevel(난이도) · chartUrl(채보/영상 링크, http/https 만) */
  var PATTERN_CATEGORY = '자작패턴';
  var MAX_CHART_LEVEL_LEN = 12;
  var MAX_CHART_URL_LEN = 300;
  var CHART_LEVEL_PATTERN = /^[0-9]{1,2}\s*\+?(\s*[-~]\s*[0-9]{1,2}\s*\+?)?$/;
  var CHART_URL_PATTERN = /^https?:\/\/[^\s<>"'`]+$/i;
  var CHART_LEVEL_ERROR = '난이도는 숫자로 입력해 주세요. (예: 32 · 32+ · 31~33)';
  var CHART_URL_ERROR = '채보·영상 링크는 https:// 또는 http:// 로 시작하는 주소만 입력할 수 있어요.';
  /** v1.5.3 관리자 전용 공지 카테고리 (Android v1.5.3 과 동일 · 규칙 isAdmin() 만 만들기 허용) */
  var NOTICE_CATEGORY = '공지';
  /** 게시판 필터 칩 순서 — 전체 · 공지 · 자랑 · 질문 · 잡담 · 라이브 팟 · 이벤트런 · 자작패턴 */
  var POST_FILTER_CATEGORIES = ['공지', '자랑', '질문', '잡담', '라이브 팟', '이벤트런', '자작패턴'];
  /** v1.1.1 게시판 탭 필터 칩 순서 — 공지는 별도 `공지` 탭으로 분리되어 게시판 칩에는 넣지 않는다 (전체 · 자랑 · 질문 · 잡담 · 라이브 팟 · 이벤트런 · 자작패턴) */
  var BOARD_FILTER_CATEGORIES = ['자랑', '질문', '잡담', '라이브 팟', '이벤트런', '자작패턴'];
  /** v1.5.4 하위 호환: 예전에 저장된 '친구모집' 글은 '라이브 팟'으로 읽어 화면에 보여 준다 (새로 저장은 '라이브 팟'만) */
  var LEGACY_POST_CATEGORY_MAP = { '친구모집': '라이브 팟' };
  function normalizePostCategory(category) {
    var c = String(category == null ? '' : category);
    return LEGACY_POST_CATEGORY_MAP[c] || c;
  }
  var MAX_POST_TITLE = 60;
  // v1.1.1 본문 글자 수 제한: 일반 게시물 500자 · 공지만 1,000자 (이전에는 모두 1,000자)
  var POST_BODY_MAX_LENGTH = 500;
  var NOTICE_BODY_MAX_LENGTH = 1000;
  /** @deprecated v1.1.1 부터는 카테고리별 상한(postBodyMaxLength)을 쓴다. 읽기 상한(공지 최대)으로 남겨 둔다. */
  var MAX_POST_BODY = NOTICE_BODY_MAX_LENGTH;
  var MAX_POST_COMMENT = 400;
  // v1.1.2 게시글 · 댓글 고정 — posts/{postId} 의 isPinned · pinnedAt · pinnedCommentId (댓글 문서는 건드리지 않는다)
  var POST_PIN_BADGE = '📌 고정';
  var COMMENT_PIN_BADGE = '📌 고정됨';
  var POST_PIN_ADMIN_ONLY_MESSAGE = '게시글 고정은 관리자만 할 수 있어요.';
  var COMMENT_PIN_FORBIDDEN_MESSAGE = '댓글 고정은 글 작성자와 관리자만 할 수 있어요.';
  // v1.1.3 게시글 수정(editedAt ISO · 글쓴이 본인 또는 관리자만)
  var POST_EDITED_BADGE = '수정됨';
  var POST_EDIT_BUTTON_LABEL = '수정';
  var POST_EDIT_FORBIDDEN_MESSAGE = '글쓴이 본인 또는 관리자만 수정할 수 있어요.';
  /** v1.1.3 게시글 수정 시 절대 건드리지 않는 필드 (작성자 · 카운터 · 고정 · 작성 시각) */
  var POST_EDIT_PROTECTED_KEYS = ['authorUid', 'authorUsername', 'authorIsAdmin', 'authorNickname', 'authorUnit', 'authorPhoto', 'likeCount', 'commentCount', 'isPinned', 'pinnedAt', 'pinnedCommentId', 'createdAt'];

  // v1.5.1 앱 내 문의 (Firestore inquiries/{inquiryId}) — 규칙: title 1~60자 · body 1~1000자 · status == 'open'
  var INQUIRY_TITLE_MAX = 60;
  var INQUIRY_BODY_MAX = 1000;
  var INQUIRY_CONTACT_MAX = 254;
  var INQUIRY_NOTE_MAX = 500;
  var INQUIRY_STATUS_OPEN = 'open';
  var INQUIRY_STATUS_DONE = 'done';
  var INQUIRY_PLATFORM_WEB = 'web';
  var MAX_INQUIRY_FETCH = 200;
  /** posts 컬렉션은 limit(50) 으로만 읽고 카테고리 필터·정렬은 클라이언트에서 한다 (복합 색인 불필요) */
  var MAX_POST_FETCH = 50;
  // v1.1 신고 사유 칩 · 게시물 사진 상한 (위 REPORT_* · POST_IMAGE_* 상수 참고)
  var MAX_EVENT_TARGET = 40;
  var MAX_EVENT_SLOTS = 20;
  var MAX_EVENT_CONTACT = 100;
  var MAX_AUTHOR_NICKNAME = 20;
  var ATTACHABLE_RECORD_LIMIT = 80;

  // v1.1 게시물 사진 1장 첨부 (무료 Firestore base64 — posts/{postId}.imageData)
  //   긴 변 최대 720px 로 줄여 JPEG(0.78 → 0.65 → 0.5) 로 압축 · 최종 문자열 <= 280,000자
  // v1.1.3 움직이는 GIF 첨부: 캔버스로 굽지 않고 원본 그대로 data:image/gif;base64,... · <= 600,000자 (원본 약 450KB 이하 · 규칙 상한 650,000자)
  var POST_IMAGE_MAX_SIDE = 720;
  var POST_IMAGE_JPEG_QUALITIES = [0.78, 0.65, 0.5];
  var MAX_POST_IMAGE_DATA_LENGTH = 280000;
  var MAX_POST_GIF_DATA_LENGTH = 600000;
  var MAX_POST_IMAGE_CHARS = MAX_POST_IMAGE_DATA_LENGTH;
  var MAX_POST_GIF_CHARS = MAX_POST_GIF_DATA_LENGTH;
  var MAX_POST_IMAGE_RULE_CHARS = 650000;
  var POST_IMAGE_PATTERN = /^data:image\/(?:jpeg|jpg);base64,[A-Za-z0-9+/]+={0,2}$/;
  var POST_GIF_PATTERN = /^data:image\/gif;base64,[A-Za-z0-9+/]+={0,2}$/;
  var POST_GIF_PREFIX = 'data:image/gif;base64,';
  var POST_IMAGE_ERROR_MESSAGE = '사진을 처리하지 못했어요. 다른 사진을 선택해 주세요.';
  var POST_IMAGE_TOO_LARGE_MESSAGE = '사진 용량이 너무 커요. 다른 사진을 선택해 주세요.';
  var POST_GIF_TOO_LARGE_MESSAGE = 'GIF는 450KB 이하만 올릴 수 있어요. 용량을 줄인 뒤 다시 올려 주세요.';

  // v1.1 게시물 신고 (Firestore reports/{reportId}) — 규칙: postId 1~120자 · reasons 1~7개 · detail <= 500자 · status == 'open'
  var REPORT_POST_ID_MAX = 120;
  var REPORT_POST_TITLE_MAX = 80;
  var REPORT_POST_CATEGORY_MAX = 20;
  var REPORT_POST_AUTHOR_UID_MAX = 128;
  var REPORT_POST_AUTHOR_NAME_MAX = 40;
  var REPORT_POST_EXCERPT_MAX = 200;
  var REPORT_DETAIL_MAX = 500;
  var REPORT_REASONS_MAX = 7;
  var REPORT_STATUS_OPEN = 'open';
  var REPORT_STATUS_DONE = 'done';
  var REPORT_PLATFORM_WEB = 'web';
  var REPORT_OTHER_REASON = '기타';
  var MAX_REPORT_FETCH = 200;
  /** 한국 주요 커뮤니티 표준 신고 사유 7종 (Android v1.1 과 같은 라벨 · 순서) */
  var REPORT_REASONS = [
    { id: 'abuse', label: '욕설·비하·혐오', desc: '욕설, 모욕, 차별, 분란 조장' },
    { id: 'sexual', label: '음란·선정적 콘텐츠', desc: '성적 수치심, 불건전 문구/이미지' },
    { id: 'violence', label: '폭력·잔인·자해 위험', desc: '잔혹한 묘사, 협박, 위험 행위' },
    { id: 'spam', label: '스팸·광고·도배', desc: '홍보, 상업성 글, 반복 도배' },
    { id: 'illegal', label: '사기·불법·개인정보 노출', desc: '금전 유도, 계정 거래, 타인 정보 노출' },
    { id: 'copyright', label: '저작권·도용·사칭', desc: '타인 창작물 도용, 운영진/유저 사칭' },
    { id: 'other', label: '기타', desc: '직접 사유 작성' }
  ];
  var REPORT_REASON_LABELS = REPORT_REASONS.map(function (r) { return r.label; });
  var STORAGE_NAME = 'sekai_record_prefs';
  var STORAGE_KEY = 'sekai_data';
  // v1.1.9 계정별 로컬 저장소 슬롯 — 기존 단일 키(sekai_data)는 구버전 호환 미러(활성 계정 데이터)로만 쓰고,
  // 실제 읽기 · 쓰기는 계정 소유자별 슬롯(guest · uid:<uid>)으로 분리한다.
  //   · DATA_OWNER_KEY  : 현재 활성 데이터의 소유자 토큰 ('guest' | 'uid:<uid>')
  //   · 슬롯 키         : sekai_data_slot_guest_v1 · sekai_data_slot_uid_<uid>_v1
  //   · DATA_SYNC_KEY   : 소유자별 마지막 서버 동기화 시각 { 'guest': 0, 'uid:<uid>': ms } — 서버 updatedAt 비교용
  var DATA_OWNER_KEY = 'sekai_data_owner_v1';
  var DATA_SLOT_PREFIX = 'sekai_data_slot_';
  var DATA_SYNC_KEY = 'sekai_data_sync_v1';
  var DATA_OWNER_GUEST = 'guest';
  var LOGOUT_MESSAGE = '로그아웃했어요. 다시 로그인하면 서버 기록을 자동으로 불러와요.';
  var REMOTE_LOADED_TOAST_PREFIX = '서버 기록을 불러왔어요. (채보 ';
  var REMOTE_LOADED_TOAST_SUFFIX = '개)';

  /** v1.4.0 거병 포스 (거병 점수 · 문어 점수) — 거병 세카이(drmiku.top) 공식 그대로 */
  var RATING_WEIGHTS = { AP: 8, FC: 7.65, CLEAR: 5 };
  var RATING_APPEND_MULTIPLIER = 2.6;
  var RATING_TOP_MAIN = 39;
  var RATING_TOP_APPEND = 15;
  /** 거병 세카이 계산에서 제외하는 곡(공식 musicId). 우리 DB(654곡)에는 없는 곡이라 현재 영향은 없지만 규칙은 그대로 둔다. */
  var RATING_EXCLUDED_MUSIC_IDS = [707, 708, 709];
  /** FC·AP 난이도 상수(Level+) 필드. CLEAR 와 EASY~HARD 는 항상 공식 정수 레벨을 쓴다. */
  var RATING_CONSTANT_FIELDS = {
    EXPERT: { FC: 'ex_fc', AP: 'ex_ap' },
    MASTER: { FC: 'mas_fc', AP: 'mas_ap' },
    APPEND: { FC: 'apd_fc', AP: 'apd_ap' }
  };
  var RATING_CONSTANT_KEYS = ['ex_fc', 'ex_ap', 'mas_fc', 'mas_ap', 'apd_fc', 'apd_ap'];
  /** 난이도 상수(Level+) 파일 경로 (앱 시작 때 내려받아 둔다) */
  var CONSTANTS_PATH = './data/constants.json';
  /** 곡 자켓 이미지 URL 파일 경로 */
  var JACKETS_PATH = './data/jackets.json';
  /** 곡 분류(하코/공모전/원곡) · 일섭 공식 난이도 +(isPlus) 파일 경로 */
  var SONG_META_PATH = './data/song_meta.json';
  /** 곡 분류 배지 (하코 = 이벤트 오리지널, 공모전 = 공모 채용곡, 원곡 = 기존 보컬로이드 원곡·커버) */
  var ORIGIN_TAGS = [
    { name: 'hako', label: '하코', fullLabel: '이벤트 오리지널 (하코곡)' },
    { name: 'contest', label: '공모전', fullLabel: '공모전 채용곡' },
    { name: 'original', label: '원곡', fullLabel: '기존 보컬로이드 원곡·커버' }
  ];
  var ORIGIN_BY_NAME = {};
  ORIGIN_TAGS.forEach(function (t) { ORIGIN_BY_NAME[t.name] = t; });
  /** 곡 유튜브 검색 링크 접두어 (새 탭에서 검색 결과를 연다) */
  var YOUTUBE_SEARCH_BASE = 'https://www.youtube.com/results?search_query=';
  /** 앱이 불러온 난이도 상수(Level+) — setRatingConstants 로 넣는다. */
  var ratingConstants = null;
  /** 앱이 불러온 곡 분류·일섭 + 메타 — setSongMeta 로 넣는다. */
  var songMeta = null;
  /** 앱이 불러온 자켓 URL 표 (kr_N → URL) — setJackets 로 넣는다. */
  var jacketMap = {};
  /** v1.2.0 일섭 추가 곡(jp_N) 자켓 URL 표 — jackets.json 의 jpJackets */
  var jpJacketMap = {};
  /** v1.2.0 채보별 한섭/일섭 레벨 표 — songId → { EASY: { krLevel, jpLevel, jpIsPlus }, ... } (setChartLevels 로 넣는다) */
  var chartLevelMap = null;
  /** v1.2.0 미래시 데이터 (future_kr.json) — setFutureData 로 넣는다 */
  var futureData = null;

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

  /** v1.5.2: 저장된 값이 없거나 알 수 없으면 기본은 라이트 모드. (저장된 DARK/LIGHT/SYSTEM 은 그대로 유지) */
  function appearanceFromName(name) {
    return APPEARANCE_BY_NAME[name] ? name : 'LIGHT';
  }

  function statusLabel(name) {
    return (STATUS_BY_NAME[name] || STATUS_BY_NAME.NONE).label;
  }

  function appearanceLabel(name) {
    return (APPEARANCE_BY_NAME[name] || APPEARANCE_BY_NAME.LIGHT).label;
  }

  function sortLabel(name) {
    return (SORT_BY_NAME[name] || SORT_BY_NAME.RECENT).label;
  }

  function clamp(value, min, max) {
    return value < min ? min : (value > max ? max : value);
  }

  function defaultProfile() {
    return { nickname: '이치카 팬', playerRank: 1, favoriteUnit: 'LEO_NEED', favoriteCharacter: '호시노 이치카', bio: '', photoData: '' };
  }

  function defaultSettings() {
    /** v1.5.2: 신규 방문(초기) 기본 화면 모드는 라이트 모드. */
    return { themeUnit: 'LEO_NEED', appearance: 'LIGHT' };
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

  // ---------------------------------------------------------------- 거병 포스 (v1.4.0 · 거병 점수 / 문어 점수)
  //
  // 공식 출처: 거병 세카이(drmiku.top, 셐포스 난이도 상수 Level+ 2026-10-21 기준)
  //  · AP(ALL PERFECT) = AP레벨 × 8 · FC(FULL COMBO) = FC레벨 × 7.65 · CL(CLEAR) = 레벨 × 5
  //  · 상수(Level+)는 EXPERT(ex_fc/ex_ap) · MASTER(mas_fc/mas_ap) · APPEND(apd_fc/apd_ap) 의 FC·AP 에만 적용
  //    (CLEAR 와 EASY~HARD 는 항상 공식 정수 레벨, 상수가 없는 채보는 공식 정수 레벨로 대체)
  //  · 채보(곡 × 난이도) 하나하나가 점수 항목 — 한 곡의 여러 난이도가 모두 상위 목록에 들어갈 수 있다
  //  · 거병 점수 = Easy~Master 상위 39채보, 채보별 Math.round(레벨 × 가중치) 합산
  //  · 문어 점수 = APPEND 상위 15채보, 채보별 Math.round(레벨 × 가중치) 합산 후 × 2.6 → Math.floor
  //  · 정렬은 반올림 전 점수(rawScore) 내림차순, 같으면 공식 musicId 오름차순

  /** 앱이 내려받은 난이도 상수 파일(data/constants.json)을 안전하게 정리한다. */
  function parseRatingConstants(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var srcEntries = (raw.entries && typeof raw.entries === 'object' && !Array.isArray(raw.entries)) ? raw.entries : null;
    if (!srcEntries) return null;
    var entries = {};
    var keys = Object.keys(srcEntries);
    for (var i = 0; i < keys.length; i++) {
      var id = String(keys[i]).slice(0, 40);
      var e = srcEntries[keys[i]];
      if (!id || !e || typeof e !== 'object') continue;
      var out = {};
      for (var j = 0; j < RATING_CONSTANT_KEYS.length; j++) {
        var k = RATING_CONSTANT_KEYS[j];
        var v = e[k];
        out[k] = (typeof v === 'number' && isFinite(v) && v > 0) ? v : null;
      }
      entries[id] = out;
    }
    return {
      source: typeof raw.source === 'string' ? raw.source.slice(0, 40) : '',
      sourceLabel: typeof raw.sourceLabel === 'string' ? raw.sourceLabel.slice(0, 80) : '',
      sourceUrl: typeof raw.sourceUrl === 'string' ? raw.sourceUrl.slice(0, 200) : '',
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt.slice(0, 40) : '',
      fetchedAt: typeof raw.fetchedAt === 'string' ? raw.fetchedAt.slice(0, 40) : '',
      entries: entries
    };
  }

  /** 난이도 상수를 모듈에 기억시킨다 (null 이면 공식 레벨만으로 계산). */
  function setRatingConstants(raw) {
    ratingConstants = parseRatingConstants(raw);
    return ratingConstants;
  }

  function getRatingConstants() {
    return ratingConstants;
  }

  /** kr_123 → 123 (공식 musicId). 숫자가 없으면 큰 값으로 두어 정렬에서 뒤로 보낸다. */
  function ratingMusicId(songId) {
    var m = /^kr_(\d+)$/.exec(String(songId == null ? '' : songId));
    if (m) return parseInt(m[1], 10);
    var m2 = /(\d+)$/.exec(String(songId == null ? '' : songId));
    return m2 ? parseInt(m2[1], 10) : 999999;
  }

  function ratingWeight(status) {
    var w = RATING_WEIGHTS[status];
    return typeof w === 'number' ? w : 0;
  }

  /**
   * 채보 하나의 점수 항목. status 가 AP/FC/CLEAR 가 아니거나 레벨이 없으면 null.
   * baseLevel 은 공식 정수 레벨(playLevel), level 은 상수를 적용한 실제 계산 레벨.
   */
  function ratingChartEntry(song, difficulty, status, baseLevel, constants) {
    var weight = ratingWeight(status);
    if (!weight || !(baseLevel > 0)) return null;
    var songId = String(song.id != null ? song.id : (song.songId != null ? song.songId : ''));
    var level = baseLevel;
    var constantUsed = false;
    var constantKey = '';
    if (status !== 'CLEAR') {
      var fields = RATING_CONSTANT_FIELDS[difficulty];
      if (fields && constants && constants.entries) {
        var ent = constants.entries[songId];
        if (ent) {
          var key = status === 'AP' ? fields.AP : fields.FC;
          var v = ent[key];
          if (typeof v === 'number' && isFinite(v) && v > 0) {
            level = v;
            constantUsed = true;
            constantKey = key;
          }
        }
      }
    }
    var raw = weight * level;
    return {
      songId: songId,
      musicId: ratingMusicId(songId),
      title: String(song.title == null ? '' : song.title),
      altTitle: String(song.altTitle == null ? '' : song.altTitle),
      unit: unitFromName(song.unit),
      difficulty: difficulty,
      status: status,
      weight: weight,
      baseLevel: baseLevel,
      level: level,
      constantUsed: constantUsed,
      constantKey: constantKey,
      rawScore: raw,
      score: Math.round(raw)
    };
  }

  /** 점수 내림차순 · 공식 musicId 오름차순 (거병 세카이와 같은 정렬) */
  function ratingSort(a, b) {
    if (b.rawScore !== a.rawScore) return b.rawScore - a.rawScore;
    if (a.musicId !== b.musicId) return a.musicId - b.musicId;
    return DIFFICULTY_NAMES.indexOf(a.difficulty) - DIFFICULTY_NAMES.indexOf(b.difficulty);
  }

  /** 상수 파일 적용 현황: 몇 곡에 상수가 있고, 몇 채보에 상수를 쓸 수 있는지 */
  function ratingConstantsInfo(songs, constants) {
    var c = constants !== undefined ? constants : ratingConstants;
    var info = {
      loaded: !!(c && c.entries), source: c ? (c.source || '') : '', sourceLabel: c ? (c.sourceLabel || '') : '',
      sourceUrl: c ? (c.sourceUrl || '') : '', updatedAt: c ? (c.updatedAt || '') : '',
      totalSongs: 0, matchedSongs: 0, totalCharts: 0, constantCharts: 0, constantFields: 0
    };
    var list = songs || [];
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (!s) continue;
      info.totalSongs++;
      var ent = info.loaded ? c.entries[s.id] : null;
      var songHas = false;
      for (var d = 0; d < DIFFICULTY_NAMES.length; d++) {
        var diff = DIFFICULTY_NAMES[d];
        if (!s.records || !s.records[diff]) continue;
        info.totalCharts++;
        if (!ent) continue;
        var fcKey = RATING_CONSTANT_FIELDS[diff] ? RATING_CONSTANT_FIELDS[diff].FC : null;
        var apKey = RATING_CONSTANT_FIELDS[diff] ? RATING_CONSTANT_FIELDS[diff].AP : null;
        var fc = fcKey && typeof ent[fcKey] === 'number' && ent[fcKey] > 0 ? ent[fcKey] : null;
        var ap = apKey && typeof ent[apKey] === 'number' && ent[apKey] > 0 ? ent[apKey] : null;
        if (fc != null || ap != null) { info.constantCharts++; songHas = true; }
        if (fc != null) info.constantFields++;
        if (ap != null) info.constantFields++;
      }
      if (songHas) info.matchedSongs++;
    }
    return info;
  }

  /** 채보 항목 목록(items)으로 거병·문어 점수를 계산한다. */
  function computeRatingFromItems(items, opts) {
    opts = opts || {};
    var constants = opts.constants !== undefined ? opts.constants : ratingConstants;
    var main = [];
    var append = [];
    var list = items || [];
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      if (!it || !it.difficulty || !DIFFICULTY_BY_NAME[it.difficulty]) continue;
      if (RATING_EXCLUDED_MUSIC_IDS.indexOf(ratingMusicId(it.songId)) >= 0) continue;
      var entry = ratingChartEntry(it, it.difficulty, it.status, it.baseLevel, constants);
      if (!entry) continue;
      if (it.difficulty === 'APPEND') append.push(entry); else main.push(entry);
    }
    main.sort(ratingSort);
    append.sort(ratingSort);
    var best39 = main.slice(0, RATING_TOP_MAIN);
    var best15 = append.slice(0, RATING_TOP_APPEND);
    var geobyeong = 0;
    for (var a = 0; a < best39.length; a++) geobyeong += best39[a].score;
    var muneoBase = 0;
    for (var b = 0; b < best15.length; b++) muneoBase += best15[b].score;
    var muneo = Math.floor(muneoBase * RATING_APPEND_MULTIPLIER);
    return {
      geobyeong: {
        score: geobyeong, count: best39.length, cap: RATING_TOP_MAIN,
        clearedCount: main.length, list: best39
      },
      muneo: {
        score: muneo, count: best15.length, cap: RATING_TOP_APPEND,
        clearedCount: append.length, list: best15, baseSum: muneoBase, multiplier: RATING_APPEND_MULTIPLIER
      }
    };
  }

  /**
   * 기기 기록(data.songs)으로 거병 점수·문어 점수 계산.
   * opts.constants: 난이도 상수(Level+ · 기본: setRatingConstants 로 넣어 둔 값)
   * opts.levels: { kr_N: { MASTER: 29, ... } } 기준별 공식 정수 레벨 표 (화면이 catalogLevelMap(기준) 을 넘긴다)
   *   · undefined: setChartLevels 로 넣어 둔 채보 레벨표가 있으면 opts.basis 기준 맵을 만들고, 없으면 기록 레벨을 쓴다
   *   · null: 항상 기록 레벨
   * opts.basis: 'jp'(기본 · 일섭 최신 패치) | 'kr'(한섭 공식)
   */
  function computeRating(songs, opts) {
    opts = opts || {};
    var basis = normalizeChartServer(opts.basis);
    var levels = opts.levels;
    if (levels === undefined) levels = chartLevelMap ? buildBasisLevelMap(basis) : null;
    var items = [];
    var list = songs || [];
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (!s || !s.records) continue;
      var lvRow = levels && Object.prototype.hasOwnProperty.call(levels, s.id) ? levels[s.id] : null;
      for (var d = 0; d < DIFFICULTY_NAMES.length; d++) {
        var diff = DIFFICULTY_NAMES[d];
        var rec = s.records[diff];
        if (!rec || !ratingWeight(rec.status)) continue;
        var base;
        if (levels && lvRow) {
          // 기준별 레벨 표에 곡이 있으면 그 기준 레벨만 쓴다 (한섭 기준의 일섭 전용 곡처럼 레벨이 없으면 제외)
          base = lvRow[diff] > 0 ? lvRow[diff] : 0;
        } else {
          base = rec.level;
        }
        if (!(base > 0)) continue;
        items.push({ songId: s.id, title: s.title, altTitle: s.altTitle, unit: s.unit, difficulty: diff, status: rec.status, baseLevel: base });
      }
    }
    var res = computeRatingFromItems(items, opts);
    res.basis = basis;
    res.constantsInfo = ratingConstantsInfo(list, opts.constants !== undefined ? opts.constants : ratingConstants);
    return res;
  }

  /** 공유 프로필의 records(곡×난이도 기록)만으로 거병·문어 점수를 계산한다 (옛 프로필용). */
  function computeRatingFromRecords(records, opts) {
    var items = [];
    var list = records || [];
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (!r || !r.difficulty || !DIFFICULTY_BY_NAME[r.difficulty]) continue;
      if (!ratingWeight(r.status)) continue;
      items.push({ songId: String(r.songId || ''), title: r.title || '', altTitle: r.altTitle || '', unit: unitFromName(r.unit), difficulty: r.difficulty, status: r.status, baseLevel: r.level > 0 ? r.level : 0 });
    }
    return computeRatingFromItems(items, opts);
  }

  /** 공유 프로필 stats 에 넣을 정수 점수 */
  function ratingSummary(songs, opts) {
    var r = computeRating(songs, opts);
    return { geobyeongScore: r.geobyeong.score, muneoScore: r.muneo.score };
  }

  // ---------------------------------------------------------------- 서열표 (v1.5.5 · 통계 탭 상수/티어표 · v1.2.1 메들리 제외 + 상수없음 자기 구간 배치)
  //
  // Android v1.5.5 TierTable.kt 와 같은 규칙으로 묶는다.
  //  · 기준 상수 = 그 난이도의 AP 상수(ex_ap / mas_ap / apd_ap) 우선 → 없으면 FC 상수(ex_fc / mas_fc / apd_fc)
  //  · v1.2.1: 상수 없는 일반 곡은 '상수 미분류' 더미로 빼지 않고 자기 공식 레벨 구간 안에 '상수없음' 배지로 넣는다
  //  · v1.2.1: 메들리 곡(제목에 메들리/メドレー/Medley)은 서열표 구간에서 빼고 table.medley 로 따로 모은다
  //  · 구간 = 공식 레벨 표기(일섭 공식 + 반영: Lv.37+ · Lv.37 · Lv.36+ …). 레벨 높은 순, 같은 레벨이면 '+' 먼저
  //  · 구간 안 정렬 = 상수 있는 채보(기준 상수 내림차순) 먼저 → 상수 없는 채보(레벨 내림차순 → 공식 musicId 오름차순)
  //  · 달성 필터는 정확히 그 상태인 채보만: 전체 · 미달성(NONE) · CL(CLEAR) · FC · AP
  //  · 카운트도 상태별 정확 카운트: AP · FC · CL · 총(전체) / 달성 = AP+FC+CL
  var TIER_DIFFICULTIES = ['MASTER', 'EXPERT', 'APPEND'];
  var TIER_FILTERS = [
    { name: 'ALL', label: '전체' },
    { name: 'NONE', label: '미달성' },
    { name: 'CLEAR', label: 'CL' },
    { name: 'FC', label: 'FC' },
    { name: 'AP', label: 'AP' }
  ];
  // (v1.2.1: '상수 미분류' 더미 그룹은 쓰지 않는다 — 옛 코드·테스트 호환용 이름만 남겨 둔다)
  var TIER_UNCLASSIFIED_KEY = 'UNCLASSIFIED';
  var TIER_UNCLASSIFIED_LABEL = '상수 미분류';
  var TIER_NO_CONSTANT_TEXT = '상수없음';
  var TIER_MEDLEY_EXCLUDED_LABEL = '메들리 · 서열 제외';
  var TIER_NO_CONSTANT_SUB_TEXT = '상수없음 · 공식 레벨순';

  /**
   * 메들리 곡인지 (v1.2.1): 제목 · 원제에 '메들리' · 'メドレー' · 'Medley' 가 들어 있으면 true.
   * 실제 번들 곡: kr_380 스타더스트 메들리 · kr_674 MASTER 고난이도 악곡 메들리 ·
   *   kr_675 프로세카 ULTIMATE 악곡 메들리 · kr_676 애니버서리 기념 고난이도 오리지널 악곡 메들리.
   */
  function isMedleySong(song) {
    if (!song) return false;
    var text = String(song.title == null ? '' : song.title) + ' ' + String(song.altTitle == null ? '' : song.altTitle);
    return /메들리|メドレー|medley/i.test(text);
  }

  /** 채보의 서열표 기준 상수: AP 상수 우선 → FC 상수 → 없음(null). */
  function tierChartConstant(songId, difficulty, constants) {
    var fields = RATING_CONSTANT_FIELDS[difficulty];
    if (!fields) return null;
    var c = constants !== undefined ? constants : ratingConstants;
    if (!c || !c.entries) return null;
    var ent = c.entries[String(songId == null ? '' : songId)];
    if (!ent) return null;
    var fc = ent[fields.FC];
    var ap = ent[fields.AP];
    var fcOk = typeof fc === 'number' && isFinite(fc) && fc > 0;
    var apOk = typeof ap === 'number' && isFinite(ap) && ap > 0;
    if (!fcOk && !apOk) return null;
    return {
      value: apOk ? ap : fc,
      key: apOk ? 'AP' : 'FC',
      fc: fcOk ? fc : null,
      ap: apOk ? ap : null
    };
  }

  /**
   * 공식 레벨 표기(기준별)로 구간을 만든다: 37+ → key '37+', label 'Lv.37+' · 37 → key '37', label 'Lv.37'.
   * v1.2.0: basis 'kr' 한섭 기준이면 '+' 없이 한섭 공식 레벨 숫자만 · 'jp' 면 채보별 levels.jpIsPlus 로 + 를 붙인다.
   */
  function tierLevelGroupOf(songId, difficulty, level, meta, basis) {
    var n = Math.floor(Number(level) || 0);
    if (n <= 0) return null;
    var b = normalizeChartServer(basis);
    var info = chartLevelInfo(songId, difficulty);
    var plus;
    if (info) {
      plus = b === CHART_SERVER_JP && info.jpIsPlus === true && info.jpLevel > 0 && info.jpLevel === n;
    } else {
      plus = b === CHART_SERVER_JP && songHasPlus(songId, difficulty, n, meta);
    }
    var key = plus ? (n + '+') : String(n);
    return { key: key, label: 'Lv.' + key, number: n, plus: plus };
  }

  /** 달성 상태 개수(정확 카운트 + 달성 = AP+FC+CL) */
  function tierCountsOf(charts) {
    var ap = 0, fc = 0, clear = 0, none = 0;
    var list = charts || [];
    for (var i = 0; i < list.length; i++) {
      switch (statusFromName(list[i] && list[i].status)) {
        case 'AP': ap++; break;
        case 'FC': fc++; break;
        case 'CLEAR': clear++; break;
        default: none++; break;
      }
    }
    return { ap: ap, fc: fc, clear: clear, none: none, total: ap + fc + clear + none, achieved: ap + fc + clear };
  }

  /**
   * 서열표를 만든다. songs(data.songs) · difficulty('MASTER'|'EXPERT'|'APPEND') · opts.constants · opts.meta · opts.basis('jp' 기본 | 'kr')
   * v1.2.1: 상수 없는 일반 곡은 자기 공식 레벨 구간 안에 '상수없음' 배지로 들어간다(구간 안 정렬: 상수 있는 채보 먼저 → 없는 채보 곡 번호 순).
   *         메들리 곡(isMedleySong)은 서열표 레벨 구간에서 빼고 table.medley 에 모은다.
   * 반환: { difficulty, basis, constantsLoaded, groups:[{ key, label, number, plus, isUnclassified, constMin, constMax, noConstant, counts, charts }], medley, counts, charts }
   */
  function buildTierTable(songs, difficulty, opts) {
    opts = opts || {};
    var diff = TIER_DIFFICULTIES.indexOf(difficulty) >= 0 ? difficulty : 'MASTER';
    var constants = opts.constants !== undefined ? opts.constants : ratingConstants;
    var meta = opts.meta !== undefined ? opts.meta : songMeta;
    var basis = normalizeChartServer(opts.basis);
    var map = {};
    var groups = [];
    var medley = [];
    var list = songs || [];
    for (var i = 0; i < list.length; i++) {
      var song = list[i];
      if (!song || !song.records) continue;
      var rec = song.records[diff];
      if (!rec || !(rec.level > 0)) continue; // 이 난이도 채보가 없는 곡
      // v1.2.0: 기준별 공식 레벨 (한섭 = krLevel · 일섭 = jpLevel + jpIsPlus · 한섭 기준의 일섭 전용 곡은 0 → 제외)
      var lv = chartBasisLevel(song.id, diff, rec.level, basis);
      if (!(lv > 0)) continue;
      // v1.2.1: 메들리 곡은 서열표 구간에서 제외 (맨 아래 '메들리 · 서열 제외' 요약에만 표시)
      if (isMedleySong(song)) {
        var mlg = tierLevelGroupOf(song.id, diff, lv, meta, basis);
        medley.push({
          songId: String(song.id),
          musicId: ratingMusicId(song.id),
          title: String(song.title == null ? '' : song.title),
          altTitle: String(song.altTitle == null ? '' : song.altTitle),
          difficulty: diff,
          level: lv,
          levelLabel: mlg ? mlg.key : String(lv)
        });
        continue;
      }
      var status = statusFromName(rec.status);
      var c = tierChartConstant(song.id, diff, constants);
      var lg = tierLevelGroupOf(song.id, diff, lv, meta, basis);
      // v1.2.1: 상수 유무와 무관하게 자기 공식 레벨 구간에 넣는다
      var key = lg ? lg.key : String(lv);
      var label = lg ? lg.label : ('Lv.' + lv);
      if (!map[key]) {
        map[key] = {
          key: key,
          label: label,
          number: lg ? lg.number : lv,
          plus: !!(lg && lg.plus),
          isUnclassified: false,
          constMin: null,
          constMax: null,
          noConstant: 0,
          counts: null,
          charts: []
        };
        groups.push(map[key]);
      }
      map[key].charts.push({
        songId: String(song.id),
        musicId: ratingMusicId(song.id),
        title: String(song.title == null ? '' : song.title),
        altTitle: String(song.altTitle == null ? '' : song.altTitle),
        artist: String(song.artist == null ? '' : song.artist),
        unit: unitFromName(song.unit),
        difficulty: diff,
        level: lv,
        levelLabel: lg ? lg.key : String(lv),
        status: status,
        constant: c ? c.value : null,
        constantKey: c ? c.key : '',
        fc: c ? c.fc : null,
        ap: c ? c.ap : null,
        groupKey: key,
        groupLabel: label,
        unclassified: !c
      });
    }
    groups.sort(function (a, b) {
      if (b.number !== a.number) return b.number - a.number;
      if (a.plus !== b.plus) return a.plus ? -1 : 1;
      return 0;
    });
    medley.sort(function (a, b) { return a.musicId - b.musicId; });
    var allCharts = [];
    var noConstantTotal = 0;
    for (var g = 0; g < groups.length; g++) {
      var grp = groups[g];
      grp.charts.sort(function (a, b) {
        var aHas = a.constant != null, bHas = b.constant != null;
        if (aHas !== bHas) return aHas ? -1 : 1; // 상수 있는 채보 먼저 → 상수 없는 채보는 뒤쪽
        if (aHas && b.constant !== a.constant) return b.constant - a.constant; // 기준 상수 내림차순
        if (b.level !== a.level) return b.level - a.level;
        return a.musicId - b.musicId; // 상수 없는 채보는 곡 번호 순
      });
      grp.noConstant = 0;
      grp.counts = tierCountsOf(grp.charts);
      for (var k = 0; k < grp.charts.length; k++) {
        var ch = grp.charts[k];
        if (ch.constant != null) {
          if (grp.constMin === null || ch.constant < grp.constMin) grp.constMin = ch.constant;
          if (grp.constMax === null || ch.constant > grp.constMax) grp.constMax = ch.constant;
        } else {
          grp.noConstant++;
          noConstantTotal++;
        }
        allCharts.push(ch);
      }
    }
    var counts = tierCountsOf(allCharts);
    counts.withConstant = allCharts.length - noConstantTotal;
    counts.noConstant = noConstantTotal;
    // v1.2.1: 상수 없는 곡도 자기 레벨 구간에 들어가므로 '상수 미분류' 더미는 없다
    counts.unclassified = 0;
    counts.medley = medley.length;
    counts.groups = groups.length;
    return {
      difficulty: diff,
      basis: basis,
      constantsLoaded: !!(constants && constants.entries),
      groups: groups,
      medley: medley,
      counts: counts,
      charts: allCharts
    };
  }

  /** 달성 필터(정확 일치): ALL 전체 · NONE 미달성 · CLEAR 클리어 · FC 풀콤보 · AP 올퍼펙트 */
  function tierChartMatches(chart, filter) {
    var st = statusFromName(chart && chart.status);
    if (filter === 'NONE') return st === 'NONE';
    if (filter === 'CLEAR') return st === 'CLEAR';
    if (filter === 'FC') return st === 'FC';
    if (filter === 'AP') return st === 'AP';
    return true;
  }

  /** 서열표 그룹을 달성 필터로 거른다(빈 구간은 빼고, 구간 counts · constMin/Max 는 구간 전체 기준 유지). */
  function filterTierGroups(groups, filter) {
    var out = [];
    var list = groups || [];
    for (var i = 0; i < list.length; i++) {
      var g = list[i];
      var charts = [];
      for (var j = 0; j < g.charts.length; j++) {
        if (tierChartMatches(g.charts[j], filter)) charts.push(g.charts[j]);
      }
      if (!charts.length) continue;
      out.push(Object.assign({}, g, { charts: charts }));
    }
    return out;
  }

  /** 곡 유튜브 검색어: '프로젝트 세카이 ' + (원제 altTitle || 곡명 title) (+ 한국어 곡명이 다르면 함께) */
  function youtubeSearchQuery(song) {
    var title = String(song && song.title != null ? song.title : '').trim();
    var alt = String(song && song.altTitle != null ? song.altTitle : '').trim();
    var base = alt || title;
    var q = '프로젝트 세카이';
    if (base) q += ' ' + base;
    if (title && alt && title !== alt) q += ' ' + title;
    return q;
  }

  function youtubeSearchUrl(song) {
    return YOUTUBE_SEARCH_BASE + encodeURIComponent(youtubeSearchQuery(song));
  }

  // ---------------------------------------------------------------- 곡 메타 (v1.4.0 · 하코/공모전/원곡 · 일섭 난이도 +)

  /** data/song_meta.json 을 안전하게 정리한다. */
  function parseSongMeta(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var tags = {};
    var srcTags = (raw.origin && raw.origin.tags && typeof raw.origin.tags === 'object' && !Array.isArray(raw.origin.tags)) ? raw.origin.tags : {};
    var tagKeys = Object.keys(srcTags);
    for (var i = 0; i < tagKeys.length; i++) {
      var id = String(tagKeys[i]).slice(0, 40);
      var t = srcTags[tagKeys[i]];
      if (id && ORIGIN_BY_NAME[t]) tags[id] = t;
    }
    // v1.2.0: 일섭 추가 곡(jp_N) 분류는 origin.jpTags 에 따로 둔다 (기존 한섭 632곡 태그는 그대로)
    var jpTags = {};
    var srcJpTags = (raw.origin && raw.origin.jpTags && typeof raw.origin.jpTags === 'object' && !Array.isArray(raw.origin.jpTags)) ? raw.origin.jpTags : {};
    var jpTagKeys = Object.keys(srcJpTags);
    for (var ji = 0; ji < jpTagKeys.length; ji++) {
      var jid = String(jpTagKeys[ji]).slice(0, 40);
      var jt = srcJpTags[jpTagKeys[ji]];
      if (jid && ORIGIN_BY_NAME[jt]) jpTags[jid] = jt;
    }
    var jpPlus = {};
    var srcCharts = (raw.jpPlus && raw.jpPlus.charts && typeof raw.jpPlus.charts === 'object' && !Array.isArray(raw.jpPlus.charts)) ? raw.jpPlus.charts : {};
    var chartKeys = Object.keys(srcCharts);
    for (var j = 0; j < chartKeys.length; j++) {
      var sid = String(chartKeys[j]).slice(0, 40);
      var byDiff = srcCharts[chartKeys[j]];
      if (!sid || !byDiff || typeof byDiff !== 'object') continue;
      var out = {};
      for (var d = 0; d < DIFFICULTY_NAMES.length; d++) {
        var diff = DIFFICULTY_NAMES[d];
        var v = byDiff[diff];
        if (typeof v === 'number' && isFinite(v) && v > 0) out[diff] = v;
      }
      if (Object.keys(out).length > 0) jpPlus[sid] = out;
    }
    return {
      tags: tags,
      jpTags: jpTags,
      jpPlus: jpPlus,
      originSource: (raw.origin && typeof raw.origin.source === 'string') ? raw.origin.source.slice(0, 600) : '',
      plusSource: (raw.jpPlus && typeof raw.jpPlus.source === 'string') ? raw.jpPlus.source.slice(0, 300) : '',
      originCounts: (raw.origin && raw.origin.counts) || null,
      plusCounts: (raw.jpPlus && raw.jpPlus.counts) || null,
      jpServer: (raw.jpServer && typeof raw.jpServer === 'object' && !Array.isArray(raw.jpServer)) ? raw.jpServer : null,
      generatedAt: typeof raw.generatedAt === 'string' ? raw.generatedAt.slice(0, 40) : ''
    };
  }

  function setSongMeta(raw) {
    songMeta = parseSongMeta(raw);
    return songMeta;
  }

  function getSongMeta() {
    return songMeta;
  }

  /** 곡 분류: 'hako' | 'contest' | 'original' | '' (확인되지 않으면 빈 문자열) */
  function songOriginTag(songId, meta) {
    var m = meta !== undefined ? meta : songMeta;
    if (!m) return '';
    var id = String(songId == null ? '' : songId);
    var t = (m.tags && m.tags[id]) || (m.jpTags && m.jpTags[id]);
    return ORIGIN_BY_NAME[t] ? t : '';
  }

  function songOriginLabel(songId, meta) {
    var t = songOriginTag(songId, meta);
    return t ? ORIGIN_BY_NAME[t].label : '';
  }

  function originTagInfo(name) {
    return ORIGIN_BY_NAME[name] || null;
  }

  /** 이 채보가 일섭 공식 '+' 세분화 대상인지 (일섭 playLevel == 한섭 level 일 때만) */
  function songHasPlus(songId, difficulty, level, meta) {
    var m = meta !== undefined ? meta : songMeta;
    if (!m || !m.jpPlus) return false;
    var byDiff = m.jpPlus[String(songId == null ? '' : songId)];
    if (!byDiff) return false;
    var v = byDiff[difficulty];
    if (typeof v !== 'number' || !isFinite(v)) return false;
    return level == null || Math.abs(v - level) < 1e-9;
  }

  /** 난이도 표기: 29 → '29+' (일섭 공식 +) 또는 '29' */
  function levelLabel(level, songId, difficulty, meta) {
    var n = Math.floor(Number(level) || 0);
    if (n <= 0) return '';
    return songHasPlus(songId, difficulty, n, meta) ? (n + '+') : String(n);
  }

  // ---------------------------------------------------------------- 자켓 이미지

  /** data/jackets.json 한 구간(곡 id → https 자켓 URL)을 안전하게 정리한다. */
  function parseJacketSection(src) {
    var out = {};
    if (!src || typeof src !== 'object' || Array.isArray(src)) return out;
    var keys = Object.keys(src);
    for (var i = 0; i < keys.length; i++) {
      var id = String(keys[i]).slice(0, 40);
      var u = src[keys[i]];
      if (id && typeof u === 'string' && /^https:\/\/storage\.sekai\.best\/[A-Za-z0-9._~\-/]+$/.test(u) && u.length <= 300) out[id] = u;
    }
    return out;
  }

  /** data/jackets.json 을 안전하게 정리한다 (kr_N → https 자켓 URL). jpJackets 는 따로 보관한다. */
  function parseJackets(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var src = (raw.jackets && typeof raw.jackets === 'object' && !Array.isArray(raw.jackets)) ? raw.jackets : null;
    if (!src) return null;
    return parseJacketSection(src);
  }

  function setJackets(raw) {
    jacketMap = parseJackets(raw) || {};
    var jpSrc = (raw && raw.jpJackets && typeof raw.jpJackets === 'object' && !Array.isArray(raw.jpJackets)) ? raw.jpJackets : null;
    jpJacketMap = jpSrc ? parseJacketSection(jpSrc) : {};
    return jacketMap;
  }

  function getJacketUrl(songId) {
    var id = String(songId == null ? '' : songId);
    return jacketMap[id] || jpJacketMap[id] || '';
  }

  // ---------------------------------------------------------------- 서버별 난이도 (v1.2.0 — 한섭 krLevel · 일섭 jpLevel + jpIsPlus)

  /** songs_kr.json · songs_jp.json 의 채보별 levels 를 안전하게 정리한다. */
  function parseChartLevels(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var out = {};
    var any = false;
    for (var i = 0; i < DIFFICULTY_NAMES.length; i++) {
      var diff = DIFFICULTY_NAMES[i];
      var e = raw[diff];
      if (!e || typeof e !== 'object' || Array.isArray(e)) continue;
      var kr = (typeof e.krLevel === 'number' && isFinite(e.krLevel) && e.krLevel > 0) ? clamp(Math.floor(e.krLevel), 1, MAX_LEVEL) : null;
      var jp = (typeof e.jpLevel === 'number' && isFinite(e.jpLevel) && e.jpLevel > 0) ? clamp(Math.floor(e.jpLevel), 1, MAX_LEVEL) : null;
      var plus = e.jpIsPlus === true && jp != null;
      if (kr == null && jp == null) continue;
      out[diff] = { krLevel: kr, jpLevel: jp, jpIsPlus: plus };
      any = true;
    }
    return any ? out : null;
  }

  /**
   * 채보별 한섭/일섭 레벨 표를 넣는다.
   * source: parseCatalog 결과(또는 songs_kr.json · songs_jp.json 배열) · 또는 { songId: levels } 맵
   */
  function setChartLevels(source) {
    var map = {};
    if (Array.isArray(source)) {
      for (var i = 0; i < source.length; i++) {
        var s = source[i];
        if (!s || typeof s !== 'object') continue;
        var id = String(s.id == null ? '' : s.id).trim().slice(0, 40);
        if (!id) continue;
        var lv = parseChartLevels(s.levels);
        if (lv) map[id] = lv;
      }
    } else if (source && typeof source === 'object') {
      var keys = Object.keys(source);
      for (var k = 0; k < keys.length; k++) {
        var kid = String(keys[k]).slice(0, 40);
        var klv = parseChartLevels(source[keys[k]]);
        if (kid && klv) map[kid] = klv;
      }
    }
    chartLevelMap = map;
    return { songs: Object.keys(map).length };
  }

  function clearChartLevels() {
    chartLevelMap = null;
  }

  function getChartLevels() {
    return chartLevelMap;
  }

  function chartLevelInfo(songId, difficulty) {
    if (!chartLevelMap) return null;
    var row = chartLevelMap[String(songId == null ? '' : songId)];
    if (!row) return null;
    return row[difficulty] || null;
  }

  /** 'kr' | 'jp' 로 정규화 (그 밖의 값은 일섭 기준) */
  function normalizeChartServer(basis) {
    return basis === CHART_SERVER_KR ? CHART_SERVER_KR : CHART_SERVER_JP;
  }

  /** 곡 기록 탭 서버 필터 칩 값: 'all' | 'kr' | 'jp' */
  function normalizeSongServerFilter(server) {
    if (server === 'kr' || server === 'jp') return server;
    return 'all';
  }

  /** 이 곡 id 가 일섭 추가 곡(jp_N)인지 */
  function isJpSongId(songId) {
    return /^jp_\d+$/.test(String(songId == null ? '' : songId));
  }

  /** 이 곡이 일섭 DB 에도 있는지 (jp_N 은 항상, kr_N 은 chartLevels 에 일섭 레벨이 있거나 모를 때는 true) */
  function isJpAvailableSong(songId) {
    var id = String(songId == null ? '' : songId);
    if (isJpSongId(id)) return true;
    if (!chartLevelMap) return true;
    var row = chartLevelMap[id];
    if (!row) return true;
    for (var i = 0; i < DIFFICULTY_NAMES.length; i++) {
      var e = row[DIFFICULTY_NAMES[i]];
      if (e && e.jpLevel > 0) return true;
    }
    return false;
  }

  /**
   * 기준(basis)에 따른 채보 공식 정수 레벨.
   *   한섭(kr): krLevel (없으면 0 → 한섭 미출시)\n   *   일섭(jp): jpLevel (없으면 한섭 전용 곡이므로 krLevel 로 대체)
   * chartLevels 에 없는 곡(사용자 직접 추가 곡)은 기록 레벨(fallbackLevel)을 그대로 쓴다.
   */
  function chartBasisLevel(songId, difficulty, fallbackLevel, basis) {
    var b = normalizeChartServer(basis);
    var id = String(songId == null ? '' : songId);
    // 일섭 추가 데이터셋 곡(jp_N)은 한섭 기준 계산·서열표에서 뺀다 (한섭 카탈로그는 songs_kr.json 의 kr_N)
    if (b === CHART_SERVER_KR && isJpSongId(id)) return 0;
    var info = chartLevelInfo(id, difficulty);
    if (info) {
      if (b === CHART_SERVER_KR) return info.krLevel > 0 ? info.krLevel : 0;
      if (info.jpLevel > 0) return info.jpLevel;
      return info.krLevel > 0 ? info.krLevel : 0;
    }
    return fallbackLevel > 0 ? fallbackLevel : 0;
  }

  /** 기준(basis)에 따른 난이도 표기: 한섭 '34' / 일섭 '33+' · '35' */
  function chartBasisLabel(songId, difficulty, fallbackLevel, basis) {
    var b = normalizeChartServer(basis);
    var info = chartLevelInfo(songId, difficulty);
    if (info) {
      if (b === CHART_SERVER_KR) return info.krLevel > 0 ? String(info.krLevel) : '';
      var jpLv = info.jpLevel > 0 ? info.jpLevel : info.krLevel;
      if (!(jpLv > 0)) return '';
      return jpLv + ((info.jpLevel > 0 && info.jpIsPlus === true) ? '+' : '');
    }
    var fb = Number(fallbackLevel) || 0;
    if (!(fb > 0)) return '';
    if (b === CHART_SERVER_KR) return String(Math.floor(fb));
    return levelLabel(fb, songId, difficulty);
  }

  /** 이 채보가 일섭 기준 '+' 인지 (chartLevels 의 jpIsPlus) */
  function chartHasJpPlus(songId, difficulty) {
    var info = chartLevelInfo(songId, difficulty);
    return !!(info && info.jpLevel > 0 && info.jpIsPlus === true);
  }

  /** 이 곡의 채보들 중 한섭 레벨과 일섭 표기가 다른 채보가 있는지 (상세 화면 나란히 표시용) */
  function chartLevelsDiffer(songId, difficulty) {
    var info = chartLevelInfo(songId, difficulty);
    if (!info) return false;
    var jp = info.jpLevel > 0 ? info.jpLevel : info.krLevel;
    var kr = info.krLevel;
    if (kr == null || jp == null) return kr !== jp && !(kr == null && jp == null);
    return kr !== jp || info.jpIsPlus === true;
  }

  /** 기준(basis)별 곡 id → { 난이도: 정수 레벨 } 맵 (거병·문어 · 레벨 필터 · 서열표용) */
  function buildBasisLevelMap(basis) {
    if (!chartLevelMap) return null;
    var b = normalizeChartServer(basis);
    var out = {};
    var ids = Object.keys(chartLevelMap);
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i];
      var row = chartLevelMap[id];
      var m = {};
      for (var d = 0; d < DIFFICULTY_NAMES.length; d++) {
        var diff = DIFFICULTY_NAMES[d];
        var e = row[diff];
        if (!e) continue;
        var lv = 0;
        if (b === CHART_SERVER_KR) lv = (!isJpSongId(id) && e.krLevel > 0) ? e.krLevel : 0;
        else lv = e.jpLevel > 0 ? e.jpLevel : (e.krLevel > 0 ? e.krLevel : 0);
        if (lv > 0) m[diff] = lv;
      }
      out[id] = m;
    }
    return out;
  }

  // ---------------------------------------------------------------- 미래시 (v1.2.0 future_kr.json)

  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  function futureDate(v) {
    var s = String(v == null ? '' : v).trim();
    return DATE_RE.test(s) ? s : '';
  }

  /** data/future_kr.json 을 안전하게 정리한다. */
  function parseFutureData(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var characters = parseFutureCharacters(raw.characters);
    var songs = [];
    var srcSongs = Array.isArray(raw.songs) ? raw.songs : [];
    for (var i = 0; i < srcSongs.length; i++) {
      var s = srcSongs[i];
      if (!s || typeof s !== 'object') continue;
      var id = String(s.id == null ? '' : s.id);
      if (!/^jp_\d+$/.test(id)) continue;
      var kind = (s.kind === 'krUpcoming' || s.kind === 'krReleased') ? s.kind : 'jpOnly';
      songs.push({
        id: id,
        musicId: Math.max(0, optInt(s, 'musicId', 0)),
        title: String(s.title == null ? '' : s.title).trim().slice(0, 80),
        altTitle: String(s.altTitle == null ? '' : s.altTitle).trim().slice(0, 80),
        artist: String(s.artist == null ? '' : s.artist).trim().slice(0, 60),
        unit: unitFromName(optString(s, 'unit')),
        kind: kind,
        jpPublishedAt: Math.max(0, optInt(s, 'jpPublishedAt', 0)),
        jpPublishedDate: futureDate(s.jpPublishedDate),
        krPublishedAt: Math.max(0, optInt(s, 'krPublishedAt', 0)),
        krPublishedDate: futureDate(s.krPublishedDate),
        expectedKrDate: futureDate(s.expectedKrDate),
        expectedKrSource: optString(s, 'expectedKrSource').slice(0, 20),
        stale: s.stale === true
      });
    }
    var events = [];
    var srcEvents = Array.isArray(raw.events) ? raw.events : [];
    for (var e = 0; e < srcEvents.length; e++) {
      var ev = srcEvents[e];
      if (!ev || typeof ev !== 'object') continue;
      var banner = sanitizeFutureBannerUrl(ev.bannerUrl);
      events.push({
        id: Math.max(0, optInt(ev, 'id', 0)),
        name: String(ev.name == null ? '' : ev.name).trim().slice(0, 120),
        titleKo: optString(ev, 'titleKo').trim().slice(0, 120),
        assetbundleName: sanitizeFutureEventAb(ev.assetbundleName),
        eventType: optString(ev, 'eventType').slice(0, 40),
        eventTypeLabel: optString(ev, 'eventTypeLabel').slice(0, 40),
        unitLabel: optString(ev, 'unitLabel').slice(0, 40),
        focusType: normalizeFutureFocusType(ev.focusType),
        focusUnit: normalizeFutureUnitCode(ev.focusUnit),
        focusUnitLabel: optString(ev, 'focusUnitLabel').trim().slice(0, 40),
        bonusAttr: normalizeFutureAttr(ev.bonusAttr),
        members: parseFutureMembers(ev.members),
        fourStarMemberIds: parseFutureIdList(ev.fourStarMemberIds),
        fourStarCards: parseFutureFourStarCards(ev.fourStarCards),
        bannerUrl: banner,
        startAt: Math.max(0, optInt(ev, 'startAt', 0)),
        closedAt: Math.max(0, optInt(ev, 'closedAt', 0)),
        jpStartDate: futureDate(ev.jpStartDate),
        jpEndDate: futureDate(ev.jpEndDate),
        expectedKrStart: futureDate(ev.expectedKrStart),
        expectedKrEnd: futureDate(ev.expectedKrEnd)
      });
    }
    var krEvents = [];
    var srcKr = Array.isArray(raw.krEvents) ? raw.krEvents : [];
    for (var k = 0; k < srcKr.length; k++) {
      var ke = srcKr[k];
      if (!ke || typeof ke !== 'object') continue;
      var krName = String(ke.name == null ? '' : ke.name).trim().slice(0, 120);
      krEvents.push({
        id: Math.max(0, optInt(ke, 'id', 0)),
        name: krName,
        titleKo: (optString(ke, 'titleKo').trim() || krName).slice(0, 120),
        eventType: optString(ke, 'eventType').slice(0, 40),
        eventTypeLabel: optString(ke, 'eventTypeLabel').slice(0, 40),
        unitLabel: optString(ke, 'unitLabel').slice(0, 40),
        focusType: normalizeFutureFocusType(ke.focusType),
        focusUnit: normalizeFutureUnitCode(ke.focusUnit),
        focusUnitLabel: optString(ke, 'focusUnitLabel').trim().slice(0, 40),
        bonusAttr: normalizeFutureAttr(ke.bonusAttr),
        members: parseFutureMembers(ke.members),
        fourStarMemberIds: parseFutureIdList(ke.fourStarMemberIds),
        fourStarCards: parseFutureFourStarCards(ke.fourStarCards),
        assetbundleName: sanitizeFutureEventAb(ke.assetbundleName),
        bannerUrl: sanitizeFutureBannerUrl(ke.bannerUrl),
        startAt: Math.max(0, optInt(ke, 'startAt', 0)),
        closedAt: Math.max(0, optInt(ke, 'closedAt', 0)),
        krStartDate: futureDate(ke.krStartDate),
        krEndDate: futureDate(ke.krEndDate),
        jpStartDate: futureDate(ke.jpStartDate)
      });
    }
    // v1.2.2 뽑기·복각 (gachas) — 슬림 스키마 그대로 정리한다 · v1.2.3 nameKo · totalPickups · pickups
    var gachas = [];
    var srcGachas = Array.isArray(raw.gachas) ? raw.gachas : [];
    for (var gi = 0; gi < srcGachas.length; gi++) {
      var ga = srcGachas[gi];
      if (!ga || typeof ga !== 'object') continue;
      var gid = Math.max(0, optInt(ga, 'id', 0));
      if (gid <= 0) continue;
      var gtag = normalizeFutureGachaTag(optString(ga, 'tag'), ga.isRerun === true);
      gachas.push({
        id: gid,
        name: String(ga.name == null ? '' : ga.name).trim().slice(0, 120),
        nameKo: optString(ga, 'nameKo').trim().slice(0, 120),
        gachaType: optString(ga, 'gachaType').slice(0, 20),
        assetbundleName: optString(ga, 'assetbundleName').slice(0, 40),
        startAt: Math.max(0, optInt(ga, 'startAt', 0)),
        endAt: Math.max(0, optInt(ga, 'endAt', 0)),
        expectedKrStartAt: Math.max(0, optInt(ga, 'expectedKrStartAt', 0)),
        expectedKrEndAt: Math.max(0, optInt(ga, 'expectedKrEndAt', 0)),
        tag: gtag,
        isRerun: gtag === 'rerun',
        pickupCount: Math.max(0, Math.min(99, optInt(ga, 'pickupCount', 0))),
        totalPickups: Math.max(0, Math.min(999, optInt(ga, 'totalPickups', 0))),
        pickups: parseFuturePickups(ga.pickups),
        bannerUrl: sanitizeFutureBannerUrl(ga.bannerUrl)
      });
    }
    return {
      generatedAt: futureDate(raw.generatedAt),
      lagDays: Math.max(0, optInt(raw, 'lagDays', 0)),
      note: String(raw.note == null ? '' : raw.note).slice(0, 400),
      lagNote: (raw.lagEvidence && typeof raw.lagEvidence === 'object' && typeof raw.lagEvidence.note === 'string') ? raw.lagEvidence.note.slice(0, 300) : '',
      characters: characters,
      songs: songs,
      events: events,
      krEvents: krEvents,
      gachas: gachas
    };
  }

  /** v1.2.2 뽑기 태그 정리 — isRerun 이면 항상 rerun, 모르는 값은 normal */
  function normalizeFutureGachaTag(tag, isRerun) {
    if (isRerun === true || tag === 'rerun') return 'rerun';
    return FUTURE_GACHA_TAGS.indexOf(tag) >= 0 ? tag : 'normal';
  }

  function futureGachaTagLabel(tag) {
    return FUTURE_GACHA_TAG_LABELS[tag] || FUTURE_GACHA_TAG_LABELS.normal;
  }

  /** v1.2.2 뽑기 필터 일치: 전체 · rerun(복각·재등장) · limited_fes(한정+페스) · birthday(생일) · normal(통상+특수·유료) */
  function futureGachaMatchesFilter(g, filter) {
    var f = String(filter || 'all');
    if (f === 'all') return true;
    if (f === 'rerun') return g.tag === 'rerun';
    if (f === 'limited_fes') return g.tag === 'limited' || g.tag === 'fes';
    if (f === 'birthday') return g.tag === 'birthday';
    if (f === 'normal') return g.tag === 'normal' || g.tag === 'other';
    return true;
  }

  /** v1.2.2 필터에 맞는 뽑기 목록 — 예상 한섭 시작일 빠른 순, 같으면 id 순 */
  function futureGachasOfFilter(data, filter) {
    var d = data || futureData;
    if (!d || !Array.isArray(d.gachas)) return [];
    var out = d.gachas.filter(function (g) { return futureGachaMatchesFilter(g, filter); });
    out.sort(function (a, b) {
      if (a.expectedKrStartAt !== b.expectedKrStartAt) return a.expectedKrStartAt - b.expectedKrStartAt;
      return a.id - b.id;
    });
    return out;
  }

  /** v1.2.2 뽑기 개수 요약: total · rerun · fes · limited · limitedFes · birthday · normal · other · normalAll · withBanner */
  function futureGachaCounts(data) {
    var d = data || futureData;
    var counts = { total: 0, rerun: 0, fes: 0, limited: 0, limitedFes: 0, birthday: 0, normal: 0, other: 0, normalAll: 0, withBanner: 0 };
    var list = d && Array.isArray(d.gachas) ? d.gachas : [];
    for (var i = 0; i < list.length; i++) {
      var g = list[i];
      counts.total++;
      if (counts[g.tag] !== undefined) counts[g.tag]++;
      if (g.tag === 'limited' || g.tag === 'fes') counts.limitedFes++;
      if (g.tag === 'normal' || g.tag === 'other') counts.normalAll++;
      if (g.bannerUrl) counts.withBanner++;
    }
    return counts;
  }

  /** v1.2.2 이벤트 개수 요약: all · kr(한섭 공식 예정) · jp(일섭 예상) */
  function futureEventCounts(data) {
    var d = data || futureData;
    var kr = d && Array.isArray(d.krEvents) ? d.krEvents : [];
    var jp = d && Array.isArray(d.events) ? d.events : [];
    return { all: kr.length + jp.length, kr: kr.length, jp: jp.length };
  }

  /** v1.2.2 밀리초 → KST 'YYYY-MM-DD' (뽑기 기간 표시용) */
  function futureDateFromMs(ms) {
    var n = Number(ms);
    if (!isFinite(n) || n <= 0) return '';
    var d = new Date(n + 9 * 3600000);
    return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate());
  }

  /** 미래시 배너 이미지 URL — storage.sekai.best https URL 만 허용 */
  function sanitizeFutureBannerUrl(u) {
    var s = String(u == null ? '' : u);
    if (s.length > 300) return '';
    return /^https:\/\/storage\.sekai\.best\/[A-Za-z0-9._~\-/]+\.(?:webp|png|jpg|jpeg)$/.test(s) ? s : '';
  }

  // ---------------------------------------------------------------- 미래시 멤버 · 하코 · 번역 (v1.2.3)

  function normalizeFutureFocusType(v) {
    var s = String(v == null ? '' : v);
    return FUTURE_FOCUS_TYPES.indexOf(s) >= 0 ? s : '';
  }

  function normalizeFutureFocusFilter(f) {
    for (var i = 0; i < FUTURE_FOCUS_FILTERS.length; i++) {
      if (FUTURE_FOCUS_FILTERS[i].name === f) return f;
    }
    return 'all';
  }

  function normalizeFutureUnitCode(v) {
    var s = String(v == null ? '' : v);
    return FUTURE_UNIT_LABELS[s] ? s : '';
  }

  function normalizeFutureAttr(v) {
    var s = String(v == null ? '' : v);
    return FUTURE_ATTR_LABELS[s] ? s : '';
  }

  function normalizeFutureRarity(v) {
    var s = String(v == null ? '' : v);
    return FUTURE_RARITY_LABELS[s] ? s : '';
  }

  /** 카드 assetbundleName(res001_no044) 정리 — 형식이 아니면 '' */
  function sanitizeFutureCardAb(v) {
    var s = String(v == null ? '' : v).trim();
    return (s.length <= 24 && FUTURE_AB_RE.test(s)) ? s : '';
  }

  /** 카드 assetbundleName → 카드 얼굴 썸네일 URL (잘못된 값이면 '') */
  function futureCardThumbUrl(ab) {
    var s = sanitizeFutureCardAb(ab);
    return s ? FUTURE_CARD_THUMB_TMPL.replace('%s', s) : '';
  }

  /** v1.2.4 카드 assetbundleName → 각후(특훈 후) 얼굴 썸네일 URL (잘못된 값이면 '') */
  function futureCardAfterThumbUrl(ab) {
    var s = sanitizeFutureCardAb(ab);
    return s ? FUTURE_CARD_AFTER_THUMB_TMPL.replace('%s', s) : '';
  }

  /** v1.2.4 카드 assetbundleName → 큰 일러스트 URL. after=true 면 각후(card_after_training.webp), 아니면 각전(card_normal.webp) */
  function futureCardFullUrl(ab, after) {
    var s = sanitizeFutureCardAb(ab);
    if (!s) return '';
    return FUTURE_CARD_FULL_TMPL.replace('%s', s).replace('%s', after === true ? 'after_training' : 'normal');
  }

  /** v1.2.4 이 카드에 각후(특훈 후) 일러스트가 있는지 — ★4 · ★3 이고 카드 ab 가 있을 때만 */
  function futureHasAfter(p) {
    if (!p || FUTURE_AFTER_RARITIES.indexOf(p.rarity) < 0) return false;
    return !!sanitizeFutureCardAb(p.ab);
  }

  /** v1.2.4 이벤트 assetbundleName 정리 — 영문·숫자·밑줄만(잘못된 값이면 '') */
  function sanitizeFutureEventAb(v) {
    var s = String(v == null ? '' : v).trim();
    return (s.length >= 1 && s.length <= 60 && FUTURE_EVENT_AB_RE.test(s)) ? s : '';
  }

  /** v1.2.4 이벤트 assetbundleName → 이벤트 배경사진(screen/bg.webp) URL (잘못된 값이면 '') */
  function eventBgUrl(ab) {
    var s = sanitizeFutureEventAb(ab);
    return s ? FUTURE_EVENT_BG_TMPL.replace('%s', s) : '';
  }

  /** v1.2.4 카드 일러스트 보기 토글 정리 — normal | after | both (기본 both) */
  function normalizeFuturePickupView(v) {
    for (var i = 0; i < FUTURE_PICKUP_VIEWS.length; i++) {
      if (FUTURE_PICKUP_VIEWS[i].name === v) return v;
    }
    return FUTURE_DEFAULT_PICKUP_VIEW;
  }

  /** v1.2.4 픽업 멤버 카드에 보여 줄 일러스트 단계 — view(both/normal/after) 와 각후 유무에 따라 normal · after 배열.
   *  · both: 각후가 있으면 ['normal','after'], 없으면 ['normal'] (생일 카드는 각전 1장만)
   *  · normal: ['normal']
   *  · after: 각후가 있으면 ['after'], 없으면 각전 ['normal'] 로 폴백 (멤버가 사라지지 않게) */
  function futurePickupHighlights(p, view) {
    var v = normalizeFuturePickupView(view);
    var hasAfter = futureHasAfter(p);
    if (v === 'normal') return ['normal'];
    if (v === 'after') return hasAfter ? ['after'] : ['normal'];
    return hasAfter ? ['normal', 'after'] : ['normal'];
  }

  function parseFutureCharacters(raw) {
    var byId = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return byId;
    var keys = Object.keys(raw);
    for (var i = 0; i < keys.length; i++) {
      var c = raw[keys[i]];
      if (!c || typeof c !== 'object') continue;
      var cid = Math.max(0, optInt(c, 'id', parseInt(keys[i], 10) || 0));
      if (cid <= 0) continue;
      var color = String(c.color == null ? '' : c.color).trim();
      if (!/^#[0-9A-Fa-f]{6}$/.test(color)) color = '';
      byId[cid] = {
        id: cid,
        name: String(c.name == null ? '' : c.name).trim().slice(0, 20),
        fullName: String(c.fullName == null ? '' : c.fullName).trim().slice(0, 40),
        unit: normalizeFutureUnitCode(c.unit),
        color: color
      };
    }
    return byId;
  }

  function parseFutureMembers(raw) {
    var out = [];
    var src = Array.isArray(raw) ? raw : [];
    var seen = {};
    for (var i = 0; i < src.length && out.length < 30; i++) {
      var m = src[i];
      if (!m || typeof m !== 'object') continue;
      var id = Math.max(0, optInt(m, 'id', 0));
      if (id <= 0 || seen[id]) continue;
      seen[id] = true;
      out.push({
        id: id,
        name: String(m.name == null ? '' : m.name).trim().slice(0, 20),
        fullName: String(m.fullName == null ? '' : m.fullName).trim().slice(0, 40),
        unit: normalizeFutureUnitCode(m.unit)
      });
    }
    return out;
  }

  /** 카드 목록(픽업 · 이벤트 ★4 공용) — {id(characterId), name, fullName, rarity, attr, ab} · id 중복 제거 */
  function parseFutureCardList(raw, max, onlyFourStar) {
    var out = [];
    var src = Array.isArray(raw) ? raw : [];
    var seen = {};
    for (var i = 0; i < src.length && out.length < max; i++) {
      var p = src[i];
      if (!p || typeof p !== 'object') continue;
      var id = Math.max(0, optInt(p, 'id', 0));
      if (id <= 0 || seen[id]) continue;
      var rarity = normalizeFutureRarity(p.rarity);
      if (onlyFourStar && rarity !== '4') continue;
      seen[id] = true;
      out.push({
        id: id,
        name: String(p.name == null ? '' : p.name).trim().slice(0, 20),
        fullName: String(p.fullName == null ? '' : p.fullName).trim().slice(0, 40),
        rarity: rarity,
        attr: normalizeFutureAttr(p.attr),
        ab: sanitizeFutureCardAb(p.ab)
      });
    }
    return out;
  }

  function parseFuturePickups(raw) {
    return parseFutureCardList(raw, FUTURE_MAX_PICKUP_MEMBERS, false);
  }

  /** v1.2.5 이벤트 ★4 카드 목록 (fourStarCards) — rarity '4' 만 · 최대 30장 */
  function parseFutureFourStarCards(raw) {
    return parseFutureCardList(raw, FUTURE_MAX_EVENT_CARDS, true);
  }

  /** v1.2.5 이벤트 ★4 멤버 characterId 목록 (fourStarMemberIds) — 양의 정수 · 중복 제거 */
  function parseFutureIdList(raw, max) {
    var out = [];
    var seen = {};
    var src = Array.isArray(raw) ? raw : [];
    var limit = max || FUTURE_MAX_EVENT_CARDS;
    for (var i = 0; i < src.length && out.length < limit; i++) {
      var id = strictInt(src[i]);
      if (id == null || id <= 0 || seen[id]) continue;
      seen[id] = true;
      out.push(id);
    }
    return out;
  }

  /** v1.2.5 이벤트 보너스 멤버가 그 이벤트의 ★4 멤버인지 (fourStarMemberIds 포함 여부) */
  function futureIsFourStarMember(ev, id) {
    if (!ev || !Array.isArray(ev.fourStarMemberIds)) return false;
    return ev.fourStarMemberIds.indexOf(Number(id)) >= 0;
  }

  /** v1.2.5 라이트박스에서 보여 줄 일러스트 단계 — 각후가 있으면 ['normal', 'after'], 없으면 ['normal'] */
  function futureCardPhases(card) {
    return futureHasAfter(card) ? ['normal', 'after'] : ['normal'];
  }

  /** v1.2.5 일러스트 단계 표시 이름 */
  function futurePhaseLabel(phase) {
    return phase === 'after' ? '각후' : '각전';
  }

  /** 캐릭터 정보 (future.characters 맵) — 없으면 null */
  function futureCharacter(fd, id) {
    var d = fd || futureData;
    if (!d || !d.characters) return null;
    return d.characters[id] || null;
  }

  /** 캐릭터 컬러 (없으면 기본 회색) */
  function futureCharacterColor(fd, id) {
    var c = futureCharacter(fd, id);
    return (c && c.color) || FUTURE_DEFAULT_CHAR_COLOR;
  }

  function futureFocusLabel(type) {
    return FUTURE_FOCUS_LABELS[type] || '';
  }

  /** 이벤트 카드 배지 문구: '하코 · Leo/need' · '혼합' · '월드 링크' (focusType 없으면 '') */
  function futureFocusBadgeText(ev) {
    if (!ev) return '';
    if (ev.focusType === 'hako') return ev.focusUnitLabel ? ('하코 · ' + ev.focusUnitLabel) : '하코';
    if (ev.focusType === 'world_link') return '월드 링크';
    if (ev.focusType === 'mixed') return '혼합';
    return '';
  }

  function futureAttrLabel(attr) { return FUTURE_ATTR_LABELS[attr] || ''; }
  function futureRarityLabel(r) { return FUTURE_RARITY_LABELS[r] || ''; }
  function futureUnitLabel(unit) { return FUTURE_UNIT_LABELS[unit] || ''; }

  /** 이벤트 표시 제목: titleKo(한국어 번역) 우선, 없으면 name */
  function futureEventTitle(ev) {
    return (ev && (ev.titleKo || ev.name)) || '';
  }

  /** 뽑기 표시 제목: nameKo(한국어 번역) 우선, 없으면 name */
  function futureGachaTitle(g) {
    return (g && (g.nameKo || g.name)) || '';
  }

  /** 뽑기 카드의 멤버 줄 이름 — 복각·재등장은 '복각 멤버', 나머지는 '픽업 멤버' */
  function futurePickupRowLabel(g) {
    return g && g.isRerun ? '복각 멤버' : '픽업 멤버';
  }

  function futureEventMatchesFocus(ev, focus) {
    var f = normalizeFutureFocusFilter(focus);
    if (f === 'all') return true;
    return !!ev && ev.focusType === f;
  }

  /** 유형 필터에 맞는 이벤트 목록 */
  function futureEventsOfFocus(list, focus) {
    var f = normalizeFutureFocusFilter(focus);
    var src = Array.isArray(list) ? list : [];
    if (f === 'all') return src.slice();
    return src.filter(function (ev) { return ev && ev.focusType === f; });
  }

  /** 이벤트 유형 개수 요약(한섭 예정 + 일섭 예상): all · hako · mixed · world_link */
  function futureFocusCounts(data) {
    var d = data || futureData;
    var all = [];
    if (d && Array.isArray(d.krEvents)) all = all.concat(d.krEvents);
    if (d && Array.isArray(d.events)) all = all.concat(d.events);
    var counts = { all: all.length, hako: 0, mixed: 0, world_link: 0 };
    for (var i = 0; i < all.length; i++) {
      var ft = all[i] && all[i].focusType;
      if (counts[ft] !== undefined) counts[ft]++;
    }
    return counts;
  }

  function setFutureData(raw) {
    futureData = parseFutureData(raw);
    return futureData;
  }

  function getFutureData() {
    return futureData;
  }

  /** 미래시 곡 목록: 한섭 출시 예정(krUpcoming) · 일섭 선행(jpOnly, 예정일 순 · 지난 예상일은 뒤로) · 최근 한섭 출시(krReleased) */
  function futureSongsOfKind(data, kind) {
    var d = data || futureData;
    if (!d || !Array.isArray(d.songs)) return [];
    var out = d.songs.filter(function (s) { return s.kind === kind; });
    out.sort(function (a, b) {
      if (!!a.stale !== !!b.stale) return a.stale ? 1 : -1;
      var da = a.expectedKrDate || '9999-99-99', db = b.expectedKrDate || '9999-99-99';
      if (da !== db) return da < db ? -1 : 1;
      return a.musicId - b.musicId;
    });
    return out;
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
      // v1.2.0 서버 필터: 전체('all') | 한섭('kr') | 일섭('jp')
      server: normalizeSongServerFilter(spec.server),
      sort: SORT_BY_NAME[spec.sort] ? spec.sort : 'RECENT'
    };
  }

  /** 필터의 서버 선택을 레벨 기준으로: 한섭을 고르면 'kr' 한섭 공식 레벨, 그 밖에는 'jp' 일섭 최신 패치 레벨 */
  function basisForServerFilter(server) {
    return normalizeSongServerFilter(server) === 'kr' ? CHART_SERVER_KR : CHART_SERVER_JP;
  }

  function hasActiveChips(spec) {
    var s = normalizeFilter(spec);
    return s.server !== 'all' || s.unit != null || s.difficulty != null || s.status != null || s.favoriteOnly || s.minLevel != null || s.maxLevel != null;
  }

  function isDefaultFilter(spec) {
    var s = normalizeFilter(spec);
    return !hasActiveChips(s) && String(s.query).trim() === '' && s.sort === 'RECENT';
  }

  /** 기준(basis) 기준 곡의 최고 레벨 (레벨순 정렬용) */
  function songMaxBasisLevel(song, basis) {
    var max = 0;
    if (!song || !song.records) return 0;
    for (var i = 0; i < DIFFICULTY_NAMES.length; i++) {
      var dn = DIFFICULTY_NAMES[i];
      var rec = song.records[dn];
      if (rec && recHasContent(rec)) {
        var lv = chartBasisLevel(song.id, dn, rec.level, basis);
        if (lv > max) max = lv;
      }
    }
    return max;
  }

  function filterSongs(songs, spec) {
    var s = normalizeFilter(spec);
    var q = s.query.trim().toLowerCase();
    var unit = s.unit;
    var diff = s.difficulty;
    var status = s.status;
    var minLevel = s.minLevel == null ? null : clamp(s.minLevel, 1, MAX_LEVEL);
    var maxLevel = s.maxLevel == null ? null : clamp(s.maxLevel, 1, MAX_LEVEL);
    var basis = basisForServerFilter(s.server);
    var matched = [];

    for (var i = 0; i < songs.length; i++) {
      var song = songs[i];
      // v1.2.0 서버 필터: 한섭 = 한섭 카탈로그(kr_N)만 · 일섭 = 일섭 DB 에 있는 곡(일섭 전용 jp_N 포함, 한섭 전용 제외)
      if (s.server === 'kr' && isJpSongId(song.id)) continue;
      if (s.server === 'jp' && !isJpAvailableSong(song.id)) continue;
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
        candidates = [{ diff: diff, rec: rec }];
      } else {
        candidates = [];
        for (var d = 0; d < DIFFICULTY_NAMES.length; d++) {
          var dn = DIFFICULTY_NAMES[d];
          var r = songGetRecord(song, dn);
          if (r && recHasContent(r)) candidates.push({ diff: dn, rec: r });
        }
      }
      if (status != null) {
        var statusOk = false;
        for (var c = 0; c < candidates.length; c++) if (candidates[c].rec.status === status) { statusOk = true; break; }
        if (!statusOk) continue;
      }
      if (minLevel != null || maxLevel != null) {
        var inRange = false;
        for (var k = 0; k < candidates.length; k++) {
          var cr = candidates[k];
          var lv = chartBasisLevel(song.id, cr.diff, cr.rec.level, basis);
          if (lv > 0 && (minLevel == null || lv >= minLevel) && (maxLevel == null || lv <= maxLevel)) { inRange = true; break; }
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
      out.sort(function (a, b) { return songMaxBasisLevel(b, basis) - songMaxBasisLevel(a, basis); });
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
      var parsedSong = {
        id: id.slice(0, 80),
        title: title.slice(0, 80),
        altTitle: optString(o, 'altTitle').trim().slice(0, 80),
        artist: optString(o, 'artist').trim().slice(0, 60),
        unit: unitFromName(optString(o, 'unit')),
        // v1.2.0: kr_N = 한섭 카탈로그 · jp_N = 일섭 추가 곡 · levels = 채보별 한섭/일섭 레벨 (records 에는 넣지 않는다)
        server: (o.server === 'jp' || isJpSongId(id)) ? CHART_SERVER_JP : CHART_SERVER_KR,
        favorite: false,
        isSample: false,
        createdAt: 0,
        records: records
      };
      var lv = parseChartLevels(o.levels);
      if (lv) parsedSong.levels = lv;
      out.push(parsedSong);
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
      bio: optString(o, 'bio').slice(0, 200),
      photoData: sanitizePhotoData(o.photoData)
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
    if (sanitizePhotoData(d.profile.photoData)) o.profile.photoData = sanitizePhotoData(d.profile.photoData);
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

  // ---------------------------------------------------------------- v1.1.9 계정별 로컬 저장소 슬롯 (guest · uid:<uid>)

  /** 로그인 전(비회원) 소유자 토큰 */
  function guestOwnerToken() { return DATA_OWNER_GUEST; }

  /** uid → 소유자 토큰 ('uid:<uid>' · 비면 'guest') */
  function ownerTokenFromUid(uid) {
    var u = String(uid == null ? '' : uid).trim();
    return u ? 'uid:' + u : DATA_OWNER_GUEST;
  }

  /** 소유자 토큰 정규화 — '' · 'guest' · 'uid:<uid>' · 맨 uid 모두 받아 'guest' 또는 'uid:<uid>' 로 통일 */
  function normalizeOwnerToken(owner) {
    var v = String(owner == null ? '' : owner).trim();
    if (!v || v === DATA_OWNER_GUEST) return DATA_OWNER_GUEST;
    if (v.indexOf('uid:') === 0) {
      var uid = v.slice(4).trim();
      return uid ? 'uid:' + uid : DATA_OWNER_GUEST;
    }
    return 'uid:' + v;
  }

  /** 소유자 토큰 → uid (guest 면 '') */
  function ownerUidFromToken(owner) {
    var t = normalizeOwnerToken(owner);
    return t === DATA_OWNER_GUEST ? '' : t.slice(4);
  }

  function isGuestOwner(owner) { return normalizeOwnerToken(owner) === DATA_OWNER_GUEST; }

  /** 소유자별 슬롯 저장 키 — sekai_data_slot_guest_v1 · sekai_data_slot_uid_<uid>_v1 (uid 의 특수문자는 _ 로 치환) */
  function ownerSlotKey(owner) {
    var t = normalizeOwnerToken(owner);
    if (t === DATA_OWNER_GUEST) return DATA_SLOT_PREFIX + 'guest_v1';
    return DATA_SLOT_PREFIX + 'uid_' + t.slice(4).replace(/[^A-Za-z0-9_-]/g, '_') + '_v1';
  }

  function storageGet(storage, key) {
    try {
      if (!storage || typeof storage.getItem !== 'function') return null;
      return storage.getItem(key);
    } catch (e) { return null; }
  }

  function storageSet(storage, key, value) {
    try {
      if (!storage || typeof storage.setItem !== 'function') return false;
      storage.setItem(key, value);
      return true;
    } catch (e) { return false; }
  }

  /** owner-uid 키에 저장된 현재 소유자 토큰 (없으면 '') */
  function readOwnerToken(storage) {
    var raw = storageGet(storage, DATA_OWNER_KEY);
    if (raw == null || String(raw).trim() === '') return '';
    return normalizeOwnerToken(raw);
  }

  /** owner-uid 키에 소유자 토큰 저장 */
  function writeOwnerToken(storage, owner) {
    var t = normalizeOwnerToken(owner);
    storageSet(storage, DATA_OWNER_KEY, t);
    return t;
  }

  /** 소유자 슬롯 읽기 — 없거나 깨졌으면 null */
  function readSlot(storage, owner) {
    return parseStored(storageGet(storage, ownerSlotKey(owner)));
  }

  /** 소유자 슬롯 쓰기 — 성공 여부 */
  function writeSlot(storage, owner, data) {
    if (!data) return false;
    return storageSet(storage, ownerSlotKey(owner), serializeForStorage(data));
  }

  /** 소유자별 동기화 시각 표 (ms) */
  function readOwnerSyncTimes(storage) {
    var raw = storageGet(storage, DATA_SYNC_KEY);
    var out = {};
    if (!raw) return out;
    try {
      var o = JSON.parse(raw);
      if (!o || typeof o !== 'object' || Array.isArray(o)) return out;
      var keys = Object.keys(o);
      for (var i = 0; i < keys.length; i++) {
        var ms = Number(o[keys[i]]);
        if (isFinite(ms) && ms > 0) out[normalizeOwnerToken(keys[i])] = Math.trunc(ms);
      }
    } catch (e) { /* 무시 */ }
    return out;
  }

  /** 소유자별 마지막 서버 동기화 시각(ms) — 없으면 0 */
  function readOwnerSyncTime(storage, owner) {
    var map = readOwnerSyncTimes(storage);
    var t = normalizeOwnerToken(owner);
    return map[t] > 0 ? map[t] : 0;
  }

  /** 소유자별 마지막 서버 동기화 시각 저장 (ms <= 0 이면 지운다) */
  function writeOwnerSyncTime(storage, owner, ms) {
    var map = readOwnerSyncTimes(storage);
    var t = normalizeOwnerToken(owner);
    var n = Number(ms);
    if (isFinite(n) && n > 0) map[t] = Math.trunc(n);
    else delete map[t];
    storageSet(storage, DATA_SYNC_KEY, JSON.stringify(map));
    return isFinite(n) && n > 0 ? Math.trunc(n) : 0;
  }

  /**
   * v1.1.9 업그레이드 호환 — owner-uid 가 아직 없으면(첫 실행 · v1.1.8 이하에서 올라온 기기)
   *   기존 단일 키(sekai_data)에 남아 있는 기록을 guest 슬롯으로 옮겨 보존한다.
   *   로그인 세션으로 복원 중이어도 현재 로그인된 uid 로 자동 귀속하지 않는다(이전 계정 기록이 섞이는 사고 방지).
   * 반환 { owner, migrated } — owner 는 이제 활성 소유자 토큰('guest' · 'uid:<uid>').
   */
  function migrateLegacyOwner(storage) {
    var existing = readOwnerToken(storage);
    if (existing) return { owner: existing, migrated: false };
    var legacy = parseStored(storageGet(storage, STORAGE_KEY));
    if (legacy) {
      writeSlot(storage, DATA_OWNER_GUEST, legacy);
      writeOwnerToken(storage, DATA_OWNER_GUEST);
      return { owner: DATA_OWNER_GUEST, migrated: true };
    }
    writeOwnerToken(storage, DATA_OWNER_GUEST);
    return { owner: DATA_OWNER_GUEST, migrated: false };
  }

  /**
   * v1.1.9 계정 전환 — prevOwner !== nextOwner 일 때만 동작한다.
   *   1) prevOwner 슬롯에 currentData 를 보존
   *   2) nextOwner 슬롯 읽기 (없으면 data: null — 호출자가 깨끗한 기본 카탈로그로 초기화)
   *   3) owner-uid = nextOwner 로 갱신
   * 반환 { switched, prevOwner, nextOwner, data(null|데이터), saved(prevOwner 슬롯 저장 여부) }
   */
  function switchOwnerSlots(storage, prevOwner, nextOwner, currentData) {
    var prev = normalizeOwnerToken(prevOwner);
    var next = normalizeOwnerToken(nextOwner);
    if (prev === next) return { switched: false, prevOwner: prev, nextOwner: next, data: null, saved: false };
    var saved = currentData ? writeSlot(storage, prev, currentData) : false;
    var loaded = readSlot(storage, next);
    writeOwnerToken(storage, next);
    return { switched: true, prevOwner: prev, nextOwner: next, data: loaded, saved: saved };
  }

  /** v1.1.9 새 계정의 깨끗한 기본 데이터 — 기록 0 · 최근 플레이 0 · 기본 곡 목록(카탈로그가 있을 때) */
  function emptyAccountData(catalog) {
    var base = defaultData();
    if (Array.isArray(catalog) && catalog.length > 0) return syncCatalog(base, catalog).data;
    return base;
  }

  /**
   * v1.1.9 서버 profiles/{uid} 를 자동으로 로컬에 적용할지 판단한다.
   *   local  = { recordCount: 로컬 기록 채보 수, lastSyncedAt: 마지막 서버 동기화 시각(ms) }
   *   remote = { recordCount: 서버 records.length, updatedAt: ISO 문자열 | ms }
   *   → 로컬이 비어 있으면 적용(true) · 서버 updatedAt 이 로컬보다 더 최신이면 적용(true) · 아니면 유지(false)
   */
  function shouldApplyRemoteProfile(local, remote) {
    if (!remote) return false;
    var remoteMs = parseSharedTime(remote.updatedAt);
    var remoteCount = Math.max(0, Math.trunc(Number(remote.recordCount) || 0));
    if (remoteMs <= 0 && remoteCount === 0) return false;
    var localCount = Math.max(0, Math.trunc(Number(local && local.recordCount) || 0));
    if (localCount === 0) return true;
    var localMs = Math.max(0, Math.trunc(Number(local && local.lastSyncedAt) || 0));
    if (localMs <= 0) return true;
    return remoteMs > localMs;
  }

  /** v1.1.9 서버 기록 자동 적용 안내 토스트 문구 */
  function remoteLoadedMessage(count) {
    var n = Math.max(0, Math.trunc(Number(count) || 0));
    return REMOTE_LOADED_TOAST_PREFIX + n + REMOTE_LOADED_TOAST_SUFFIX;
  }

  // ---------------------------------------------------------------- 데이터 변경 (Android SekaiViewModel 이식)

  function saveProfile(data, profile) {
    var prevPhoto = data && data.profile ? data.profile.photoData : '';
    var photoSource = profile.photoData === undefined ? prevPhoto : profile.photoData;
    var cleaned = {
      nickname: String(profile.nickname == null ? '' : profile.nickname).trim().slice(0, 20) || '이치카 팬',
      playerRank: clamp(Math.trunc(Number(profile.playerRank) || 0), 0, 9999),
      favoriteUnit: unitFromName(profile.favoriteUnit),
      favoriteCharacter: String(profile.favoriteCharacter == null ? '' : profile.favoriteCharacter).trim().slice(0, 30) || '호시노 이치카',
      bio: String(profile.bio == null ? '' : profile.bio).trim().slice(0, 200),
      photoData: sanitizePhotoData(photoSource)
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

  /**
   * 실제 사용자가 기록한 채보 수 (v1.1 버그 수정).
   * 예전에는 overallStats().chartCount(DB 전체 채보 수 = 3389)를 recordedCharts 로 써서
   * 기록이 하나도 없는 프로필도 '기록된 채보 3389'로 보였다. 이제는 상태 · 점수 · 판정 · 메모가
   * 있는 실제 기록(recHasPlayerData)만 센다.
   */
  function recordedChartCount(songs) {
    var list = songs || [];
    var n = 0;
    for (var i = 0; i < list.length; i++) {
      var records = (list[i] && list[i].records) || {};
      for (var j = 0; j < DIFFICULTY_NAMES.length; j++) {
        if (recHasPlayerData(records[DIFFICULTY_NAMES[j]])) n++;
      }
    }
    return n;
  }

  /** 공유 프로필의 요약 통계(통계 탭의 overallStats 와 같은 값 + 거병·문어 점수). */
  function sharedStats(data) {
    var songs = (data && data.songs) || [];
    var overall = overallStats(songs);
    var rating = computeRating(songs);
    return {
      totalSongs: overall.songCount,
      // v1.1: 전체 채보 수(3389)가 아니라 실제 기록한 채보 수
      recordedCharts: recordedChartCount(songs),
      clearCount: overall.clearCount,
      fcCount: overall.fcCount,
      apCount: overall.apCount,
      geobyeongScore: rating.geobyeong.score,
      muneoScore: rating.muneo.score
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
      // v1.5.4: 로그인 아이디(@username)를 공유 문서에 넣지 않는다 (기존 스키마 키는 호환을 위해 빈 문자열로 유지)
      username: '',
      // v1.5.4: 관리자 칭호 배지 표시용 — 로그인 아이디 대신 이 boolean 만 저장한다
      isAdmin: opts.isAdmin === true,
      shareCode: isValidShareCode(code) ? code : '',
      nickname: String(profile.nickname == null ? '' : profile.nickname).trim().slice(0, 20) || '이치카 팬',
      rank: clamp(Math.trunc(Number(profile.playerRank) || 0), 0, 9999),
      favoriteUnit: unitFromName(profile.favoriteUnit),
      favoriteCharacter: String(profile.favoriteCharacter == null ? '' : profile.favoriteCharacter).trim().slice(0, 30) || '호시노 이치카',
      bio: String(profile.bio == null ? '' : profile.bio).trim().slice(0, 200),
      photoData: sanitizePhotoData(profile.photoData),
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

  /**
   * 공유 문서의 stats 를 정리한다. geobyeongScore · muneoScore 가 없으면(옛 프로필)
   * records 로 계산해서 채우고 ratingFromRecords = true 로 표시한다.
   * v1.1: recordedCharts 는 records 배열이 있으면 records.length(실제 기록한 채보 수)로 보여 준다.
   * 옛 서버 프로필에 남아 있는 3389 같은 '전체 채보 수' 값도 즉시 실제 기록 수로 보이게 하기 위함이다.
   */
  function sharedStatsSafe(stats, records, hasRecordsArray) {
    var geo = optNullableInt(stats, 'geobyeongScore');
    var mun = optNullableInt(stats, 'muneoScore');
    var fromRecords = false;
    if (geo == null || mun == null) {
      var r = computeRatingFromRecords(records || []);
      if (geo == null) geo = r.geobyeong.score;
      if (mun == null) mun = r.muneo.score;
      fromRecords = true;
    }
    var storedRecorded = Math.max(0, optInt(stats, 'recordedCharts', 0));
    var recorded = hasRecordsArray === false ? storedRecorded : (Array.isArray(records) ? records.length : storedRecorded);
    return {
      totalSongs: Math.max(0, optInt(stats, 'totalSongs', 0)),
      recordedCharts: recorded,
      clearCount: Math.max(0, optInt(stats, 'clearCount', 0)),
      fcCount: Math.max(0, optInt(stats, 'fcCount', 0)),
      apCount: Math.max(0, optInt(stats, 'apCount', 0)),
      geobyeongScore: clamp(Math.max(0, geo), 0, 9999999),
      muneoScore: clamp(Math.max(0, mun), 0, 9999999),
      ratingFromRecords: fromRecords
    };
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
      // v1.5.4: 예전 문서에 남아 있는 username(@아이디)은 읽을 때 무시한다
      // 대신 관리자 칭호 배지용 isAdmin 불리언만 읽는다 (새 문서의 isAdmin 또는 옛 문서의 username == pjs_0616)
      username: '',
      isAdmin: optBoolean(o, 'isAdmin', false) === true || normalizeUsername(optString(o, 'username')) === ADMIN_USERNAME,
      shareCode: normalizeShareCode(optString(o, 'shareCode')),
      nickname: optString(o, 'nickname').trim().slice(0, 20) || '이름 없는 친구',
      rank: clamp(optInt(o, 'rank', 1), 0, 9999),
      favoriteUnit: unitFromName(optString(o, 'favoriteUnit')),
      favoriteCharacter: optString(o, 'favoriteCharacter').trim().slice(0, 30),
      bio: optString(o, 'bio').slice(0, 200),
      photoData: sanitizePhotoData(o.photoData),
      isPublic: optBoolean(o, 'isPublic', false),
      stats: sharedStatsSafe(stats, records, Array.isArray(o.records)),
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
  /** v1.5.0 관리자 계정 — Firestore 규칙 isAdmin() 과 같은 값 (UI 는 이 이메일일 때만 관리자 버튼을 보여 준다) */
  var ADMIN_USERNAME = 'pjs_0616';
  var ADMIN_EMAIL = 'pjs_0616@sekai-record.app';
  /** 실제 복구용 이메일 형식 (도메인에 점이 있는 일반적인 이메일 · 연속 점·빈 도메인 조각 불가) */
  var REAL_EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/;
  /** v1.5.0 아이디 / 비밀번호 찾기 안내 문구 (v1.5.3: 문의 이메일 주소는 화면에 노출하지 않는다) */
  var PASSWORD_RESET_LEGACY_MESSAGE = '기존 아이디 전용 계정은 자동 재설정 메일을 보낼 수 없어요. 설정 → 문의하기로 문의해 주세요.';
  var FIND_USERNAME_HELP = '가입한 이메일로 그대로 로그인하거나, 위 비밀번호 재설정으로 계정을 복구할 수 있어요. 아이디 확인이 필요하면 설정 → 문의하기로 문의해 주세요.';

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

  // ---- v1.5.0 이메일 · 로그인 식별자 · 관리자

  /** 이메일은 앞뒤 공백을 지우고 소문자로 맞춘다. */
  function normalizeEmail(value) {
    return String(value == null ? '' : value).trim().toLowerCase();
  }

  /** 앱이 Firebase Auth 에서 쓰는 합성 이메일({아이디}@sekai-record.app) 인지 (앞부분이 아이디 형식일 때만) */
  function isLegacyEmail(email) {
    var e = normalizeEmail(email);
    if (e.length <= EMAIL_DOMAIN.length + 1 || e.slice(-(EMAIL_DOMAIN.length + 1)) !== '@' + EMAIL_DOMAIN) return false;
    return USERNAME_PATTERN.test(e.slice(0, e.length - EMAIL_DOMAIN.length - 1));
  }

  /** 이메일 도메인이 앱 합성 도메인(@sekai-record.app)인지 (앞부분 형식과 무관) */
  function hasLegacyDomain(email) {
    var e = normalizeEmail(email);
    return e.length > EMAIL_DOMAIN.length + 1 && e.slice(-(EMAIL_DOMAIN.length + 1)) === '@' + EMAIL_DOMAIN;
  }

  /** 회원가입 때 넣는 실제 복구용 이메일인지 (합성 이메일 · 형식 오류는 불가) */
  function isValidEmail(value) {
    var e = normalizeEmail(value);
    if (!e || e.length > 254) return false;
    if (hasLegacyDomain(e)) return false;
    return REAL_EMAIL_PATTERN.test(e);
  }

  /** 회원가입 이메일 검증. 문제가 있으면 한국어 안내 문구, 없으면 null. */
  function emailError(email) {
    var e = normalizeEmail(email);
    if (e === '') return '이메일을 입력해 주세요.';
    if (hasLegacyDomain(e)) return '복구용 이메일에는 @sekai-record.app 주소를 쓸 수 없어요. 실제로 받을 수 있는 이메일을 입력해 주세요.';
    if (!isValidEmail(e)) return '이메일 형식이 올바르지 않아요. 예: name@example.com';
    return null;
  }

  /** 관리자 계정 이메일인지 (Firestore 규칙의 isAdmin() 과 같은 기준, 소문자 비교) */
  function isAdminEmail(email) {
    return normalizeEmail(email) === ADMIN_EMAIL;
  }

  // ---- v1.1 관리자 표시 이름 — 관리자 계정은 닉네임 없이 '관리자' 로만 보여 준다 (저장된 nickname 은 그대로 둔다)

  /** v1.1 관리자 계정 표시 이름 */
  var ADMIN_DISPLAY_NAME = '관리자';

  /** v1.1 관리자 프로필 여부 — v1.5.4 '관리자' 칭호 배지 판별 조건 그대로 (parseSharedProfile.isAdmin) */
  function isAdminProfile(profile) {
    return !!(profile && profile.isAdmin === true);
  }

  /** v1.1 관리자 글 · 댓글 작성자 여부 — v1.5.4 '관리자' 칭호 배지 판별 조건 그대로 (parsePost/parseComment.authorIsAdmin) */
  function isAdminAuthor(author) {
    return !!(author && author.authorIsAdmin === true);
  }

  /** v1.1 화면 표시용 이름: 관리자는 닉네임 대신 '관리자' 로만 표시한다 (저장된 nickname 필드는 그대로) */
  function adminDisplayName(nickname, isAdmin) {
    return isAdmin ? ADMIN_DISPLAY_NAME : String(nickname == null ? '' : nickname);
  }

  // ---- v1.5.3 관리자 2차 비밀번호(패스키) — 평문은 코드 · 저장소 어디에도 두지 않는다 (솔트 + SHA-256 해시만)

  /** 관리자 2차 비밀번호 검증용 솔트 · 해시 — SHA-256(SALT + ":" + input.trim()) */
  var ADMIN_PASSKEY_SALT = '641ec4d93757581cf68542b814678a01';
  var ADMIN_PASSKEY_HASH = '3c37aa4028922a03770e2d0f2b1fc63d1503bf0bc14773b8dca2edfce9ed4203';
  var ADMIN_PASSKEY_MAX_ATTEMPTS = 5;
  var ADMIN_PASSKEY_ERROR = '2차 비밀번호가 올바르지 않아요.';

  /** 순수 JS SHA-256 → 소문자 16진수 64자. crypto.subtle 을 못 쓰는 환경(Node · 비보안 컨텍스트)에서도 같게 동작한다. */
  function sha256Hex(text) {
    function rotr(x, n) { return ((x >>> n) | (x << (32 - n))) >>> 0; }
    var K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var str = String(text == null ? '' : text);
    var bytes = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c >= 0xD800 && c <= 0xDBFF && i + 1 < str.length) {
        var c2 = str.charCodeAt(i + 1);
        if (c2 >= 0xDC00 && c2 <= 0xDFFF) { c = 0x10000 + ((c - 0xD800) << 10) + (c2 - 0xDC00); i++; }
      }
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) bytes.push(0xC0 | (c >> 6), 0x80 | (c & 0x3F));
      else if (c < 0x10000) bytes.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 0x3F), 0x80 | (c & 0x3F));
      else bytes.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 0x3F), 0x80 | ((c >> 6) & 0x3F), 0x80 | (c & 0x3F));
    }
    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    var hiLen = Math.floor(bitLen / 0x100000000) >>> 0;
    bytes.push((hiLen >>> 24) & 0xFF, (hiLen >>> 16) & 0xFF, (hiLen >>> 8) & 0xFF, hiLen & 0xFF);
    bytes.push((bitLen >>> 24) & 0xFF, (bitLen >>> 16) & 0xFF, (bitLen >>> 8) & 0xFF, bitLen & 0xFF);
    var w = new Array(64);
    for (var off = 0; off < bytes.length; off += 64) {
      for (i = 0; i < 16; i++) {
        w[i] = ((bytes[off + i * 4] << 24) | (bytes[off + i * 4 + 1] << 16) | (bytes[off + i * 4 + 2] << 8) | bytes[off + i * 4 + 3]) >>> 0;
      }
      for (i = 16; i < 64; i++) {
        var s0 = (rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)) >>> 0;
        var s1 = (rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10)) >>> 0;
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var S1 = (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) >>> 0;
        var ch = ((e & f) ^ (~e & g)) >>> 0;
        var t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
        var S0 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) >>> 0;
        var maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
        var t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    var out = '';
    for (i = 0; i < 8; i++) out += ('00000000' + H[i].toString(16)).slice(-8);
    return out;
  }

  /** 관리자 2차 비밀번호 다이제스트 = SHA-256(솔트 + ":" + 입력값.trim()) 소문자 hex */
  function adminPasskeyDigest(input, salt) {
    var s = salt == null ? ADMIN_PASSKEY_SALT : String(salt);
    return sha256Hex(s + ':' + String(input == null ? '' : input).trim());
  }

  /** 입력한 2차 비밀번호가 해시와 같은지. opts.salt / opts.hash 는 단위 테스트용 주입값이다. */
  function verifyAdminPasskey(input, opts) {
    opts = opts || {};
    var text = String(input == null ? '' : input).trim();
    if (!text) return false;
    var expected = String(opts.hash != null ? opts.hash : ADMIN_PASSKEY_HASH).toLowerCase();
    return adminPasskeyDigest(text, opts.salt != null ? opts.salt : ADMIN_PASSKEY_SALT).toLowerCase() === expected;
  }

  /**
   * 로그인 · 계정 찾기 입력을 해석한다.
   * '@'가 있으면 이메일 그대로, 없으면 아이디로 보고 소문자로 정리한다.
   */
  function parseLoginIdentifier(value) {
    var raw = String(value == null ? '' : value).trim();
    if (raw.indexOf('@') >= 0) return { kind: 'email', value: raw.toLowerCase() };
    return { kind: 'username', value: normalizeUsername(raw) };
  }

  /** 로그인 입력 검증. 문제가 있으면 안내 문구, 없으면 null. */
  function loginIdentifierError(value) {
    var raw = String(value == null ? '' : value).trim();
    if (raw === '') return '아이디 또는 이메일을 입력해 주세요.';
    var p = parseLoginIdentifier(raw);
    if (p.kind === 'email') {
      if (hasLegacyDomain(p.value)) {
        var local = p.value.slice(0, p.value.length - EMAIL_DOMAIN.length - 1);
        return isValidUsername(local) ? null : '아이디 또는 이메일을 올바르게 입력해 주세요.';
      }
      if (p.value.length > 254 || !REAL_EMAIL_PATTERN.test(p.value)) return '이메일 형식이 올바르지 않아요. 예: name@example.com';
      return null;
    }
    return usernameError(p.value);
  }

  /** accountIndex/{loginId} 에 저장하는 문서 (v1.5.0 · Firestore 규칙과 같은 필드) */
  function buildAccountIndexDoc(uid, loginId, email, nowIso) {
    return {
      uid: String(uid == null ? '' : uid),
      loginId: normalizeUsername(loginId),
      email: normalizeEmail(email),
      createdAt: nowIso || new Date().toISOString()
    };
  }

  /** accountRecovery/{uid} 에 저장하는 문서 (v1.5.0 · Firestore 규칙과 같은 필드) */
  function buildAccountRecoveryDoc(uid, loginId, email, nowIso) {
    return {
      uid: String(uid == null ? '' : uid),
      loginId: normalizeUsername(loginId),
      email: normalizeEmail(email),
      updatedAt: nowIso || new Date().toISOString()
    };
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
      bio: String(profile.bio == null ? '' : profile.bio).trim().slice(0, 200),
      photoData: sanitizePhotoData(profile.photoData)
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

  // ---------------------------------------------------------------- 프로필 사진 (Firestore 0원 방식 · Base64)

  var PHOTO_DATA_PATTERN = /^data:image\/(?:jpeg|jpg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

  /**
   * 저장할 수 있는 사진 문자열이면 그대로, 아니면 빈 문자열("")을 돌려준다.
   * - 형식: data:image/jpeg;base64,... (Android v1.3 은 JPEG 만 만든다)
   * - 글자 수 상한: MAX_PHOTO_CHARS (60,000자 · 약 45KB) — 넘으면 버린다.
   */
  function sanitizePhotoData(value) {
    if (typeof value !== 'string') return '';
    if (value === '' || value.length > MAX_PHOTO_CHARS) return '';
    return PHOTO_DATA_PATTERN.test(value) ? value : '';
  }

  function hasPhotoData(value) {
    return sanitizePhotoData(value) !== '';
  }

  // ---------------------------------------------------------------- 게시물 사진 (v1.1 · posts/{postId}.imageData · 무료 Firestore base64)

  /**
   * 게시글에 저장할 수 있는 사진 · GIF 문자열이면 그대로, 아니면 빈 문자열("")을 돌려준다.
   * - 사진(JPEG/JPG): data:image/jpeg;base64,... · 글자 수 <= MAX_POST_IMAGE_DATA_LENGTH (280,000자)
   * - 움직이는 GIF: data:image/gif;base64,... · 글자 수 <= MAX_POST_GIF_DATA_LENGTH (600,000자)
   *   (v1.1.3 · 둘 다 규칙 상한 MAX_POST_IMAGE_RULE_CHARS 650,000자 안에 안전하게 들어온다)
   */
  function sanitizePostImageData(value) {
    if (typeof value !== 'string' || value === '') return '';
    if (value.indexOf(POST_GIF_PREFIX) === 0) {
      if (value.length > MAX_POST_GIF_DATA_LENGTH) return '';
      return POST_GIF_PATTERN.test(value) ? value : '';
    }
    if (value.length > MAX_POST_IMAGE_DATA_LENGTH) return '';
    return POST_IMAGE_PATTERN.test(value) ? value : '';
  }

  function hasPostImageData(value) {
    return sanitizePostImageData(value) !== '';
  }

  /** v1.1.3 움직이는 GIF data URL 인지 (정상 GIF 만 true) */
  function isGifPostImageData(value) {
    return sanitizePostImageData(value).indexOf(POST_GIF_PREFIX) === 0;
  }

  /** v1.1.3 첨부 파일이 GIF 인지: MIME 이 image/gif 이거나 파일 이름이 .gif 로 끝난다 */
  function isGifFile(file) {
    if (!file) return false;
    if (/^image\/gif$/i.test(String(file.type == null ? '' : file.type).trim())) return true;
    return /\.gif$/i.test(String(file.name == null ? '' : file.name).trim());
  }

  /** v1.1.3 이미지가 아닌 이유를 안내 문구로 돌려준다 (너무 긴 GIF 는 전용 안내) */
  function postImageErrorMessage(value) {
    if (typeof value === 'string' && value.indexOf(POST_GIF_PREFIX) === 0 && value.length > MAX_POST_GIF_DATA_LENGTH) {
      return POST_GIF_TOO_LARGE_MESSAGE;
    }
    return POST_IMAGE_ERROR_MESSAGE;
  }

  /**
   * 리사이즈할 목표 크기 (긴 변 최대 720px · 비율 유지 · 확대는 하지 않는다).
   * width/height 가 비정상이면 null.
   */
  function postImageTargetSize(width, height) {
    var w = Number(width), h = Number(height);
    if (!isFinite(w) || !isFinite(h) || w <= 0 || h <= 0) return null;
    var maxSide = Math.max(w, h);
    var scale = maxSide > POST_IMAGE_MAX_SIDE ? (POST_IMAGE_MAX_SIDE / maxSide) : 1;
    return {
      width: Math.max(1, Math.round(w * scale)),
      height: Math.max(1, Math.round(h * scale)),
      scaled: scale < 1
    };
  }

  // ---------------------------------------------------------------- 커뮤니티 게시판 (posts · comments · likes)

  /** 일반 글 카테고리 5종(공지 제외) */
  function isValidPostCategory(category) {
    return POST_CATEGORIES.indexOf(String(category == null ? '' : category)) >= 0;
  }

  /** 공지 카테고리인지 */
  function isNoticeCategory(category) {
    return String(category == null ? '' : category) === NOTICE_CATEGORY;
  }

  /** 화면에 표시 · 필터링할 수 있는 카테고리인지 (일반 5종 + 공지) */
  function isKnownPostCategory(category) {
    return isNoticeCategory(category) || isValidPostCategory(category);
  }

  /** 글쓰기 카테고리 선택지: 관리자(isAdmin)일 때만 맨 앞에 공지가 붙는다 */
  function postCategoryChoices(isAdmin) {
    return isAdmin ? [NOTICE_CATEGORY].concat(POST_CATEGORIES) : POST_CATEGORIES.slice();
  }

  /** v1.1.1 본문 최대 글자 수: 공지 1,000자 · 일반 게시물(자랑·질문·잡담·라이브 팟·이벤트런·자작패턴) 500자 */
  function postBodyMaxLength(category) {
    return isNoticeCategory(category) ? NOTICE_BODY_MAX_LENGTH : POST_BODY_MAX_LENGTH;
  }

  /** v1.2.0 자작패턴 난이도(선택) — '32' · '32+' · '31~33' 형태만 허용, 그 밖에는 '' */
  function sanitizeChartLevel(v) {
    var s = String(v == null ? '' : v).trim();
    if (!s || s.length > MAX_CHART_LEVEL_LEN) return '';
    return CHART_LEVEL_PATTERN.test(s) ? s : '';
  }

  /** v1.2.0 자작패턴 채보·영상 링크(선택) — https:// · http:// 만 허용 (javascript: 등 차단), 그 밖에는 '' */
  function sanitizeChartUrl(v) {
    var s = String(v == null ? '' : v).trim();
    if (!s || s.length > MAX_CHART_URL_LEN) return '';
    if (!CHART_URL_PATTERN.test(s)) return '';
    // 위험 스킴 · 공백 · 제어문자가 섞이면 버린다
    if (/[\u0000-\u001f\u007f<>"'`]/.test(s)) return '';
    return s;
  }

  /** 자작패턴 글인지 */
  function isPatternCategory(category) {
    return String(category == null ? '' : category) === PATTERN_CATEGORY;
  }

  function isAdminOption(opts) {
    if (opts === true) return true;
    return !!(opts && opts.isAdmin === true);
  }

  function validatePostInput(fields, opts) {
    fields = fields || {};
    var rawCategory = String(fields.category == null ? '' : fields.category);
    if (isNoticeCategory(rawCategory)) {
      if (!isAdminOption(opts)) return '공지 카테고리는 관리자만 쓸 수 있어요.';
    } else if (!isValidPostCategory(rawCategory)) {
      return '카테고리를 선택해 주세요.';
    }
    var title = String(fields.title == null ? '' : fields.title).trim();
    if (!title) return '제목을 입력해 주세요.';
    if (title.length > MAX_POST_TITLE) return '제목은 ' + MAX_POST_TITLE + '자 이하로 입력해 주세요.';
    var body = String(fields.body == null ? '' : fields.body).trim();
    if (!body) return '내용을 입력해 주세요.';
    var maxBody = postBodyMaxLength(rawCategory);
    if (body.length > maxBody) return '내용은 ' + maxBody + '자 이하로 입력해 주세요.';
    var img = fields.imageData;
    if (img != null && img !== '' && !hasPostImageData(img)) return postImageErrorMessage(img);
    // v1.2.0 자작패턴 선택 필드: 난이도 · 채보/영상 링크(https/http 만)
    if (rawCategory === PATTERN_CATEGORY) {
      var lvRaw = String(fields.chartLevel == null ? '' : fields.chartLevel).trim();
      if (lvRaw !== '' && !sanitizeChartLevel(lvRaw)) return CHART_LEVEL_ERROR;
      var urlRaw = String(fields.chartUrl == null ? '' : fields.chartUrl).trim();
      if (urlRaw !== '' && !sanitizeChartUrl(urlRaw)) return CHART_URL_ERROR;
    }
    return null;
  }

  /** 게시글에 첨부할 채보 기록(선택 · 1곡)을 안전하게 다듬는다. 잘못된 값이면 null. */
  function buildAttachedRecord(rec) {
    if (!rec || typeof rec !== 'object' || Array.isArray(rec)) return null;
    var title = String(rec.songTitle == null ? '' : rec.songTitle).trim().slice(0, 80);
    if (!title) return null;
    var diff = difficultyFromName(rec.difficulty);
    if (!diff) return null;
    var accuracy = null;
    if (rec.accuracy != null) {
      var a = Number(rec.accuracy);
      if (isFinite(a)) accuracy = Math.max(0, Math.min(100, Math.round(a * 100) / 100));
    }
    var score = null;
    if (rec.score != null) {
      var s = Number(rec.score);
      if (isFinite(s)) score = Math.max(0, Math.trunc(s));
    }
    return {
      songTitle: title,
      difficulty: diff,
      level: clamp(Math.trunc(Number(rec.level) || 0), 0, MAX_LEVEL),
      status: statusFromName(rec.status),
      score: score,
      accuracy: accuracy
    };
  }

  /** 이벤트런 모집 정보를 다듬는다. isOpen 기본값은 true(모집중). */
  function buildEventRun(ev) {
    ev = ev || {};
    return {
      isOpen: ev.isOpen === false ? false : true,
      targetTime: String(ev.targetTime == null ? '' : ev.targetTime).trim().slice(0, MAX_EVENT_TARGET),
      slots: String(ev.slots == null ? '' : ev.slots).trim().slice(0, MAX_EVENT_SLOTS),
      contact: String(ev.contact == null ? '' : ev.contact).trim().slice(0, MAX_EVENT_CONTACT)
    };
  }

  /** 모집중 ↔ 마감 토글용: 기존 eventRun 값은 유지하고 isOpen 만 바꾼다. */
  function withEventRunOpen(eventRun, isOpen) {
    var ev = buildEventRun(eventRun);
    ev.isOpen = !!isOpen;
    return ev;
  }

  /**
   * Firestore posts/{postId} 문서를 만든다. (규칙: authorUid == request.auth.uid,
   * title 1~60자, body 1~1000자, category 5종 또는 관리자만 공지)
   * opts.isAdmin === true 일 때만 '공지' 카테고리를 허용한다 (v1.5.3).
   */
  function buildPostDoc(fields, author, nowIso, opts) {
    fields = fields || {};
    author = author || {};
    var admin = isAdminOption(opts) || author.isAdmin === true;
    var error = validatePostInput(fields, { isAdmin: admin });
    if (error) return { ok: false, doc: null, error: error };
    var uid = String(author.uid == null ? '' : author.uid).slice(0, 128);
    if (!uid) return { ok: false, doc: null, error: '로그인이 필요해요.' };
    var now = nowIso || new Date().toISOString();
    var doc = {
      authorUid: uid,
      // v1.5.4: 작성자 표시에는 로그인 아이디(@username)를 저장하지 않는다 (키는 호환을 위해 빈 문자열로 유지)
      authorUsername: '',
      // v1.5.4: 관리자 칭호 배지 표시용 boolean (관리자만 true)
      authorIsAdmin: admin === true,
      authorNickname: String(author.nickname == null ? '' : author.nickname).trim().slice(0, MAX_AUTHOR_NICKNAME) || '이름 없는 유저',
      authorUnit: unitFromName(author.unit),
      authorPhoto: sanitizePhotoData(author.photoData),
      category: fields.category,
      title: String(fields.title).trim().slice(0, MAX_POST_TITLE),
      body: String(fields.body).trim().slice(0, postBodyMaxLength(fields.category)),
      likeCount: 0,
      commentCount: 0,
      // v1.1.2: 게시글 고정(관리자만) · 고정된 댓글 1개 (기본 꺼짐)
      isPinned: false,
      pinnedAt: '',
      pinnedCommentId: '',
      createdAt: now,
      updatedAt: now
    };
    var attached = buildAttachedRecord(fields.attachedRecord);
    if (attached) doc.attachedRecord = attached;
    // v1.1: 사진 1장 (선택 · 미첨부면 필드를 넣지 않는다 — 기존 글·규칙 100% 호환)
    var imageData = sanitizePostImageData(fields.imageData);
    if (imageData) doc.imageData = imageData;
    if (fields.category === '이벤트런') doc.eventRun = buildEventRun(fields.eventRun);
    // v1.2.0 자작패턴 선택 필드 (값이 있을 때만 저장 — 기존 글 · 규칙 호환)
    if (isPatternCategory(fields.category)) {
      var chartLevel = sanitizeChartLevel(fields.chartLevel);
      var chartUrl = sanitizeChartUrl(fields.chartUrl);
      if (chartLevel) doc.chartLevel = chartLevel;
      if (chartUrl) doc.chartUrl = chartUrl;
    }
    return { ok: true, doc: doc, error: null };
  }

  function validateCommentInput(body) {
    var text = String(body == null ? '' : body).trim();
    if (!text) return '댓글을 입력해 주세요.';
    if (text.length > MAX_POST_COMMENT) return '댓글은 ' + MAX_POST_COMMENT + '자 이하로 입력해 주세요.';
    return null;
  }

  /** Firestore posts/{postId}/comments/{commentId} 문서를 만든다. */
  function buildCommentDoc(body, author, nowIso) {
    author = author || {};
    var error = validateCommentInput(body);
    if (error) return { ok: false, doc: null, error: error };
    var uid = String(author.uid == null ? '' : author.uid).slice(0, 128);
    if (!uid) return { ok: false, doc: null, error: '로그인이 필요해요.' };
    return {
      ok: true,
      doc: {
        authorUid: uid,
        // v1.5.4: 댓글 작성자 표시에도 로그인 아이디(@username)를 저장하지 않는다
        authorUsername: '',
        authorIsAdmin: author.isAdmin === true,
        authorNickname: String(author.nickname == null ? '' : author.nickname).trim().slice(0, MAX_AUTHOR_NICKNAME) || '이름 없는 유저',
        authorUnit: unitFromName(author.unit),
        authorPhoto: sanitizePhotoData(author.photoData),
        body: String(body).trim().slice(0, MAX_POST_COMMENT),
        createdAt: nowIso || new Date().toISOString()
      },
      error: null
    };
  }

  /** 화면에 그릴 수 있도록 게시글 문서를 안전하게 다듬는다. 잘못된 문서면 null. */
  function parsePost(o, id) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
    // v1.5.4: 예전 '친구모집' 글은 '라이브 팟'으로 보여 주고, 알 수 없는 값만 '잡담'으로
    var category = normalizePostCategory(optString(o, 'category'));
    if (!isKnownPostCategory(category)) category = '잡담';
    var attached = null;
    if (o.attachedRecord && typeof o.attachedRecord === 'object' && !Array.isArray(o.attachedRecord)) {
      attached = buildAttachedRecord(o.attachedRecord);
    }
    var eventRun = null;
    if (o.eventRun && typeof o.eventRun === 'object' && !Array.isArray(o.eventRun)) {
      eventRun = buildEventRun(o.eventRun);
    }
    var docId = String(id == null ? '' : id).slice(0, 128) || optString(o, 'id').slice(0, 128);
    var createdAt = parseSharedTime(o.createdAt);
    // v1.5.4: 관리자 칭호 배지 — 새 authorIsAdmin 불리언 · 공지 글 · 옛 문서의 authorUsername(pjs_0616)
    var authorIsAdmin = optBoolean(o, 'authorIsAdmin', false) === true
      || category === NOTICE_CATEGORY
      || normalizeUsername(optString(o, 'authorUsername')) === ADMIN_USERNAME;
    return {
      id: docId,
      authorUid: optString(o, 'authorUid').slice(0, 128),
      // v1.5.4: 예전 글에 저장된 authorUsername(@아이디)은 읽을 때 무시한다
      authorUsername: '',
      authorIsAdmin: authorIsAdmin,
      authorNickname: optString(o, 'authorNickname').trim().slice(0, MAX_AUTHOR_NICKNAME) || '이름 없는 유저',
      authorUnit: unitFromName(optString(o, 'authorUnit')),
      authorPhoto: sanitizePhotoData(o.authorPhoto),
      category: category,
      title: optString(o, 'title').trim().slice(0, MAX_POST_TITLE) || '(제목 없음)',
      body: optString(o, 'body').slice(0, MAX_POST_BODY),
      // v1.2.0 자작패턴 선택 필드 (없는 옛 글은 빈 문자열)
      chartLevel: sanitizeChartLevel(o.chartLevel) || '',
      chartUrl: sanitizeChartUrl(o.chartUrl) || '',
      // v1.1: 게시글 사진 1장 (없거나 잘못된 값이면 빈 문자열)
      imageData: sanitizePostImageData(o.imageData),
      attachedRecord: attached,
      eventRun: eventRun,
      likeCount: Math.max(0, optInt(o, 'likeCount', 0)),
      commentCount: Math.max(0, optInt(o, 'commentCount', 0)),
      // v1.1.2: 게시글 고정(관리자만) · 고정된 댓글 1개 (옛 문서에는 없으므로 기본 false · '')
      isPinned: optBoolean(o, 'isPinned', false) === true,
      pinnedAt: typeof o.pinnedAt === 'string' ? o.pinnedAt.slice(0, 64) : '',
      pinnedCommentId: typeof o.pinnedCommentId === 'string' ? o.pinnedCommentId.slice(0, 128) : '',
      createdAt: createdAt,
      // v1.1.3: 게시글 수정 시각 (없거나 잘못된 값이면 0 — "수정됨" 배지를 숨긴다)
      editedAt: parseSharedTime(o.editedAt) || 0,
      updatedAt: parseSharedTime(o.updatedAt) || createdAt
    };
  }

  /** 댓글 문서를 화면용으로 다듬는다. 본문이 비었으면 null. */
  function parseComment(o, id) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
    var body = optString(o, 'body').trim().slice(0, MAX_POST_COMMENT);
    if (!body) return null;
    var docId = String(id == null ? '' : id).slice(0, 128) || optString(o, 'id').slice(0, 128);
    return {
      id: docId,
      authorUid: optString(o, 'authorUid').slice(0, 128),
      // v1.5.4: 예전 댓글에 저장된 authorUsername(@아이디)은 읽을 때 무시한다
      authorUsername: '',
      authorIsAdmin: optBoolean(o, 'authorIsAdmin', false) === true || normalizeUsername(optString(o, 'authorUsername')) === ADMIN_USERNAME,
      authorNickname: optString(o, 'authorNickname').trim().slice(0, MAX_AUTHOR_NICKNAME) || '이름 없는 유저',
      authorUnit: unitFromName(optString(o, 'authorUnit')),
      authorPhoto: sanitizePhotoData(o.authorPhoto),
      body: body,
      createdAt: parseSharedTime(o.createdAt)
    };
  }

  /** v1.5.3 최신 공지글 1건: category === '공지' 중 createdAt 최신 (없으면 null) */
  function latestNotice(posts) {
    var list = Array.isArray(posts) ? posts : [];
    var best = null;
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (!p || p.category !== NOTICE_CATEGORY) continue;
      if (!best) { best = p; continue; }
      var a = p.createdAt || 0;
      var b = best.createdAt || 0;
      if (a > b || (a === b && String(p.id || '') > String(best.id || ''))) best = p;
    }
    return best;
  }

  /** v1.1.1 게시판 탭 목록: 일반 글만(공지 제외) + 카테고리 필터 · 최신순 정렬. 공지 카테고리를 넘기면 일반 글이 아니라 빈 목록. */
  function filterBoardPosts(posts, opts) {
    opts = opts || {};
    var category = String(opts.category == null ? '' : opts.category);
    if (category === NOTICE_CATEGORY) return [];
    var list = filterPosts(posts, { category: category, query: opts.query });
    var out = [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].category !== NOTICE_CATEGORY) out.push(list[i]);
    }
    return out;
  }

  /** v1.1.1 공지 탭 목록: category === '공지' 글만 최신순 정렬 */
  function filterNoticePosts(posts, opts) {
    opts = opts || {};
    return filterPosts(posts, { category: NOTICE_CATEGORY, query: opts.query });
  }

  /** 카테고리 필터 + 최신순 정렬 (색인 없이 클라이언트에서 처리) */
  function filterPosts(posts, opts) {
    opts = opts || {};
    var category = opts.category && isKnownPostCategory(opts.category) ? opts.category : null;
    var query = String(opts.query == null ? '' : opts.query).trim().toLowerCase();
    var out = [];
    var list = Array.isArray(posts) ? posts : [];
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (!p) continue;
      if (category && p.category !== category) continue;
      if (query) {
        var hay = (String(p.title || '') + ' ' + String(p.body || '') + ' ' + String(p.authorNickname || '') + ' ' + adminDisplayName(p.authorNickname, isAdminAuthor(p))).toLowerCase();
        if (hay.indexOf(query) === -1) continue;
      }
      out.push(p);
    }
    return sortPostsWithPinned(out);
  }

  // ------------------------------------------------ v1.1.2 게시글 · 댓글 고정 (isPinned · pinnedAt · pinnedCommentId)

  /** 게시글 고정은 관리자(isAdmin)만 할 수 있다. */
  function canPinPost(opts) {
    return isAdminOption(opts);
  }

  /** 댓글 고정은 관리자(isAdmin) 또는 그 글의 작성자(post.authorUid == myUid)만 할 수 있다. */
  function canPinComment(post, myUid, isAdmin) {
    if (isAdmin === true) return true;
    var uid = String(myUid == null ? '' : myUid);
    if (!uid || !post) return false;
    return String(post.authorUid == null ? '' : post.authorUid) === uid;
  }

  /** v1.1.2 게시글 고정/해제 패치 — 관리자가 아니면 ok:false. (isPinned · pinnedAt ISO, 해제 시 '') */
  function buildPostPinPatch(pinned, nowIso, opts) {
    if (!canPinPost(opts)) return { ok: false, patch: null, error: POST_PIN_ADMIN_ONLY_MESSAGE };
    if (pinned) {
      return { ok: true, patch: { isPinned: true, pinnedAt: nowIso || new Date().toISOString() }, error: null };
    }
    return { ok: true, patch: { isPinned: false, pinnedAt: '' }, error: null };
  }

  // ------------------------------------------------ v1.1.3 게시글 수정 (editedAt · 글쓴이 본인 또는 관리자)

  /** v1.1.3 게시글 수정 권한: 관리자(isAdmin) 또는 그 글의 글쓴이 본인(post.authorUid == myUid) */
  function canEditPost(post, myUid, isAdmin) {
    if (!post || typeof post !== 'object') return false;
    if (isAdmin === true) return true;
    var uid = String(myUid == null ? '' : myUid);
    if (!uid) return false;
    return String(post.authorUid == null ? '' : post.authorUid) === uid;
  }

  /**
   * v1.1.3 게시글 수정 패치 — 허용된 필드(title · body · category · attachedRecord · eventRun · imageData · editedAt · updatedAt)만 담는다.
   * authorUid · likeCount · commentCount · isPinned · pinnedAt · pinnedCommentId · createdAt 등은 절대 포함하지 않는다.
   * 일반 유저(isAdmin 아님)가 남의 글을 고치거나 '공지' 로 바꾸려 하면 ok:false.
   */
  function buildPostEditPatch(fields, opts) {
    opts = opts || {};
    var post = opts.post || null;
    var admin = isAdminOption(opts);
    if (!canEditPost(post, opts.myUid, admin)) {
      return { ok: false, patch: null, error: POST_EDIT_FORBIDDEN_MESSAGE };
    }
    fields = fields || {};
    var error = validatePostInput(fields, { isAdmin: admin });
    if (error) return { ok: false, patch: null, error: error };
    var now = opts.nowIso || new Date().toISOString();
    var category = String(fields.category);
    var attached = buildAttachedRecord(fields.attachedRecord);
    var patch = {
      category: category,
      title: String(fields.title).trim().slice(0, MAX_POST_TITLE),
      body: String(fields.body).trim().slice(0, postBodyMaxLength(category)),
      attachedRecord: attached || null,
      eventRun: category === '이벤트런' ? buildEventRun(fields.eventRun) : null,
      chartLevel: isPatternCategory(category) ? (sanitizeChartLevel(fields.chartLevel) || '') : '',
      chartUrl: isPatternCategory(category) ? (sanitizeChartUrl(fields.chartUrl) || '') : '',
      imageData: sanitizePostImageData(fields.imageData) || '',
      editedAt: now,
      updatedAt: now
    };
    return { ok: true, patch: patch, error: null };
  }

  /**
   * v1.1.3 수정 패치를 화면용 게시글(parsePost 결과)에 반영한 새 객체를 돌려준다.
   * authorUid · 작성자 표시 · likeCount · commentCount · isPinned · pinnedAt · pinnedCommentId · createdAt 는 그대로 보존한다.
   */
  function applyPostEditPatch(post, patch) {
    if (!post || typeof post !== 'object') return null;
    patch = patch || {};
    var out = Object.assign({}, post);
    if (typeof patch.category === 'string' && isKnownPostCategory(patch.category)) out.category = normalizePostCategory(patch.category);
    if (typeof patch.title === 'string') out.title = patch.title.trim().slice(0, MAX_POST_TITLE) || '(제목 없음)';
    if (typeof patch.body === 'string') out.body = patch.body.slice(0, MAX_POST_BODY);
    if ('attachedRecord' in patch) out.attachedRecord = patch.attachedRecord ? buildAttachedRecord(patch.attachedRecord) : null;
    if ('eventRun' in patch) out.eventRun = (out.category === '이벤트런' && patch.eventRun) ? buildEventRun(patch.eventRun) : null;
    if ('chartLevel' in patch) out.chartLevel = sanitizeChartLevel(patch.chartLevel) || '';
    if ('chartUrl' in patch) out.chartUrl = sanitizeChartUrl(patch.chartUrl) || '';
    if ('imageData' in patch) out.imageData = sanitizePostImageData(patch.imageData || '');
    var edited = parseSharedTime(patch.editedAt);
    if (edited) out.editedAt = edited;
    var upd = parseSharedTime(patch.updatedAt);
    if (upd) out.updatedAt = upd;
    return out;
  }

  /**
   * v1.1.2 댓글 고정/해제 패치 — 글 작성자 본인 또는 관리자만 가능. (pinnedCommentId)
   * commentId 가 빈 값이면 고정 해제. 새 댓글을 고정하면 이전 고정은 자동 교체된다(문자열 1개).
   */
  function buildCommentPinPatch(commentId, opts) {
    opts = opts || {};
    var id = String(commentId == null ? '' : commentId).trim().slice(0, 128);
    if (id && !canPinComment(opts.post, opts.myUid, opts.isAdmin === true)) {
      return { ok: false, patch: null, error: COMMENT_PIN_FORBIDDEN_MESSAGE };
    }
    return { ok: true, patch: { pinnedCommentId: id }, error: null };
  }

  /** 게시글 정렬 비교: 고정 글이 항상 먼저(여러 개면 pinnedAt 최신순), 나머지는 최신순(createdAt). */
  function comparePostsPinnedFirst(a, b) {
    var ap = !!(a && a.isPinned === true);
    var bp = !!(b && b.isPinned === true);
    if (ap !== bp) return ap ? -1 : 1;
    if (ap && bp) {
      var pd = (parseSharedTime(b.pinnedAt) || 0) - (parseSharedTime(a.pinnedAt) || 0);
      if (pd !== 0) return pd;
    }
    var diff = ((b && b.createdAt) || 0) - ((a && a.createdAt) || 0);
    if (diff !== 0) return diff;
    return String((b && b.id) || '') < String((a && a.id) || '') ? -1 : (String((b && b.id) || '') > String((a && a.id) || '') ? 1 : 0);
  }

  /** v1.1.2 게시글 목록 정렬: isPinned === true 인 글을 항상 맨 위로 올린다. */
  function sortPostsWithPinned(posts) {
    var list = Array.isArray(posts) ? posts.slice() : [];
    list.sort(comparePostsPinnedFirst);
    return list;
  }

  /** v1.1.2 댓글 목록 정렬: id == pinnedCommentId 인 댓글 1개를 항상 맨 위로 (나머지는 기존 순서 유지). */
  function sortCommentsWithPinned(comments, pinnedCommentId) {
    var list = Array.isArray(comments) ? comments.slice() : [];
    var pinId = String(pinnedCommentId == null ? '' : pinnedCommentId);
    if (!pinId) return list;
    var pinned = null;
    var rest = [];
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!pinned && c && c.id === pinId) pinned = c;
      else rest.push(c);
    }
    return pinned ? [pinned].concat(rest) : list;
  }

  /** 게시글에 첨부할 수 있는 내 채보 기록 목록(최근 수정순 · 최대 maxCount개). */
  function attachableRecords(data, maxCount) {
    var cap = maxCount == null ? ATTACHABLE_RECORD_LIMIT : Math.max(0, Math.trunc(maxCount));
    var songs = (data && data.songs) || [];
    var rows = [];
    for (var i = 0; i < songs.length; i++) {
      var song = songs[i];
      if (!song || !song.records) continue;
      for (var d = 0; d < DIFFICULTY_NAMES.length; d++) {
        var diff = DIFFICULTY_NAMES[d];
        var rec = song.records[diff];
        if (!rec || !recHasPlayerData(rec)) continue;
        var acc = accuracyPercent(rec);
        rows.push({
          songTitle: String(song.title || '').slice(0, 80),
          difficulty: diff,
          level: rec.level > 0 ? rec.level : 0,
          status: statusFromName(rec.status),
          score: rec.score == null ? null : Math.max(0, Math.trunc(rec.score)),
          accuracy: acc == null ? null : Math.round(acc * 100) / 100,
          updatedAt: rec.updatedAt || 0
        });
      }
    }
    rows.sort(function (a, b) { return b.updatedAt - a.updatedAt; });
    var out = [];
    for (var k = 0; k < rows.length && out.length < cap; k++) {
      var row = Object.assign({}, rows[k]);
      delete row.updatedAt;
      out.push(row);
    }
    return out;
  }

  /** 'MASTER Lv.31 · AP · 99.85%' 처럼 첨부 채보를 한 줄로 요약한다. */
  function attachedRecordLabel(rec) {
    if (!rec) return '';
    var d = DIFFICULTY_BY_NAME[rec.difficulty];
    var head = d ? d.label : '';
    if (rec.level > 0) head += (head ? ' ' : '') + 'Lv.' + rec.level;
    var parts = [];
    if (head) parts.push(head);
    if (rec.status && rec.status !== 'NONE') parts.push(statusLabel(rec.status));
    if (rec.accuracy != null && isFinite(Number(rec.accuracy))) parts.push(formatAccuracy(Number(rec.accuracy)));
    return parts.join(' · ');
  }

  // ---------------------------------------------------------------- 앱 내 문의 (v1.5.1 · inquiries/{inquiryId})

  /** 문의 제목 검증 (필수 · 1~60자). 문제가 있으면 안내 문구, 없으면 null. */
  function inquiryTitleError(title) {
    var t = String(title == null ? '' : title).trim();
    if (!t) return '제목을 입력해 주세요.';
    if (t.length > INQUIRY_TITLE_MAX) return '제목은 ' + INQUIRY_TITLE_MAX + '자 이하로 입력해 주세요.';
    return null;
  }

  /** 문의 내용 검증 (필수 · 1~1000자). 문제가 있으면 안내 문구, 없으면 null. */
  function inquiryBodyError(body) {
    var b = String(body == null ? '' : body).trim();
    if (!b) return '내용을 입력해 주세요.';
    if (b.length > INQUIRY_BODY_MAX) return '내용은 ' + INQUIRY_BODY_MAX + '자 이하로 입력해 주세요.';
    return null;
  }

  /** 문의 입력 검증 (제목 → 내용 순). 문제가 있으면 안내 문구, 없으면 null. */
  function validateInquiryInput(fields) {
    fields = fields || {};
    return inquiryTitleError(fields.title) || inquiryBodyError(fields.body);
  }

  /**
   * 문의 작성자 표시 이름 (v1.5.4): 프로필 닉네임 → 회원 → 비회원.
   * 로그인 아이디(@username)는 절대 표시 이름으로 쓰지 않는다.
   */
  function inquiryAuthorName(nickname, username, uid) {
    var nick = String(nickname == null ? '' : nickname).trim();
    if (nick) return nick.slice(0, MAX_AUTHOR_NICKNAME);
    var signedIn = !!normalizeUsername(username || '') || (!!uid && String(uid).trim() !== '' && String(uid).trim() !== 'guest');
    return signedIn ? '회원' : '비회원';
  }

  /**
   * 문의 회신처 기본값 (v1.5.4): 실제 이메일 계정일 때만 이메일을 채운다.
   * 구계정의 합성 이메일(@sekai-record.app)에서 @아이디를 자동으로 채우지 않는다 (빈 값).
   */
  function inquiryDefaultContact(user) {
    if (!user) return '';
    var email = normalizeEmail(user.email || '');
    if (email && !isLegacyEmail(email)) return email;
    return '';
  }

  /**
   * Firestore inquiries/{inquiryId} 문서를 만든다. (규칙: title 1~60자 · body 1~1000자 · status == 'open')
   * 비회원도 보낼 수 있고(authorUid = 'guest'), authorUid · contact · platform · appVersion · createdAt 을 함께 남긴다.
   */
  function buildInquiryDoc(fields, author, nowIso) {
    fields = fields || {};
    author = author || {};
    var error = validateInquiryInput(fields);
    if (error) return { ok: false, doc: null, error: error };
    var uid = String(author.uid == null ? '' : author.uid).trim().slice(0, 128) || 'guest';
    var doc = {
      title: String(fields.title).trim().slice(0, INQUIRY_TITLE_MAX),
      body: String(fields.body).trim().slice(0, INQUIRY_BODY_MAX),
      status: INQUIRY_STATUS_OPEN,
      authorUid: uid,
      authorName: inquiryAuthorName(author.nickname, author.username, uid),
      contact: String(fields.contact == null ? '' : fields.contact).trim().slice(0, INQUIRY_CONTACT_MAX),
      platform: INQUIRY_PLATFORM_WEB,
      appVersion: APP_VERSION,
      createdAt: nowIso || new Date().toISOString()
    };
    return { ok: true, doc: doc, error: null };
  }

  /** 관리자 메모 검증 (선택 · 최대 500자). 문제가 있으면 안내 문구, 없으면 null. */
  function inquiryNoteError(note) {
    var n = String(note == null ? '' : note).trim();
    if (n.length > INQUIRY_NOTE_MAX) return '관리자 메모는 ' + INQUIRY_NOTE_MAX + '자 이하로 입력해 주세요.';
    return null;
  }

  /** '1.5.4' 같은 앱 버전 비교: a 가 b 이상이면 true (숫자가 없으면 false). */
  function appVersionAtLeast(a, b) {
    function parts(v) {
      var m = String(v == null ? '' : v).trim().match(/^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?/);
      return m ? [parseInt(m[1], 10), parseInt(m[2] || '0', 10), parseInt(m[3] || '0', 10)] : null;
    }
    var pa = parts(a), pb = parts(b);
    if (!pa || !pb) return false;
    for (var i = 0; i < 3; i++) {
      if (pa[i] !== pb[i]) return pa[i] > pb[i];
    }
    return true;
  }

  /** 문의 문서를 화면용으로 다듬는다. 잘못된 문서면 null. */
  function parseInquiry(o, id) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
    var docId = String(id == null ? '' : id).slice(0, 128) || optString(o, 'id').slice(0, 128);
    var status = optString(o, 'status').trim().toLowerCase() === INQUIRY_STATUS_DONE ? INQUIRY_STATUS_DONE : INQUIRY_STATUS_OPEN;
    var createdAt = parseSharedTime(o.createdAt);
    var appVersion = optString(o, 'appVersion').trim().slice(0, 20);
    // v1.5.4: 예전 문의 문서의 작성자 표시 이름에 남은 '@아이디'는 '회원'으로 가린다
    var rawAuthorName = optString(o, 'authorName').trim();
    var authorName = rawAuthorName.charAt(0) === '@' ? '회원' : (rawAuthorName.slice(0, MAX_AUTHOR_NICKNAME + 32) || '비회원');
    // v1.5.4 이전 버전이 합성 이메일 계정에 자동으로 채워 넣던 '@아이디' 회신처는 숨긴다.
    // (v1.5.4 부터는 사용자가 직접 적은 값만 저장하므로 그대로 보여 준다 — v1.1 리네임 이후 1.1 계열도 유지)
    var contact = optString(o, 'contact').trim().slice(0, INQUIRY_CONTACT_MAX);
    if (contact.charAt(0) === '@' && !inquiryContactVisible(appVersion)) contact = '';
    return {
      id: docId,
      title: optString(o, 'title').trim().slice(0, INQUIRY_TITLE_MAX) || '(제목 없음)',
      body: optString(o, 'body').slice(0, INQUIRY_BODY_MAX),
      status: status,
      authorUid: optString(o, 'authorUid').slice(0, 128),
      authorName: authorName,
      contact: contact,
      platform: optString(o, 'platform').trim().toLowerCase() || INQUIRY_PLATFORM_WEB,
      appVersion: appVersion,
      adminNote: optString(o, 'adminNote').trim().slice(0, INQUIRY_NOTE_MAX),
      createdAt: createdAt,
      updatedAt: parseSharedTime(o.updatedAt) || createdAt
    };
  }

  /** 상태 배지 글자: 미처리(open) / 완료(done) */
  function inquiryStatusLabel(status) {
    return status === INQUIRY_STATUS_DONE ? '완료' : '미처리';
  }

  /** 플랫폼 표시: 웹(web) / 앱(android · app) */
  function inquiryPlatformLabel(platform) {
    var p = String(platform == null ? '' : platform).trim().toLowerCase();
    return (p === 'android' || p === 'app') ? '앱' : '웹';
  }

  /** 필터(all · open · done) + 최신순 정렬 (색인 없이 클라이언트에서 처리) */
  function filterInquiries(list, opts) {
    var filter = typeof opts === 'string' ? opts : ((opts && opts.filter) || 'all');
    var arr = Array.isArray(list) ? list : [];
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var it = arr[i];
      if (!it) continue;
      if (filter === 'open' && it.status === INQUIRY_STATUS_DONE) continue;
      if (filter === 'done' && it.status !== INQUIRY_STATUS_DONE) continue;
      out.push(it);
    }
    out.sort(function (a, b) {
      var diff = (b.createdAt || 0) - (a.createdAt || 0);
      if (diff !== 0) return diff;
      return String(b.id || '') < String(a.id || '') ? -1 : (String(b.id || '') > String(a.id || '') ? 1 : 0);
    });
    return out;
  }

  /** 필터 칩 카운트 { all, open, done } */
  function inquiryCounts(list) {
    var arr = Array.isArray(list) ? list : [];
    var open = 0, done = 0;
    for (var i = 0; i < arr.length; i++) {
      if (!arr[i]) continue;
      if (arr[i].status === INQUIRY_STATUS_DONE) done++; else open++;
    }
    return { all: open + done, open: open, done: done };
  }

  /**
   * v1.1 버전 리네임: 전체 버전이 '1.1' 계열로 바뀌어 숫자 비교만으로는
   * 새 버전(v1.1)이 구버전(1.5.3 이하)으로 오판된다.
   * → '1.1' · '1.1.x' 표기는 v1.5.4 이후 릴리스로 취급하고,
   *   예전 표기(v1.2 ~ v1.5.5)는 숫자 비교로 1.5.4 이상일 때만 유지한다.
   * 결과적으로 직접 적은 '@' 회신처는 기존 1.5.3 이하(구버전) 문서에서만 숨긴다.
   */
  function isRenamedAppVersion(version) {
    return /^v?1\.1(?:\.\d+)*$/.test(String(version == null ? '' : version).trim());
  }

  function inquiryContactVisible(appVersion) {
    return isRenamedAppVersion(appVersion) || appVersionAtLeast(appVersion, '1.5.4');
  }

  // ---------------------------------------------------------------- 게시물 · 프로필 신고 (v1.1 · reports/{reportId})

  var REPORT_TARGET_POST = 'post';
  var REPORT_TARGET_PROFILE = 'profile';
  var REPORT_CATEGORY_PROFILE = '프로필';
  /** 프로필 신고 사유 7종 (Android v1.1 과 같은 라벨 · 순서) */
  var PROFILE_REPORT_REASONS = [
    { id: 'nickname', label: '부적절한 닉네임', desc: '욕설·혐오 표현이나 불쾌한 닉네임' },
    { id: 'photo', label: '부적절한 프로필 사진', desc: '불건전하거나 타인의 사진' },
    { id: 'abuse', label: '욕설·비하·혐오', desc: '욕설, 모욕, 차별, 분란 조장' },
    { id: 'sexual', label: '음란·선정적 콘텐츠', desc: '성적 수치심, 불건전 문구/이미지' },
    { id: 'impersonate', label: '사칭·도용', desc: '운영진/유저 사칭, 타인 사진 도용' },
    { id: 'spam', label: '스팸·광고', desc: '홍보, 상업성 닉네임·소개글' },
    { id: 'other', label: '기타', desc: '직접 사유 작성' }
  ];

  /** 신고 대상(targetType)에 맞는 사유 목록 */
  function reportReasonsFor(targetType) {
    return String(targetType == null ? '' : targetType) === REPORT_TARGET_PROFILE ? PROFILE_REPORT_REASONS : REPORT_REASONS;
  }

  function normalizeReportTargetType(value) {
    return String(value == null ? '' : value).trim() === REPORT_TARGET_PROFILE ? REPORT_TARGET_PROFILE : REPORT_TARGET_POST;
  }

  /** '@'로 시작하는 공개 아이디는 신고 문서에 남기지 않는다 (공개 @아이디 노출 금지) */
  function reportSafeName(value, fallback, maxLen) {
    var name = String(value == null ? '' : value).trim();
    if (name.charAt(0) === '@') return fallback;
    name = name.slice(0, maxLen);
    return name || fallback;
  }

  function reportExcerpt(value, maxLen) {
    var text = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
    if (text.length <= maxLen) return text;
    return text.slice(0, maxLen - 1) + '…';
  }

  /** 게시글 하나에서 신고 문서에 넣을 대상 정보(postId · 제목 · 카테고리 · 작성자 · 미리보기)를 뽑는다. */
  function reportTargetFromPost(post) {
    post = post || {};
    var cat = normalizePostCategory(String(post.category == null ? '' : post.category)).trim();
    return {
      postId: String(post.id == null ? '' : post.id).trim().slice(0, REPORT_POST_ID_MAX),
      postTitle: String(post.title == null ? '' : post.title).trim().slice(0, REPORT_POST_TITLE_MAX) || '(제목 없음)',
      postCategory: (cat || '잡담').slice(0, REPORT_POST_CATEGORY_MAX),
      postAuthorUid: String(post.authorUid == null ? '' : post.authorUid).trim().slice(0, REPORT_POST_AUTHOR_UID_MAX),
      postAuthorName: reportSafeName(post.authorNickname, '이름 없는 유저', REPORT_POST_AUTHOR_NAME_MAX),
      // v1.1: 신고 카드 · 상세에서 관리자 작성자를 닉네임 대신 '관리자' 로 보여 주기 위한 표시용 플래그
      postAuthorIsAdmin: post.authorIsAdmin === true || cat === NOTICE_CATEGORY || normalizeUsername(post.authorUsername) === ADMIN_USERNAME,
      postExcerpt: reportExcerpt(post.body, REPORT_POST_EXCERPT_MAX)
    };
  }

  /** 공개 프로필 하나에서 신고 문서에 넣을 대상 정보를 뽑는다 (postId 자리는 'profile:{uid}'). */
  function reportTargetFromProfile(profile) {
    profile = profile || {};
    var uid = String(profile.uid == null ? '' : profile.uid).trim().slice(0, REPORT_POST_AUTHOR_UID_MAX);
    var nickname = reportSafeName(profile.nickname, '이름 없는 친구', REPORT_POST_AUTHOR_NAME_MAX);
    var unit = unitOf(profile.favoriteUnit);
    var summary = [];
    if (profile.rank != null) summary.push('Lv. ' + Math.max(0, Math.trunc(Number(profile.rank) || 0)));
    if (unit && unit.label) summary.push(unit.label);
    if (profile.favoriteCharacter) summary.push('최애: ' + String(profile.favoriteCharacter).trim().slice(0, 30));
    var bio = String(profile.bio == null ? '' : profile.bio).replace(/\s+/g, ' ').trim();
    var excerpt = bio ? bio : summary.join(' · ');
    return {
      postId: uid ? ('profile:' + uid).slice(0, REPORT_POST_ID_MAX) : '',
      postTitle: nickname.slice(0, REPORT_POST_TITLE_MAX),
      postCategory: REPORT_CATEGORY_PROFILE,
      postAuthorUid: uid,
      postAuthorName: nickname,
      // v1.1: 관리자 공개 프로필은 닉네임 대신 '관리자' 로 표시 (옛 문서는 username == pjs_0616)
      postAuthorIsAdmin: profile.isAdmin === true || normalizeUsername(profile.username) === ADMIN_USERNAME,
      postExcerpt: reportExcerpt(excerpt, REPORT_POST_EXCERPT_MAX)
    };
  }

  /** 신고 사유 검증 (1개 이상 · 최대 7개 · 대상에 맞는 사유만). 문제가 있으면 안내 문구, 없으면 null. */
  function reportReasonsError(reasons, targetType) {
    var list = Array.isArray(reasons) ? reasons : [];
    var allowed = reportReasonsFor(targetType).map(function (r) { return r.label; });
    var valid = [];
    for (var i = 0; i < list.length; i++) {
      var label = String(list[i] == null ? '' : list[i]).trim();
      if (allowed.indexOf(label) >= 0 && valid.indexOf(label) < 0) valid.push(label);
    }
    if (valid.length < 1) return '신고 사유를 1개 이상 선택해 주세요.';
    if (valid.length > REPORT_REASONS_MAX) return '신고 사유는 최대 ' + REPORT_REASONS_MAX + '개까지 고를 수 있어요.';
    return null;
  }

  /** 선택한 사유를 정해진 순서로 정리한다 (중복 제거 · 모르는 라벨 제외 · 최대 7개). */
  function normalizeReportReasons(reasons, targetType) {
    var list = Array.isArray(reasons) ? reasons : [];
    var allowed = reportReasonsFor(targetType);
    var out = [];
    for (var i = 0; i < allowed.length; i++) {
      for (var j = 0; j < list.length; j++) {
        if (String(list[j] == null ? '' : list[j]).trim() === allowed[i].label) {
          if (out.indexOf(allowed[i].label) < 0) out.push(allowed[i].label);
          break;
        }
      }
      if (out.length >= REPORT_REASONS_MAX) break;
    }
    return out;
  }

  /** 신고 상세 내용 검증 (선택 · 최대 500자 · '기타'만 고른 경우 필수). 문제가 있으면 안내 문구, 없으면 null. */
  function reportDetailError(detail, reasons, targetType) {
    var d = String(detail == null ? '' : detail).trim();
    if (d.length > REPORT_DETAIL_MAX) return '상세 내용은 ' + REPORT_DETAIL_MAX + '자 이하로 입력해 주세요.';
    var picked = normalizeReportReasons(reasons, targetType);
    if (picked.length === 1 && picked[0] === REPORT_OTHER_REASON && !d) {
      return '기타 사유를 선택했어요. 어떤 문제인지 직접 적어 주세요.';
    }
    return null;
  }

  /** 신고 입력 검증 (사유 → 상세 순). 문제가 있으면 안내 문구, 없으면 null. */
  function validateReportInput(fields) {
    fields = fields || {};
    var target = normalizeReportTargetType(fields.targetType);
    return reportReasonsError(fields.reasons, target) || reportDetailError(fields.detail, fields.reasons, target);
  }

  /** 비회원 신고자의 표시 이름: 비회원은 빈 문자열(''), 회원은 닉네임만('회원' 폴백 · @아이디 금지) */
  function reportReporterName(reporter) {
    reporter = reporter || {};
    var uid = String(reporter.uid == null ? '' : reporter.uid).trim();
    if (reporter.guest === true || !uid || uid === 'guest') return '';
    var nick = String(reporter.nickname == null ? '' : reporter.nickname).trim();
    if (!nick || nick.charAt(0) === '@') return '회원';
    return nick.slice(0, REPORT_POST_AUTHOR_NAME_MAX);
  }

  /**
   * Firestore reports/{reportId} 문서를 만든다. (규칙: postId string 1~120자 · reasons list 1~7개 · detail <= 500자 · status == 'open')
   * fields: { targetType?('post'|'profile'), post | profile | postId·postTitle·..., reasons: [라벨], detail }
   * reporter: { uid, nickname } — 비회원은 uid '' · reporterName '' 로 저장된다.
   */
  function buildReportDoc(fields, reporter, nowIso) {
    fields = fields || {};
    reporter = reporter || {};
    var target = normalizeReportTargetType(fields.targetType || (fields.profile && !fields.post ? REPORT_TARGET_PROFILE : REPORT_TARGET_POST));
    var targetFields;
    if (target === REPORT_TARGET_PROFILE) {
      targetFields = reportTargetFromProfile(fields.profile || {
        uid: fields.postAuthorUid, nickname: fields.postAuthorName, rank: 0, favoriteUnit: '', favoriteCharacter: '', bio: fields.postExcerpt
      });
      if (!targetFields.postId) return { ok: false, doc: null, error: '신고할 프로필을 찾지 못했어요.' };
    } else {
      targetFields = reportTargetFromPost(fields.post || {
        id: fields.postId, title: fields.postTitle, category: fields.postCategory,
        authorUid: fields.postAuthorUid, authorNickname: fields.postAuthorName, body: fields.postExcerpt
      });
      if (!targetFields.postId) return { ok: false, doc: null, error: '신고할 글을 찾지 못했어요.' };
    }
    var reasonErr = reportReasonsError(fields.reasons, target);
    if (reasonErr) return { ok: false, doc: null, error: reasonErr };
    var detailErr = reportDetailError(fields.detail, fields.reasons, target);
    if (detailErr) return { ok: false, doc: null, error: detailErr };
    var reasons = normalizeReportReasons(fields.reasons, target);
    var uid = String(reporter.uid == null ? '' : reporter.uid).trim().slice(0, 128);
    var isGuest = reporter.guest === true || !uid || uid === 'guest';
    var doc = {
      targetType: target,
      postId: targetFields.postId,
      postTitle: targetFields.postTitle,
      postCategory: targetFields.postCategory,
      postAuthorUid: targetFields.postAuthorUid,
      postAuthorName: targetFields.postAuthorName,
      postAuthorIsAdmin: targetFields.postAuthorIsAdmin === true,
      postExcerpt: targetFields.postExcerpt,
      reasons: reasons,
      detail: String(fields.detail == null ? '' : fields.detail).trim().slice(0, REPORT_DETAIL_MAX),
      reporterUid: isGuest ? '' : uid,
      reporterName: reportReporterName({ uid: isGuest ? '' : uid, nickname: reporter.nickname, guest: isGuest }),
      // v1.1: 신고자가 관리자 계정이면 카드 · 상세에서 '관리자' 로만 표시
      reporterIsAdmin: !isGuest && reporter.isAdmin === true,
      status: REPORT_STATUS_OPEN,
      platform: REPORT_PLATFORM_WEB,
      appVersion: APP_VERSION,
      createdAt: nowIso || new Date().toISOString()
    };
    return { ok: true, doc: doc, error: null };
  }

  /** 신고 문서를 화면용으로 다듬는다. 잘못된 문서면 null. */
  function parseReport(o, id) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
    var docId = String(id == null ? '' : id).slice(0, 128) || optString(o, 'id').slice(0, 128);
    var target = normalizeReportTargetType(o.targetType);
    var status = optString(o, 'status').trim().toLowerCase() === REPORT_STATUS_DONE ? REPORT_STATUS_DONE : REPORT_STATUS_OPEN;
    var createdAt = parseSharedTime(o.createdAt);
    var rawReasons = Array.isArray(o.reasons) ? o.reasons : [];
    var reasons = [];
    for (var i = 0; i < rawReasons.length && reasons.length < REPORT_REASONS_MAX; i++) {
      var label = String(rawReasons[i] == null ? '' : rawReasons[i]).trim().slice(0, 40);
      if (label && reasons.indexOf(label) < 0) reasons.push(label);
    }
    var authorRaw = optString(o, 'postAuthorName').trim();
    var reporterRaw = optString(o, 'reporterName').trim();
    return {
      id: docId,
      targetType: target,
      postId: optString(o, 'postId').trim().slice(0, REPORT_POST_ID_MAX),
      postTitle: optString(o, 'postTitle').trim().slice(0, REPORT_POST_TITLE_MAX) || (target === REPORT_TARGET_PROFILE ? '(이름 없는 친구)' : '(제목 없음)'),
      postCategory: optString(o, 'postCategory').trim().slice(0, REPORT_POST_CATEGORY_MAX) || (target === REPORT_TARGET_PROFILE ? REPORT_CATEGORY_PROFILE : '잡담'),
      postAuthorUid: optString(o, 'postAuthorUid').slice(0, REPORT_POST_AUTHOR_UID_MAX),
      // v1.5.4: 공개 @아이디는 신고 목록에서도 가린다 (닉네임만)
      postAuthorName: authorRaw.charAt(0) === '@' ? '회원' : (authorRaw.slice(0, REPORT_POST_AUTHOR_NAME_MAX) || '이름 없는 유저'),
      postExcerpt: optString(o, 'postExcerpt').slice(0, REPORT_POST_EXCERPT_MAX),
      reasons: reasons,
      detail: optString(o, 'detail').slice(0, REPORT_DETAIL_MAX),
      reporterUid: optString(o, 'reporterUid').slice(0, 128),
      reporterName: reporterRaw.charAt(0) === '@' ? '회원' : reporterRaw.slice(0, REPORT_POST_AUTHOR_NAME_MAX),
      // v1.1: 관리자 작성자 · 신고자 표시 플래그 (옛 문서에는 없어 false)
      postAuthorIsAdmin: optBoolean(o, 'postAuthorIsAdmin', false) === true,
      reporterIsAdmin: optBoolean(o, 'reporterIsAdmin', false) === true,
      status: status,
      platform: optString(o, 'platform').trim().toLowerCase() || REPORT_PLATFORM_WEB,
      appVersion: optString(o, 'appVersion').trim().slice(0, 20),
      adminNote: optString(o, 'adminNote').trim().slice(0, INQUIRY_NOTE_MAX),
      createdAt: createdAt,
      updatedAt: parseSharedTime(o.updatedAt) || createdAt
    };
  }

  /** 신고 상태 배지 글자: 미처리(open) / 완료(done) */
  function reportStatusLabel(status) {
    return status === REPORT_STATUS_DONE ? '완료' : '미처리';
  }

  /** 신고 대상 배지 글자: 게시물 / 프로필 */
  function reportTargetLabel(targetType) {
    return normalizeReportTargetType(targetType) === REPORT_TARGET_PROFILE ? '프로필' : '게시물';
  }

  /** 신고 필터(all · open · done) + 최신순 정렬 */
  function filterReports(list, opts) {
    return filterInquiries(list, opts);
  }

  /** 신고 필터 칩 카운트 { all, open, done } */
  function reportCounts(list) {
    return inquiryCounts(list);
  }

  // ---------------------------------------------------------------- 중복 닉네임 방지 (v1.1)

  /** 닉네임 비교용 키: 공백을 모두 지우고 소문자로 맞춘다. */
  function nicknameKey(nickname) {
    return String(nickname == null ? '' : nickname).replace(/\s+/g, '').toLowerCase();
  }

  /**
   * 공개 프로필 목록에 같은 닉네임(공백 제거 · 대소문자 무시)을 쓰는 다른 계정이 있는지.
   * myUid 자신의 프로필은 제외하고, myNickname(본인 기존 닉네임)과 같으면 항상 허용한다.
   */
  function isNicknameTaken(profiles, nickname, myUid, myNickname) {
    var key = nicknameKey(nickname);
    if (!key) return false;
    if (myNickname != null && key === nicknameKey(myNickname)) return false;
    var list = Array.isArray(profiles) ? profiles : [];
    var uid = String(myUid == null ? '' : myUid);
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (!p) continue;
      if (uid && String(p.uid || '') === uid) continue;
      if (nicknameKey(p.nickname) === key) return true;
    }
    return false;
  }

  // ---------------------------------------------------------------- 알림창 (v1.1 · 새 컬렉션 없이 기존 데이터로 만든다)

  var NOTIFY_READ_MAX = 300;

  /** localStorage 에 저장된 읽은 알림 ID 배열을 정리한다. */
  function normalizeNotifyReadIds(value) {
    var list = Array.isArray(value) ? value : [];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var id = String(list[i] == null ? '' : list[i]).trim().slice(0, 120);
      if (id && out.indexOf(id) < 0) out.push(id);
    }
    return out.slice(-NOTIFY_READ_MAX);
  }

  /**
   * 알림 목록을 만든다 (최신순 · 최대 30건).
   * input: {
   *   posts: parsePost 배열, myUid: '' | uid,
   *   myInquiries: parseInquiry 배열, isAdmin: boolean,
   *   adminInquiries: parseInquiry 배열 | null(아직 안 불러옴), adminReports: parseReport 배열 | null
   * }
   * 각 항목: { id, kind, icon, title, body, createdAt, action: { type:'post'|'inquiries'|'reports'|'', postId?, view? } }
   */
  function buildNotifications(input) {
    input = input || {};
    var posts = Array.isArray(input.posts) ? input.posts : [];
    var myUid = String(input.myUid == null ? '' : input.myUid);
    var out = [];
    var i;
    // 1) 📢 공지 — category === '공지' 최신 5건
    var notices = [];
    for (i = 0; i < posts.length; i++) {
      var p = posts[i];
      if (p && p.category === NOTICE_CATEGORY) notices.push(p);
    }
    notices.sort(function (a, b) {
      var diff = (b.createdAt || 0) - (a.createdAt || 0);
      if (diff !== 0) return diff;
      return String(b.id || '') < String(a.id || '') ? -1 : (String(b.id || '') > String(a.id || '') ? 1 : 0);
    });
    for (i = 0; i < notices.length && i < 5; i++) {
      var n = notices[i];
      out.push({
        id: 'notice:' + String(n.id || ''),
        kind: 'notice',
        icon: '📢',
        title: '공지 · ' + String(n.title || ''),
        body: reportExcerpt(n.body, 80),
        createdAt: n.createdAt || 0,
        action: { type: 'post', postId: String(n.id || '') }
      });
    }
    // 2) 💬 내 글 반응 — 로그인 상태 · 내 글 중 댓글/좋아요 > 0
    if (myUid) {
      var myPosts = [];
      for (i = 0; i < posts.length; i++) {
        var mp = posts[i];
        if (!mp || mp.authorUid !== myUid) continue;
        if ((mp.commentCount || 0) > 0 || (mp.likeCount || 0) > 0) myPosts.push(mp);
      }
      myPosts.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
      for (i = 0; i < myPosts.length && i < 10; i++) {
        var rp = myPosts[i];
        var parts = [];
        if ((rp.commentCount || 0) > 0) parts.push('💬 댓글 ' + rp.commentCount);
        if ((rp.likeCount || 0) > 0) parts.push('❤️ 좋아요 ' + rp.likeCount);
        out.push({
          id: 'reaction:' + String(rp.id || ''),
          kind: 'reaction',
          icon: '💬',
          title: '내 글에 반응이 있어요 · ' + String(rp.title || ''),
          body: parts.join(' · '),
          createdAt: rp.createdAt || 0,
          action: { type: 'post', postId: String(rp.id || '') }
        });
      }
      // 3) 📬 내 문의 처리 — 내가 보낸 문의 중 완료됐거나 관리자 메모가 있는 건
      var inqs = Array.isArray(input.myInquiries) ? input.myInquiries : [];
      for (i = 0; i < inqs.length; i++) {
        var iq = inqs[i];
        if (!iq) continue;
        var done = iq.status === INQUIRY_STATUS_DONE;
        var note = String(iq.adminNote || '').trim();
        if (!done && !note) continue;
        var bits = [];
        bits.push(done ? '완료' : '미처리');
        if (note) bits.push('메모: ' + reportExcerpt(note, 120));
        out.push({
          id: 'my-inquiry:' + String(iq.id || ''),
          kind: 'inquiry',
          icon: '📬',
          title: '문의 처리 소식 · ' + String(iq.title || ''),
          body: bits.join(' · '),
          createdAt: iq.updatedAt || iq.createdAt || 0,
          action: { type: '' }
        });
      }
    }
    // 4) 🚨 관리자 대기 — 관리자(pjs_0616) 전용 · 미처리 문의/신고 건수
    if (input.isAdmin) {
      var aq = Array.isArray(input.adminInquiries) ? input.adminInquiries : null;
      if (aq) {
        var openQ = 0, latestQ = 0;
        for (i = 0; i < aq.length; i++) {
          if (aq[i] && aq[i].status !== INQUIRY_STATUS_DONE) {
            openQ++;
            if ((aq[i].createdAt || 0) > latestQ) latestQ = aq[i].createdAt || 0;
          }
        }
        if (openQ > 0) {
          out.push({
            id: 'admin:inquiries',
            kind: 'admin',
            icon: '🚨',
            title: '미처리 문의 ' + openQ + '건',
            body: '문의 탭에서 확인해 주세요.',
            createdAt: latestQ,
            action: { type: 'inquiries', view: 'inquiries' }
          });
        }
      }
      var ar = Array.isArray(input.adminReports) ? input.adminReports : null;
      if (ar) {
        var openR = 0, latestR = 0;
        for (i = 0; i < ar.length; i++) {
          if (ar[i] && ar[i].status !== REPORT_STATUS_DONE) {
            openR++;
            if ((ar[i].createdAt || 0) > latestR) latestR = ar[i].createdAt || 0;
          }
        }
        if (openR > 0) {
          out.push({
            id: 'admin:reports',
            kind: 'admin',
            icon: '🚨',
            title: '미처리 신고 ' + openR + '건',
            body: '문의 탭의 신고 세그먼트에서 확인해 주세요.',
            createdAt: latestR,
            action: { type: 'inquiries', view: 'reports' }
          });
        }
      }
    }
    out.sort(function (a, b) {
      var diff = (b.createdAt || 0) - (a.createdAt || 0);
      if (diff !== 0) return diff;
      return String(a.id || '') < String(b.id || '') ? -1 : (String(a.id || '') > String(b.id || '') ? 1 : 0);
    });
    return out.slice(0, 30);
  }

  /** 알림 목록에서 아직 읽지 않은 개수 */
  function notifyUnreadCount(notifications, readIds) {
    var list = Array.isArray(notifications) ? notifications : [];
    var read = normalizeNotifyReadIds(readIds);
    var n = 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i] && read.indexOf(list[i].id) < 0) n++;
    }
    return n;
  }

  // ---------------------------------------------------------------- v1.1.4 원격 점검 모드 (siteConfig/status)

  /** 점검 상태 기본값 — 문서가 없거나 읽지 못했을 때 (사이트가 먹통이 되지 않게 maintenance:false) */
  function defaultSiteStatus() {
    return { maintenance: false, message: '', eta: '', updatedAt: '', updatedBy: '' };
  }

  /**
   * siteConfig/status 문서 → { maintenance, message, eta, updatedAt, updatedBy }.
   * 문서가 없거나(null · undefined) 형식이 잘못돼도 절대 예외 없이 안전하게 maintenance:false 로 돌려준다.
   * · maintenance 는 정확히 true 일 때만 점검 중으로 본다.
   * · message 는 앞뒤 공백을 지우고 300자, eta 는 80자에서 자른다.
   */
  function parseSiteStatus(raw) {
    var out = defaultSiteStatus();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    out.maintenance = raw.maintenance === true;
    var msg = raw.message == null ? '' : String(raw.message).trim();
    out.message = msg.length > MAINTENANCE_MESSAGE_MAX ? msg.slice(0, MAINTENANCE_MESSAGE_MAX) : msg;
    var eta = raw.eta == null ? '' : String(raw.eta).trim();
    out.eta = eta.length > MAINTENANCE_ETA_MAX ? eta.slice(0, MAINTENANCE_ETA_MAX) : eta;
    var upd = raw.updatedAt;
    if (typeof upd === 'string') {
      out.updatedAt = upd.trim();
    } else if (upd && typeof upd === 'object') {
      if (typeof upd.toDate === 'function') {
        try { out.updatedAt = upd.toDate().toISOString(); } catch (e) { /* 무시 */ }
      } else if (typeof upd.seconds === 'number') {
        try { out.updatedAt = new Date(upd.seconds * 1000).toISOString(); } catch (e2) { /* 무시 */ }
      }
    }
    out.updatedBy = raw.updatedBy == null ? '' : String(raw.updatedBy).trim().slice(0, 60);
    return out;
  }

  /** 점검 화면에 보여 줄 안내 문구 — 비어 있으면 기본 문구 */
  function maintenanceMessageText(status) {
    var s = status || {};
    var msg = String(s.message == null ? '' : s.message).trim();
    return msg || MAINTENANCE_DEFAULT_MESSAGE;
  }

  /** 점검 안내 문구 검증 — 300자 초과면 안내 문구, 없으면 null */
  function siteStatusMessageError(message) {
    var text = String(message == null ? '' : message).trim();
    return text.length > MAINTENANCE_MESSAGE_MAX ? MAINTENANCE_MESSAGE_ERROR : null;
  }

  /** 예상 완료 시간 검증 — 80자 초과면 안내 문구, 없으면 null */
  function siteStatusEtaError(eta) {
    var text = String(eta == null ? '' : eta).trim();
    return text.length > MAINTENANCE_ETA_MAX ? MAINTENANCE_ETA_ERROR : null;
  }

  /**
   * siteConfig/status 문서 만들기.
   * fields = { maintenance: boolean, message: <=300자, eta: <=80자 }, updatedBy, nowIso(ISO)
   * → { ok:true, doc:{ maintenance, message, eta, updatedAt, updatedBy } } 또는 { ok:false, error, field }
   */
  function buildSiteStatusDoc(fields, updatedBy, nowIso) {
    var f = fields || {};
    var msg = String(f.message == null ? '' : f.message).trim();
    var eta = String(f.eta == null ? '' : f.eta).trim();
    if (msg.length > MAINTENANCE_MESSAGE_MAX) return { ok: false, error: MAINTENANCE_MESSAGE_ERROR, field: 'message' };
    if (eta.length > MAINTENANCE_ETA_MAX) return { ok: false, error: MAINTENANCE_ETA_ERROR, field: 'eta' };
    return {
      ok: true,
      doc: {
        maintenance: f.maintenance === true,
        message: msg,
        eta: eta,
        updatedAt: String(nowIso == null ? '' : nowIso).trim(),
        updatedBy: String(updatedBy == null ? '' : updatedBy).trim().slice(0, 60)
      }
    };
  }

  /** 관리자 카드 상태 배지 글자: 점검 중 / 정상 운영 중 */
  function siteStatusBadgeLabel(maintenance) {
    return maintenance === true ? MAINTENANCE_STATUS_ON_LABEL : MAINTENANCE_STATUS_OFF_LABEL;
  }

  /** 관리자 카드 토글 버튼 글자: 점검 중이면 끄기, 아니면 켜기 */
  function siteStatusToggleLabel(maintenance) {
    return maintenance === true ? MAINTENANCE_OFF_LABEL : MAINTENANCE_ON_LABEL;
  }

  /** 지금 이 기기가 점검 화면으로 잠겨야 하는지 — 점검 중이고 관리자(2차 비밀번호 통과)가 아닐 때만 true */
  function isMaintenanceLocked(status, isAdmin) {
    return !!(status && status.maintenance === true && !isAdmin);
  }

  // ---------------------------------------------------------------- v1.1.5 계정 정지 (accountBans/{uid})

  /** 기간 키('1h'·'6h'·'12h'·'1d'·'7d'·'31d'·'1y'·'permanent') 정보 { key, label, ms } 또는 null */
  function banDurationInfo(key) {
    var k = String(key == null ? '' : key).trim();
    for (var i = 0; i < BAN_DURATIONS.length; i++) {
      if (BAN_DURATIONS[i].key === k) return BAN_DURATIONS[i];
    }
    return null;
  }

  /** 기간 키 → 한국어 라벨 (1시간 · 6시간 · 12시간 · 1일 · 7일 · 31일 · 1년 · 영구 정지) */
  function banDurationLabel(key) {
    var info = banDurationInfo(key);
    return info ? info.label : '';
  }

  /** 기간 키 → 밀리초 (permanent 는 0) */
  function banDurationMs(key) {
    var info = banDurationInfo(key);
    return info ? info.ms : 0;
  }

  /** 문자열 · Timestamp({seconds}/{toDate}) → ISO 문자열 (빈 값이면 '') */
  function banTimeIso(v) {
    if (typeof v === 'string') return v.trim();
    if (v && typeof v === 'object') {
      if (typeof v.toDate === 'function') {
        try { return v.toDate().toISOString(); } catch (e) { /* 무시 */ }
      }
      if (typeof v.seconds === 'number') {
        try { return new Date(v.seconds * 1000).toISOString(); } catch (e2) { /* 무시 */ }
      }
    }
    return '';
  }

  /**
   * accountBans/{uid} 문서 → { uid, permanent, bannedUntil, durationKey, reason, bannedAt, bannedBy } 또는 null.
   * 문서가 없거나(null · undefined) 형식이 잘못돼도 예외 없이 안전하게 null(정지 아님)을 돌려준다.
   */
  function parseAccountBan(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var keyRaw = String(raw.durationKey == null ? '' : raw.durationKey).trim();
    var permanent = raw.permanent === true || keyRaw === 'permanent';
    var durationKey = permanent ? 'permanent' : (banDurationInfo(keyRaw) ? keyRaw : '');
    var bannedUntil = permanent ? '' : banTimeIso(raw.bannedUntil);
    if (!permanent && !bannedUntil) return null; // 해제 시각 없는 기간제는 정지 문서로 보지 않는다
    var reason = String(raw.reason == null ? '' : raw.reason).trim();
    if (reason.length > BAN_REASON_MAX) reason = reason.slice(0, BAN_REASON_MAX);
    return {
      uid: String(raw.uid == null ? '' : raw.uid).trim().slice(0, 128),
      permanent: permanent,
      bannedUntil: bannedUntil,
      durationKey: durationKey,
      reason: reason,
      bannedAt: banTimeIso(raw.bannedAt),
      bannedBy: String(raw.bannedBy == null ? '' : raw.bannedBy).trim().slice(0, 60)
    };
  }

  /** 활성 정지 여부 — permanent === true 이거나 해제 시각(bannedUntil)이 지금(nowMs)보다 미래일 때 true */
  function isBanActive(ban, nowMs) {
    if (!ban || typeof ban !== 'object') return false;
    if (ban.permanent === true) return true;
    var until = Date.parse(ban.bannedUntil);
    if (isNaN(until)) return false;
    var now = nowMs == null ? Date.now() : Number(nowMs);
    if (!isFinite(now)) now = Date.now();
    return until > now;
  }

  /**
   * accountBans/{uid} 문서 만들기.
   * fields = { uid, durationKey, reason(<=300자 · 선택) }, bannedBy, nowMs
   * → { ok:true, doc:{ uid, permanent, bannedUntil, durationKey, reason, bannedAt, bannedBy } } 또는 { ok:false, error, field }
   */
  function buildAccountBanDoc(fields, bannedBy, nowMs) {
    var f = fields || {};
    var uid = String(f.uid == null ? '' : f.uid).trim().slice(0, 128);
    if (!uid) return { ok: false, error: '정지할 계정을 찾을 수 없어요.', field: 'uid' };
    var info = banDurationInfo(f.durationKey);
    if (!info) return { ok: false, error: BAN_DURATION_ERROR, field: 'durationKey' };
    var reason = String(f.reason == null ? '' : f.reason).trim();
    if (reason.length > BAN_REASON_MAX) return { ok: false, error: BAN_REASON_ERROR, field: 'reason' };
    var now = (nowMs == null ? Date.now() : Number(nowMs));
    if (!isFinite(now)) now = Date.now();
    var permanent = info.key === 'permanent';
    return {
      ok: true,
      doc: {
        uid: uid,
        permanent: permanent,
        bannedUntil: permanent ? '' : new Date(now + info.ms).toISOString(),
        durationKey: info.key,
        reason: reason,
        bannedAt: new Date(now).toISOString(),
        bannedBy: String(bannedBy == null ? '' : bannedBy).trim().slice(0, 60)
      }
    };
  }

  /** 한국 시각(KST = UTC+9) `YYYY-MM-DD HH:mm` — 기기 시간대와 관계없이 항상 한국 시각으로 표시한다 */
  function kstDateTime(value) {
    var ms = typeof value === 'number' ? value : Date.parse(value);
    if (!isFinite(ms) || isNaN(ms)) return '';
    var d = new Date(ms + 9 * 60 * 60 * 1000);
    return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate()) + ' ' + pad2(d.getUTCHours()) + ':' + pad2(d.getUTCMinutes());
  }

  /** 해제 시각 표시 — 영구면 `영구 정지`, 기간제면 한국 시각 `YYYY-MM-DD HH:mm` */
  function banUntilLabel(ban) {
    if (!ban || typeof ban !== 'object') return '';
    if (ban.permanent === true) return BAN_PERMANENT_LABEL;
    return kstDateTime(ban.bannedUntil);
  }

  /** 해제 문장 — `영구 정지` 또는 `해제 예정 2026-12-28 10:00` */
  function banUntilSentence(ban) {
    if (!ban || typeof ban !== 'object') return '';
    if (ban.permanent === true) return BAN_PERMANENT_LABEL;
    var t = kstDateTime(ban.bannedUntil);
    return t ? ('해제 예정 ' + t) : '';
  }

  /** 남은 시간 — 예: `2일 3시간 남음` · `5시간 12분 남음` · `45분 남음` · `1분 미만 남음` (영구 · 지난 정지는 '') */
  function banRemainingText(ban, nowMs) {
    if (!ban || typeof ban !== 'object' || ban.permanent === true) return '';
    var until = Date.parse(ban.bannedUntil);
    if (isNaN(until)) return '';
    var now = nowMs == null ? Date.now() : Number(nowMs);
    if (!isFinite(now)) now = Date.now();
    var diff = until - now;
    if (diff <= 0) return '';
    var days = Math.floor(diff / 86400000);
    var hours = Math.floor((diff % 86400000) / 3600000);
    var mins = Math.floor((diff % 3600000) / 60000);
    if (days > 0) return days + '일' + (hours > 0 ? ' ' + hours + '시간' : '') + ' 남음';
    if (hours > 0) return hours + '시간' + (mins > 0 ? ' ' + mins + '분' : '') + ' 남음';
    if (mins > 0) return mins + '분 남음';
    return '1분 미만 남음';
  }

  /**
   * 정지된 유저에게 보여 주는 안내 문구 (커뮤니티 활동 차단 시 토스트 · 모달).
   *   `커뮤니티 이용이 정지된 계정이에요. (해제 예정: 2026-12-28 10:00 / 영구 정지) · 사유: ... (곡 기록·통계는 계속 이용할 수 있어요.)`
   */
  function banNoticeMessage(ban, nowMs) {
    var b = ban || {};
    var until = b.permanent === true ? BAN_PERMANENT_LABEL : ('해제 예정: ' + (kstDateTime(b.bannedUntil) || '알 수 없음'));
    var reason = String(b.reason == null ? '' : b.reason).trim();
    return BAN_BLOCKED_MESSAGE_PREFIX + ' (' + until + ')' + (reason ? ' · 사유: ' + reason : '') + ' ' + BAN_NOTICE_TAIL;
  }

  // ---------------------------------------------------------------- v1.1.6 고유 식별코드(SR-XXXX-XXXX)

  /**
   * 계정 uid → 고유 식별코드 `SR-XXXX-XXXX` (동기 · 순수 함수 · 추가 DB 쓰기/규칙 변경 없음).
   *   uid 가 비어 있으면 ''. 있으면 SHA-256('sekai-record-uid-v1:' + String(uid).trim()) 대문자 hex 앞 8자.
   *   기존 · 신규 모든 계정이 로그인만 하면 같은 식별코드를 즉시 가진다.
   */
  function userCodeFromUid(uid) {
    var id = String(uid == null ? '' : uid).trim();
    if (!id) return '';
    var hex = sha256Hex(USER_CODE_SALT + id).toUpperCase();
    return USER_CODE_PREFIX + hex.slice(0, 4) + '-' + hex.slice(4, 8);
  }

  // ---------------------------------------------------------------- v1.1.7 이메일 로그인 · 이메일/식별코드 비밀번호 찾기

  /** 입력값이 식별코드 SR-XXXX-XXXX (대소문자 무시 · 앞뒤 공백 허용) 인지 */
  function isUserCode(value) {
    return /^SR-[0-9A-F]{4}-[0-9A-F]{4}$/i.test(String(value == null ? '' : value).trim());
  }

  /** 식별코드를 대문자 SR-XXXX-XXXX 로 정리한다. 형식이 아니면 '' */
  function normalizeUserCode(value) {
    var raw = String(value == null ? '' : value).trim();
    return isUserCode(raw) ? raw.toUpperCase() : '';
  }

  // ---------------------------------------------------------------- v1.1.8 식별코드 → 이메일 인덱스 해시

  /**
   * v1.1.8 식별코드 → userCodeIndex 문서 id (동기 · 순수 함수).
   *   SHA-256('sekai-record-code-reset-v1:' + normalizeUserCode(code)) 소문자 hex 64자.
   *   식별코드 형식이 아니면 ''.
   */
  function userCodeResetHash(code) {
    var norm = normalizeUserCode(code);
    if (!norm) return '';
    return sha256Hex(USER_CODE_RESET_SALT + norm);
  }

  /**
   * v1.1.7 비밀번호 찾기 입력을 해석한다.
   *   '@' 포함 → 이메일 / SR-XXXX-XXXX(대소문자 무시) → 식별코드 / 그 밖 → 기존 아이디(호환)
   */
  function parseResetIdentifier(value) {
    var raw = String(value == null ? '' : value).trim();
    if (raw.indexOf('@') >= 0) return { kind: 'email', value: raw.toLowerCase() };
    if (isUserCode(raw)) return { kind: 'code', value: normalizeUserCode(raw) };
    return { kind: 'username', value: normalizeUsername(raw) };
  }

  /** v1.1.7 비밀번호 찾기 입력 검증. 문제가 있으면 안내 문구, 없으면 null. (식별코드이면 null — v1.1.8 자동 발송) */
  function resetIdentifierError(value) {
    var raw = String(value == null ? '' : value).trim();
    if (raw === '') return RESET_EMPTY_ERROR;
    var p = parseResetIdentifier(raw);
    if (p.kind === 'email') {
      if (hasLegacyDomain(p.value)) {
        var local = p.value.slice(0, p.value.length - EMAIL_DOMAIN.length - 1);
        return isValidUsername(local) ? null : RESET_INVALID_ERROR;
      }
      if (p.value.length > 254 || !REAL_EMAIL_PATTERN.test(p.value)) return '이메일 형식이 올바르지 않아요. 예: name@example.com';
      return null;
    }
    if (p.kind === 'code') return null;
    if (/^sr-/i.test(raw)) return RESET_CODE_FORMAT_ERROR;
    if (isValidUsername(p.value)) return null;
    return RESET_INVALID_ERROR;
  }

  /** v1.1.7 식별코드로 관리자에게 보낼 비밀번호 재설정 문의 본문 (문의하기 모달에 미리 채운다) */
  function passwordResetInquiryBody(code) {
    return PASSWORD_RESET_INQUIRY_BODY_HEADER + '\n' + '식별코드: ' + (normalizeUserCode(code) || String(code == null ? '' : code).trim()) + '\n' + PASSWORD_RESET_INQUIRY_BODY_TAIL;
  }

  // ---------------------------------------------------------------- v1.1.5 레거시 전화번호 해시 (v1.1.6 부터 삭제 전용 확인)
  //   신규 회원가입에서는 절대 호출하지 않는다 — 설정 → 계정의 `기존 전화번호 기록 삭제` 모달에서만 쓴다.

  /** 전화번호 입력값 → 숫자만 (검사 · 해시용 · 자리 수는 자르지 않는다) */
  function phoneDigits(value) {
    return String(value == null ? '' : value).replace(/[^0-9]/g, '');
  }

  /** 정규화된 전화번호(숫자만) — 예: `010-1234-5678` → `01012345678` */
  function normalizePhone(value) {
    return phoneDigits(value);
  }

  /** 입력 중 자동 하이픈 포맷 — 010 은 3-4-4, 그 밖의 01x 는 10자리 3-3-4 · 11자리 3-4-4 (최대 11자리) */
  function formatPhoneInput(value) {
    var d = phoneDigits(value).slice(0, 11);
    if (d.length <= 3) return d;
    if (d.indexOf('010') === 0) {
      if (d.length <= 7) return d.slice(0, 3) + '-' + d.slice(3);
      return d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7);
    }
    if (d.indexOf('01') === 0) {
      if (d.length <= 6) return d.slice(0, 3) + '-' + d.slice(3);
      if (d.length <= 10) return d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6);
      return d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7);
    }
    return d;
  }

  /** 한국 휴대폰 형식 검사 — 숫자만 추출했을 때 ^01[016789]\d{7,8}$ (예: 01012345678) */
  function isValidKoreanPhone(value) {
    return /^01[016789][0-9]{7,8}$/.test(phoneDigits(value));
  }

  /** 전화번호 형식 오류 문구 — 올바르면 '' */
  function phoneError(value) {
    return isValidKoreanPhone(value) ? '' : PHONE_ERROR;
  }

  /** 레거시 전화번호 해시 — SHA-256(SALT + 정규화 숫자) 소문자 hex 64자 (원문은 절대 저장하지 않는다 · v1.1.6 삭제 전용 확인에서만 사용) */
  function phoneHash(value) {
    var digits = phoneDigits(value);
    if (!/^01[016789][0-9]{7,8}$/.test(digits)) return '';
    return sha256Hex(PHONE_SALT + digits);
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
    CATALOG_PATH: CATALOG_PATH,
    JP_SONGS_PATH: JP_SONGS_PATH,
    FUTURE_PATH: FUTURE_PATH,
    JP_SONG_PREFIX: JP_SONG_PREFIX,
    JP_ONLY_BADGE: JP_ONLY_BADGE,
    CHART_SERVER_KR: CHART_SERVER_KR,
    CHART_SERVER_JP: CHART_SERVER_JP,
    CHART_SERVERS: CHART_SERVERS,
    SONG_SERVER_FILTERS: SONG_SERVER_FILTERS,
    KR_SERVER_BASIS_NOTE: KR_SERVER_BASIS_NOTE,
    JP_SERVER_BASIS_NOTE: JP_SERVER_BASIS_NOTE,
    JP_EXPECTED_TAG: JP_EXPECTED_TAG,
    KR_OFFICIAL_TAG: KR_OFFICIAL_TAG,
    FUTURE_GACHA_TAGS: FUTURE_GACHA_TAGS,
    FUTURE_GACHA_TAG_LABELS: FUTURE_GACHA_TAG_LABELS,
    FUTURE_GACHA_FILTERS: FUTURE_GACHA_FILTERS,
    FUTURE_EVENT_FILTERS: FUTURE_EVENT_FILTERS,
    FUTURE_GACHA_DISCLAIMER: FUTURE_GACHA_DISCLAIMER,
    FUTURE_FOCUS_TYPES: FUTURE_FOCUS_TYPES,
    FUTURE_FOCUS_LABELS: FUTURE_FOCUS_LABELS,
    FUTURE_FOCUS_FILTERS: FUTURE_FOCUS_FILTERS,
    FUTURE_UNIT_LABELS: FUTURE_UNIT_LABELS,
    FUTURE_ATTR_LABELS: FUTURE_ATTR_LABELS,
    FUTURE_RARITY_LABELS: FUTURE_RARITY_LABELS,
    FUTURE_CARD_THUMB_TMPL: FUTURE_CARD_THUMB_TMPL,
    FUTURE_MAX_PICKUP_MEMBERS: FUTURE_MAX_PICKUP_MEMBERS,
    EMAIL_DOMAIN: EMAIL_DOMAIN,
    ADMIN_USERNAME: ADMIN_USERNAME,
    ADMIN_EMAIL: ADMIN_EMAIL,
    ADMIN_PASSKEY_SALT: ADMIN_PASSKEY_SALT,
    ADMIN_PASSKEY_HASH: ADMIN_PASSKEY_HASH,
    ADMIN_PASSKEY_MAX_ATTEMPTS: ADMIN_PASSKEY_MAX_ATTEMPTS,
    ADMIN_PASSKEY_ERROR: ADMIN_PASSKEY_ERROR,
    PASSWORD_RESET_LEGACY_MESSAGE: PASSWORD_RESET_LEGACY_MESSAGE,
    FIND_USERNAME_HELP: FIND_USERNAME_HELP,
    MIN_PASSWORD_LENGTH: MIN_PASSWORD_LENGTH,
    MAX_PASSWORD_LENGTH: MAX_PASSWORD_LENGTH,
    SHARE_CODE_ALPHABET: SHARE_CODE_ALPHABET,
    SHARE_CODE_LENGTH: SHARE_CODE_LENGTH,
    MAX_SHARED_RECORDS: MAX_SHARED_RECORDS,
    MAX_SHARED_RECENT: MAX_SHARED_RECENT,
    PHOTO_SIZE: PHOTO_SIZE,
    PHOTO_JPEG_QUALITY: PHOTO_JPEG_QUALITY,
    PHOTO_RETRY_QUALITY: PHOTO_RETRY_QUALITY,
    MAX_PHOTO_CHARS: MAX_PHOTO_CHARS,
    POST_CATEGORIES: POST_CATEGORIES,
    PATTERN_CATEGORY: PATTERN_CATEGORY,
    MAX_CHART_LEVEL_LEN: MAX_CHART_LEVEL_LEN,
    MAX_CHART_URL_LEN: MAX_CHART_URL_LEN,
    CHART_LEVEL_ERROR: CHART_LEVEL_ERROR,
    CHART_URL_ERROR: CHART_URL_ERROR,
    NOTICE_CATEGORY: NOTICE_CATEGORY,
    POST_FILTER_CATEGORIES: POST_FILTER_CATEGORIES,
    BOARD_FILTER_CATEGORIES: BOARD_FILTER_CATEGORIES,
    MAX_POST_TITLE: MAX_POST_TITLE,
    POST_BODY_MAX_LENGTH: POST_BODY_MAX_LENGTH,
    NOTICE_BODY_MAX_LENGTH: NOTICE_BODY_MAX_LENGTH,
    MAX_POST_BODY: MAX_POST_BODY,
    MAX_POST_COMMENT: MAX_POST_COMMENT,
    MAX_POST_FETCH: MAX_POST_FETCH,
    POST_IMAGE_MAX_SIDE: POST_IMAGE_MAX_SIDE,
    POST_IMAGE_JPEG_QUALITIES: POST_IMAGE_JPEG_QUALITIES,
    MAX_POST_IMAGE_CHARS: MAX_POST_IMAGE_CHARS,
    MAX_POST_IMAGE_DATA_LENGTH: MAX_POST_IMAGE_DATA_LENGTH,
    MAX_POST_GIF_DATA_LENGTH: MAX_POST_GIF_DATA_LENGTH,
    MAX_POST_GIF_CHARS: MAX_POST_GIF_CHARS,
    MAX_POST_IMAGE_RULE_CHARS: MAX_POST_IMAGE_RULE_CHARS,
    POST_IMAGE_TOO_LARGE_MESSAGE: POST_IMAGE_TOO_LARGE_MESSAGE,
    POST_GIF_TOO_LARGE_MESSAGE: POST_GIF_TOO_LARGE_MESSAGE,
    POST_EDITED_BADGE: POST_EDITED_BADGE,
    POST_EDIT_BUTTON_LABEL: POST_EDIT_BUTTON_LABEL,
    POST_EDIT_FORBIDDEN_MESSAGE: POST_EDIT_FORBIDDEN_MESSAGE,
    POST_EDIT_PROTECTED_KEYS: POST_EDIT_PROTECTED_KEYS,
    INQUIRY_TITLE_MAX: INQUIRY_TITLE_MAX,
    INQUIRY_BODY_MAX: INQUIRY_BODY_MAX,
    INQUIRY_CONTACT_MAX: INQUIRY_CONTACT_MAX,
    INQUIRY_NOTE_MAX: INQUIRY_NOTE_MAX,
    INQUIRY_STATUS_OPEN: INQUIRY_STATUS_OPEN,
    INQUIRY_STATUS_DONE: INQUIRY_STATUS_DONE,
    INQUIRY_PLATFORM_WEB: INQUIRY_PLATFORM_WEB,
    MAX_INQUIRY_FETCH: MAX_INQUIRY_FETCH,
    REPORT_REASONS: REPORT_REASONS,
    PROFILE_REPORT_REASONS: PROFILE_REPORT_REASONS,
    REPORT_REASON_LABELS: REPORT_REASON_LABELS,
    REPORT_TARGET_POST: REPORT_TARGET_POST,
    REPORT_TARGET_PROFILE: REPORT_TARGET_PROFILE,
    REPORT_CATEGORY_PROFILE: REPORT_CATEGORY_PROFILE,
    REPORT_OTHER_REASON: REPORT_OTHER_REASON,
    REPORT_DETAIL_MAX: REPORT_DETAIL_MAX,
    REPORT_POST_ID_MAX: REPORT_POST_ID_MAX,
    REPORT_POST_TITLE_MAX: REPORT_POST_TITLE_MAX,
    REPORT_POST_CATEGORY_MAX: REPORT_POST_CATEGORY_MAX,
    REPORT_POST_AUTHOR_UID_MAX: REPORT_POST_AUTHOR_UID_MAX,
    REPORT_POST_AUTHOR_NAME_MAX: REPORT_POST_AUTHOR_NAME_MAX,
    REPORT_POST_EXCERPT_MAX: REPORT_POST_EXCERPT_MAX,
    REPORT_REASONS_MAX: REPORT_REASONS_MAX,
    REPORT_STATUS_OPEN: REPORT_STATUS_OPEN,
    REPORT_STATUS_DONE: REPORT_STATUS_DONE,
    REPORT_PLATFORM_WEB: REPORT_PLATFORM_WEB,
    MAX_REPORT_FETCH: MAX_REPORT_FETCH,
    MAX_EVENT_TARGET: MAX_EVENT_TARGET,
    MAX_EVENT_SLOTS: MAX_EVENT_SLOTS,
    MAX_EVENT_CONTACT: MAX_EVENT_CONTACT,
    MAX_AUTHOR_NICKNAME: MAX_AUTHOR_NICKNAME,
    ATTACHABLE_RECORD_LIMIT: ATTACHABLE_RECORD_LIMIT,
    STORAGE_NAME: STORAGE_NAME,
    STORAGE_KEY: STORAGE_KEY,
    DATA_OWNER_KEY: DATA_OWNER_KEY,
    DATA_SLOT_PREFIX: DATA_SLOT_PREFIX,
    DATA_SYNC_KEY: DATA_SYNC_KEY,
    DATA_OWNER_GUEST: DATA_OWNER_GUEST,
    LOGOUT_MESSAGE: LOGOUT_MESSAGE,
    REMOTE_LOADED_TOAST_PREFIX: REMOTE_LOADED_TOAST_PREFIX,
    REMOTE_LOADED_TOAST_SUFFIX: REMOTE_LOADED_TOAST_SUFFIX,
    guestOwnerToken: guestOwnerToken,
    ownerTokenFromUid: ownerTokenFromUid,
    normalizeOwnerToken: normalizeOwnerToken,
    ownerUidFromToken: ownerUidFromToken,
    isGuestOwner: isGuestOwner,
    ownerSlotKey: ownerSlotKey,
    readOwnerToken: readOwnerToken,
    writeOwnerToken: writeOwnerToken,
    readSlot: readSlot,
    writeSlot: writeSlot,
    readOwnerSyncTime: readOwnerSyncTime,
    writeOwnerSyncTime: writeOwnerSyncTime,
    migrateLegacyOwner: migrateLegacyOwner,
    switchOwnerSlots: switchOwnerSlots,
    emptyAccountData: emptyAccountData,
    shouldApplyRemoteProfile: shouldApplyRemoteProfile,
    remoteLoadedMessage: remoteLoadedMessage,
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
    basisForServerFilter: basisForServerFilter,
    songMaxBasisLevel: songMaxBasisLevel,

    parseChartLevels: parseChartLevels,
    setChartLevels: setChartLevels,
    clearChartLevels: clearChartLevels,
    getChartLevels: getChartLevels,
    chartLevelInfo: chartLevelInfo,
    normalizeChartServer: normalizeChartServer,
    normalizeSongServerFilter: normalizeSongServerFilter,
    isJpSongId: isJpSongId,
    isJpAvailableSong: isJpAvailableSong,
    chartBasisLevel: chartBasisLevel,
    chartBasisLabel: chartBasisLabel,
    chartHasJpPlus: chartHasJpPlus,
    chartLevelsDiffer: chartLevelsDiffer,
    buildBasisLevelMap: buildBasisLevelMap,
    parseFutureData: parseFutureData,
    sanitizeFutureBannerUrl: sanitizeFutureBannerUrl,
    setFutureData: setFutureData,
    getFutureData: getFutureData,
    futureSongsOfKind: futureSongsOfKind,
    normalizeFutureGachaTag: normalizeFutureGachaTag,
    futureGachaTagLabel: futureGachaTagLabel,
    futureGachaMatchesFilter: futureGachaMatchesFilter,
    futureGachasOfFilter: futureGachasOfFilter,
    futureGachaCounts: futureGachaCounts,
    futureEventCounts: futureEventCounts,
    futureDateFromMs: futureDateFromMs,
    normalizeFutureFocusType: normalizeFutureFocusType,
    normalizeFutureFocusFilter: normalizeFutureFocusFilter,
    normalizeFutureUnitCode: normalizeFutureUnitCode,
    normalizeFutureAttr: normalizeFutureAttr,
    normalizeFutureRarity: normalizeFutureRarity,
    sanitizeFutureCardAb: sanitizeFutureCardAb,
    futureCardThumbUrl: futureCardThumbUrl,
    futureCardAfterThumbUrl: futureCardAfterThumbUrl,
    futureCardFullUrl: futureCardFullUrl,
    futureHasAfter: futureHasAfter,
    sanitizeFutureEventAb: sanitizeFutureEventAb,
    eventBgUrl: eventBgUrl,
    normalizeFuturePickupView: normalizeFuturePickupView,
    futurePickupHighlights: futurePickupHighlights,
    FUTURE_CARD_AFTER_THUMB_TMPL: FUTURE_CARD_AFTER_THUMB_TMPL,
    FUTURE_CARD_FULL_TMPL: FUTURE_CARD_FULL_TMPL,
    FUTURE_AFTER_RARITIES: FUTURE_AFTER_RARITIES,
    FUTURE_EVENT_BG_TMPL: FUTURE_EVENT_BG_TMPL,
    FUTURE_PICKUP_VIEWS: FUTURE_PICKUP_VIEWS,
    FUTURE_DEFAULT_PICKUP_VIEW: FUTURE_DEFAULT_PICKUP_VIEW,
    parseFutureCharacters: parseFutureCharacters,
    parseFutureMembers: parseFutureMembers,
    parseFuturePickups: parseFuturePickups,
    futureCharacter: futureCharacter,
    futureCharacterColor: futureCharacterColor,
    futureFocusLabel: futureFocusLabel,
    futureFocusBadgeText: futureFocusBadgeText,
    futureAttrLabel: futureAttrLabel,
    futureRarityLabel: futureRarityLabel,
    futureUnitLabel: futureUnitLabel,
    futureEventTitle: futureEventTitle,
    futureGachaTitle: futureGachaTitle,
    futurePickupRowLabel: futurePickupRowLabel,
    parseFutureFourStarCards: parseFutureFourStarCards,
    parseFutureIdList: parseFutureIdList,
    futureIsFourStarMember: futureIsFourStarMember,
    futureCardPhases: futureCardPhases,
    futurePhaseLabel: futurePhaseLabel,
    FUTURE_MAX_EVENT_CARDS: FUTURE_MAX_EVENT_CARDS,
    futureEventMatchesFocus: futureEventMatchesFocus,
    futureEventsOfFocus: futureEventsOfFocus,
    futureFocusCounts: futureFocusCounts,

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
    parseRatingConstants: parseRatingConstants,
    setRatingConstants: setRatingConstants,
    getRatingConstants: getRatingConstants,
    ratingMusicId: ratingMusicId,
    ratingWeight: ratingWeight,
    ratingConstantsInfo: ratingConstantsInfo,
    computeRating: computeRating,
    computeRatingFromRecords: computeRatingFromRecords,
    ratingSummary: ratingSummary,
    youtubeSearchQuery: youtubeSearchQuery,
    youtubeSearchUrl: youtubeSearchUrl,
    parseSongMeta: parseSongMeta,
    setSongMeta: setSongMeta,
    getSongMeta: getSongMeta,
    songOriginTag: songOriginTag,
    songOriginLabel: songOriginLabel,
    originTagInfo: originTagInfo,
    songHasPlus: songHasPlus,
    levelLabel: levelLabel,
    parseJackets: parseJackets,
    setJackets: setJackets,
    getJacketUrl: getJacketUrl,
    SONG_META_PATH: SONG_META_PATH,
    ORIGIN_TAGS: ORIGIN_TAGS,
    CONSTANTS_PATH: CONSTANTS_PATH,
    JACKETS_PATH: JACKETS_PATH,
    RATING_WEIGHTS: RATING_WEIGHTS,
    RATING_APPEND_MULTIPLIER: RATING_APPEND_MULTIPLIER,
    RATING_TOP_MAIN: RATING_TOP_MAIN,
    RATING_TOP_APPEND: RATING_TOP_APPEND,
    RATING_EXCLUDED_MUSIC_IDS: RATING_EXCLUDED_MUSIC_IDS,
    TIER_DIFFICULTIES: TIER_DIFFICULTIES,
    TIER_FILTERS: TIER_FILTERS,
    TIER_UNCLASSIFIED_KEY: TIER_UNCLASSIFIED_KEY,
    TIER_UNCLASSIFIED_LABEL: TIER_UNCLASSIFIED_LABEL,
    TIER_NO_CONSTANT_TEXT: TIER_NO_CONSTANT_TEXT,
    TIER_MEDLEY_EXCLUDED_LABEL: TIER_MEDLEY_EXCLUDED_LABEL,
    TIER_NO_CONSTANT_SUB_TEXT: TIER_NO_CONSTANT_SUB_TEXT,
    isMedleySong: isMedleySong,
    tierChartConstant: tierChartConstant,
    tierLevelGroupOf: tierLevelGroupOf,
    tierCountsOf: tierCountsOf,
    buildTierTable: buildTierTable,
    tierChartMatches: tierChartMatches,
    filterTierGroups: filterTierGroups,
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
    isValidPassword: isValidPassword,
    normalizeEmail: normalizeEmail,
    isLegacyEmail: isLegacyEmail,
    isValidEmail: isValidEmail,
    emailError: emailError,
    isAdminEmail: isAdminEmail,
    SITE_CONFIG_COLLECTION: SITE_CONFIG_COLLECTION,
    SITE_STATUS_DOC_ID: SITE_STATUS_DOC_ID,
    MAINTENANCE_MESSAGE_MAX: MAINTENANCE_MESSAGE_MAX,
    MAINTENANCE_ETA_MAX: MAINTENANCE_ETA_MAX,
    MAINTENANCE_TITLE: MAINTENANCE_TITLE,
    MAINTENANCE_DEFAULT_MESSAGE: MAINTENANCE_DEFAULT_MESSAGE,
    MAINTENANCE_ETA_LABEL: MAINTENANCE_ETA_LABEL,
    MAINTENANCE_RECHECK_LABEL: MAINTENANCE_RECHECK_LABEL,
    MAINTENANCE_ADMIN_LOGIN_LABEL: MAINTENANCE_ADMIN_LOGIN_LABEL,
    MAINTENANCE_ADMIN_ONLY_MESSAGE: MAINTENANCE_ADMIN_ONLY_MESSAGE,
    MAINTENANCE_BANNER_TEXT: MAINTENANCE_BANNER_TEXT,
    MAINTENANCE_BANNER_ACTION_LABEL: MAINTENANCE_BANNER_ACTION_LABEL,
    MAINTENANCE_CARD_TITLE: MAINTENANCE_CARD_TITLE,
    MAINTENANCE_STATUS_ON_LABEL: MAINTENANCE_STATUS_ON_LABEL,
    MAINTENANCE_STATUS_OFF_LABEL: MAINTENANCE_STATUS_OFF_LABEL,
    MAINTENANCE_ON_LABEL: MAINTENANCE_ON_LABEL,
    MAINTENANCE_OFF_LABEL: MAINTENANCE_OFF_LABEL,
    MAINTENANCE_MESSAGE_ERROR: MAINTENANCE_MESSAGE_ERROR,
    MAINTENANCE_ETA_ERROR: MAINTENANCE_ETA_ERROR,
    defaultSiteStatus: defaultSiteStatus,
    parseSiteStatus: parseSiteStatus,
    maintenanceMessageText: maintenanceMessageText,
    siteStatusMessageError: siteStatusMessageError,
    siteStatusEtaError: siteStatusEtaError,
    buildSiteStatusDoc: buildSiteStatusDoc,
    siteStatusBadgeLabel: siteStatusBadgeLabel,
    siteStatusToggleLabel: siteStatusToggleLabel,
    isMaintenanceLocked: isMaintenanceLocked,
    ACCOUNT_BANS_COLLECTION: ACCOUNT_BANS_COLLECTION,
    BAN_REASON_MAX: BAN_REASON_MAX,
    BAN_DURATIONS: BAN_DURATIONS,
    BAN_BANNER_TITLE: BAN_BANNER_TITLE,
    BAN_SONGS_ALLOWED_LABEL: BAN_SONGS_ALLOWED_LABEL,
    BAN_RECHECK_LABEL: BAN_RECHECK_LABEL,
    BAN_APPLY_LABEL: BAN_APPLY_LABEL,
    BAN_RELEASE_LABEL: BAN_RELEASE_LABEL,
    BAN_BUTTON_LABEL: BAN_BUTTON_LABEL,
    BAN_STATUS_BADGE: BAN_STATUS_BADGE,
    BAN_NOT_BANNED_LABEL: BAN_NOT_BANNED_LABEL,
    BAN_PERMANENT_LABEL: BAN_PERMANENT_LABEL,
    BAN_DURATION_ERROR: BAN_DURATION_ERROR,
    BAN_REASON_ERROR: BAN_REASON_ERROR,
    BAN_NOTICE_TAIL: BAN_NOTICE_TAIL,
    BAN_BLOCKED_MESSAGE_PREFIX: BAN_BLOCKED_MESSAGE_PREFIX,
    BAN_APPLIED_TOAST: BAN_APPLIED_TOAST,
    BAN_RELEASED_TOAST: BAN_RELEASED_TOAST,
    BAN_RELEASE_CONFIRM_TITLE: BAN_RELEASE_CONFIRM_TITLE,
    banDurationInfo: banDurationInfo,
    banDurationLabel: banDurationLabel,
    banDurationMs: banDurationMs,
    parseAccountBan: parseAccountBan,
    isBanActive: isBanActive,
    buildAccountBanDoc: buildAccountBanDoc,
    kstDateTime: kstDateTime,
    banUntilLabel: banUntilLabel,
    banUntilSentence: banUntilSentence,
    banRemainingText: banRemainingText,
    banNoticeMessage: banNoticeMessage,
    USER_CODE_SALT: USER_CODE_SALT,
    USER_CODE_PREFIX: USER_CODE_PREFIX,
    USER_CODE_LABEL: USER_CODE_LABEL,
    USER_CODE_COPY_LABEL: USER_CODE_COPY_LABEL,
    USER_CODE_SIGNUP_NOTICE: USER_CODE_SIGNUP_NOTICE,
    USER_CODE_COPIED_TOAST_PREFIX: USER_CODE_COPIED_TOAST_PREFIX,
    userCodeFromUid: userCodeFromUid,
    ACCOUNT_CODE_NOTICE: ACCOUNT_CODE_NOTICE,
    LOGIN_INPUT_LABEL: LOGIN_INPUT_LABEL,
    LOGIN_INPUT_PLACEHOLDER: LOGIN_INPUT_PLACEHOLDER,
    RESET_INPUT_LABEL: RESET_INPUT_LABEL,
    RESET_INPUT_PLACEHOLDER: RESET_INPUT_PLACEHOLDER,
    RESET_EMPTY_ERROR: RESET_EMPTY_ERROR,
    RESET_CODE_FORMAT_ERROR: RESET_CODE_FORMAT_ERROR,
    RESET_INVALID_ERROR: RESET_INVALID_ERROR,
    PASSWORD_RESET_CODE_NOTICE: PASSWORD_RESET_CODE_NOTICE,
    PASSWORD_RESET_CODE_BUTTON_LABEL: PASSWORD_RESET_CODE_BUTTON_LABEL,
    PASSWORD_RESET_INQUIRY_TITLE: PASSWORD_RESET_INQUIRY_TITLE,
    PASSWORD_RESET_INQUIRY_BODY_HEADER: PASSWORD_RESET_INQUIRY_BODY_HEADER,
    PASSWORD_RESET_INQUIRY_BODY_TAIL: PASSWORD_RESET_INQUIRY_BODY_TAIL,
    isUserCode: isUserCode,
    normalizeUserCode: normalizeUserCode,
    parseResetIdentifier: parseResetIdentifier,
    resetIdentifierError: resetIdentifierError,
    passwordResetInquiryBody: passwordResetInquiryBody,
    USER_CODE_RESET_SALT: USER_CODE_RESET_SALT,
    USER_CODE_INDEX_COLLECTION: USER_CODE_INDEX_COLLECTION,
    PASSWORD_RESET_CODE_SENT_MESSAGE: PASSWORD_RESET_CODE_SENT_MESSAGE,
    PASSWORD_RESET_CODE_NOT_FOUND_MESSAGE: PASSWORD_RESET_CODE_NOT_FOUND_MESSAGE,
    userCodeResetHash: userCodeResetHash,
    LEGACY_PHONE_DELETE_LABEL: LEGACY_PHONE_DELETE_LABEL,
    LEGACY_PHONE_DELETE_TITLE: LEGACY_PHONE_DELETE_TITLE,
    LEGACY_PHONE_DELETE_NOTICE: LEGACY_PHONE_DELETE_NOTICE,
    LEGACY_PHONE_DELETE_FIELD_LABEL: LEGACY_PHONE_DELETE_FIELD_LABEL,
    LEGACY_PHONE_DELETE_PLACEHOLDER: LEGACY_PHONE_DELETE_PLACEHOLDER,
    LEGACY_PHONE_DELETE_BUTTON: LEGACY_PHONE_DELETE_BUTTON,
    LEGACY_PHONE_DELETE_SUCCESS: LEGACY_PHONE_DELETE_SUCCESS,
    LEGACY_PHONE_DELETE_NOT_FOUND: LEGACY_PHONE_DELETE_NOT_FOUND,
    LEGACY_PHONE_DELETE_FORBIDDEN: LEGACY_PHONE_DELETE_FORBIDDEN,
    LEGACY_PHONE_DELETE_ERROR: LEGACY_PHONE_DELETE_ERROR,
    LEGACY_PHONE_DELETE_LOGIN_REQUIRED: LEGACY_PHONE_DELETE_LOGIN_REQUIRED,
    PHONE_INDEX_COLLECTION: PHONE_INDEX_COLLECTION,
    PHONE_SALT: PHONE_SALT,
    PHONE_ERROR: PHONE_ERROR,
    phoneDigits: phoneDigits,
    normalizePhone: normalizePhone,
    formatPhoneInput: formatPhoneInput,
    isValidKoreanPhone: isValidKoreanPhone,
    phoneError: phoneError,
    phoneHash: phoneHash,
    ADMIN_DISPLAY_NAME: ADMIN_DISPLAY_NAME,
    isAdminProfile: isAdminProfile,
    isAdminAuthor: isAdminAuthor,
    adminDisplayName: adminDisplayName,
    sha256Hex: sha256Hex,
    adminPasskeyDigest: adminPasskeyDigest,
    verifyAdminPasskey: verifyAdminPasskey,
    parseLoginIdentifier: parseLoginIdentifier,
    loginIdentifierError: loginIdentifierError,
    buildAccountIndexDoc: buildAccountIndexDoc,
    buildAccountRecoveryDoc: buildAccountRecoveryDoc,

    sanitizePhotoData: sanitizePhotoData,
    hasPhotoData: hasPhotoData,

    sanitizeChartLevel: sanitizeChartLevel,
    sanitizeChartUrl: sanitizeChartUrl,
    isPatternCategory: isPatternCategory,
    isValidPostCategory: isValidPostCategory,
    normalizePostCategory: normalizePostCategory,
    LEGACY_POST_CATEGORY_MAP: LEGACY_POST_CATEGORY_MAP,
    isNoticeCategory: isNoticeCategory,
    isKnownPostCategory: isKnownPostCategory,
    postCategoryChoices: postCategoryChoices,
    postBodyMaxLength: postBodyMaxLength,
    validatePostInput: validatePostInput,
    buildAttachedRecord: buildAttachedRecord,
    buildEventRun: buildEventRun,
    withEventRunOpen: withEventRunOpen,
    buildPostDoc: buildPostDoc,
    validateCommentInput: validateCommentInput,
    buildCommentDoc: buildCommentDoc,
    parsePost: parsePost,
    parseComment: parseComment,
    filterPosts: filterPosts,
    filterBoardPosts: filterBoardPosts,
    filterNoticePosts: filterNoticePosts,
    latestNotice: latestNotice,
    POST_PIN_BADGE: POST_PIN_BADGE,
    COMMENT_PIN_BADGE: COMMENT_PIN_BADGE,
    POST_PIN_ADMIN_ONLY_MESSAGE: POST_PIN_ADMIN_ONLY_MESSAGE,
    COMMENT_PIN_FORBIDDEN_MESSAGE: COMMENT_PIN_FORBIDDEN_MESSAGE,
    canPinPost: canPinPost,
    canPinComment: canPinComment,
    buildPostPinPatch: buildPostPinPatch,
    buildCommentPinPatch: buildCommentPinPatch,
    comparePostsPinnedFirst: comparePostsPinnedFirst,
    sortPostsWithPinned: sortPostsWithPinned,
    sortCommentsWithPinned: sortCommentsWithPinned,
    canEditPost: canEditPost,
    buildPostEditPatch: buildPostEditPatch,
    applyPostEditPatch: applyPostEditPatch,
    attachableRecords: attachableRecords,
    attachedRecordLabel: attachedRecordLabel,
    sanitizePostImageData: sanitizePostImageData,
    hasPostImageData: hasPostImageData,
    isGifPostImageData: isGifPostImageData,
    isGifFile: isGifFile,
    postImageErrorMessage: postImageErrorMessage,
    postImageTargetSize: postImageTargetSize,

    inquiryTitleError: inquiryTitleError,
    inquiryBodyError: inquiryBodyError,
    validateInquiryInput: validateInquiryInput,
    inquiryAuthorName: inquiryAuthorName,
    inquiryDefaultContact: inquiryDefaultContact,
    buildInquiryDoc: buildInquiryDoc,
    inquiryNoteError: inquiryNoteError,
    appVersionAtLeast: appVersionAtLeast,
    isRenamedAppVersion: isRenamedAppVersion,
    inquiryContactVisible: inquiryContactVisible,
    parseInquiry: parseInquiry,
    inquiryStatusLabel: inquiryStatusLabel,
    inquiryPlatformLabel: inquiryPlatformLabel,
    filterInquiries: filterInquiries,
    inquiryCounts: inquiryCounts,

    reportReasonsFor: reportReasonsFor,
    normalizeReportTargetType: normalizeReportTargetType,
    reportSafeName: reportSafeName,
    reportExcerpt: reportExcerpt,
    reportTargetFromPost: reportTargetFromPost,
    reportTargetFromProfile: reportTargetFromProfile,
    reportReasonsError: reportReasonsError,
    normalizeReportReasons: normalizeReportReasons,
    reportDetailError: reportDetailError,
    validateReportInput: validateReportInput,
    reportReporterName: reportReporterName,
    buildReportDoc: buildReportDoc,
    parseReport: parseReport,
    reportStatusLabel: reportStatusLabel,
    reportTargetLabel: reportTargetLabel,
    filterReports: filterReports,
    reportCounts: reportCounts,

    nicknameKey: nicknameKey,
    isNicknameTaken: isNicknameTaken,
    recordedChartCount: recordedChartCount,

    normalizeNotifyReadIds: normalizeNotifyReadIds,
    buildNotifications: buildNotifications,
    notifyUnreadCount: notifyUnreadCount
  };

  global.SekaiLogic = SekaiLogic;
})(typeof globalThis !== 'undefined' ? globalThis : this);

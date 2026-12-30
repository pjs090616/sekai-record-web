/*!
 * 세카이 레코드 — 웹앱(PWA) 화면 · 동작
 * 순수 HTML/CSS/ES6 JavaScript. 빌드 도구 없이 GitHub Pages 루트에서 바로 동작한다.
 * 데이터 형식과 로직은 js/logic.js(Android v1.1 앱 이식)를 사용한다.
 */
(function () {
  'use strict';

  var L = window.SekaiLogic;
  var CHUNK = 48; // 곡 목록을 한 번에 그리는 카드 수 (모바일 Safari 성능을 위해 나눠 그린다)

  // ---------------------------------------------------------------- 작은 도우미

  function $(id) { return document.getElementById(id); }

  var ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) { return ESC_MAP[ch]; });
  }

  var ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M16.65 16.65L21 21"/>',
    star: '<path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" fill="currentColor" stroke="none"/>',
    starOutline: '<path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>',
    chevronRight: '<path d="M9 5l7 7-7 7"/>',
    chevronLeft: '<path d="M15 5l-7 7 7 7"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="M16.65 16.65L21 21M11 8v6M8 11h6"/>',
    chevronDown: '<path d="M6 9l6 6 6-6"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    sparkle: '<path d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z" fill="currentColor" stroke="none"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    download: '<path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14"/>',
    upload: '<path d="M12 15V4m0 0L7.5 8.5M12 4l4.5 4.5M5 20h14"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.35-5.65M20 4v4h-4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M4 7l8 6 8-6"/>',
    inbox: '<path d="M4 13l2.4-7.2A2 2 0 0 1 8.3 4.4h7.4a2 2 0 0 1 1.9 1.4L20 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5z"/><path d="M4 13h4.6l1.1 2.4h4.6l1.1-2.4H20"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18.5h2"/>',
    cloud: '<path d="M7 18h10.5a4 4 0 0 0 .6-7.96A5.5 5.5 0 0 0 7.6 9.02 4.5 4.5 0 0 0 7 18z"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.7M8.2 13.2l7.6 4.7"/>',
    users: '<path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19"/><circle cx="10" cy="8" r="3.2"/><path d="M20 19v-1.3a3.2 3.2 0 0 0-2.4-3.1"/><path d="M15.5 5.2a3.2 3.2 0 0 1 0 5.6"/>',
    heart: '<path d="M12 20.5s-7-4.3-8.9-8.6C1.4 8.2 3.5 4.8 7 4.8c2 0 3.7 1.1 5 2.9 1.3-1.8 3-2.9 5-2.9 3.5 0 5.6 3.4 3.9 7.1C19 16.2 12 20.5 12 20.5z"/>',
    heartFilled: '<path d="M12 20.5s-7-4.3-8.9-8.6C1.4 8.2 3.5 4.8 7 4.8c2 0 3.7 1.1 5 2.9 1.3-1.8 3-2.9 5-2.9 3.5 0 5.6 3.4 3.9 7.1C19 16.2 12 20.5 12 20.5z" fill="currentColor" stroke="none"/>',
    comment: '<path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2.5v-10A7.5 7.5 0 0 1 10.5 4h2A7.5 7.5 0 0 1 20 11.5z"/>',
    edit: '<path d="M4 20h4l10.5-10.5-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 16l-5-5-9 9"/>',
    play: '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-6.4 0-10-7-10-7a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c6.4 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><path d="M1 1l22 22"/>',
    // v1.1.3: 게시물 · 프로필 신고 (깃발) · 알림창 (종)
    flag: '<path d="M5 21V4"/><path d="M5 4h12l-2.4 3.8L17 12H5"/>',
    bell: '<path d="M18 8.5a6 6 0 0 0-12 0c0 6.2-2.5 7.5-2.5 7.5h17s-2.5-1.3-2.5-7.5z"/><path d="M10 19.8a2.2 2.2 0 0 0 4 0"/>',
    // v1.1.4 점검 모드 (렌치)
    wrench: '<path d="M14.7 6.3a4.2 4.2 0 0 0-5.6 5.6L3 18v3h3l6.1-6.1a4.2 4.2 0 0 0 5.6-5.6l-2.6 2.6-2-2 2.6-2.6z"/>',
    // v1.1.5 계정 정지 (금지)
    ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>'
  };

  function icon(name, size, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  // ---------------------------------------------------------------- v1.4.0 도우미 (자켓 · 상태 배지 · 곡 분류 · 난이도 +)

  function fetchJsonAsset(path) {
    return fetch(path).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    });
  }

  /** 곡 자켓: 이미지가 없거나(오프라인·실패) 오류가 나면 유닛 색 그라디언트가 그대로 보인다. */
  function jacketHtml(songId, unitName, size) {
    var unit = L.unitOf(unitName);
    var url = L.getJacketUrl(songId);
    var cls = 'jacket' + (size ? ' jacket-' + size : '');
    var style = 'background:linear-gradient(135deg,' + rgba(unit.color, 0.7) + ',' + rgba(unit.color, 0.22) + ')';                
    var img = url ? '<img class="jacket-img" src="' + esc(url) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">' : '';
    return '<span class="' + cls + '" aria-hidden="true" style="' + style + '"><span class="jacket-note">♪</span>' + img + '</span>';
  }

  /** 상태 배지 글자: AP / FC / CL / 미클리어 */
  function statusShortLabel(status) {
    if (status === 'AP') return 'AP';
    if (status === 'FC') return 'FC';
    if (status === 'CLEAR') return 'CL';
    return L.statusLabel(status) || '';
  }

  /** 큰 상태 배지 (AP / FC / CL / 미클리어). size: 'sm' | 'md' | 'lg' */
  function statusPillHtml(status, size, extraClass) {
    var st = L.statusFromName(status);
    var cls = 'badge status-pill st-' + st + (size === 'lg' ? ' status-pill-lg' : '') + (size === 'sm' ? ' status-pill-sm' : '') + (extraClass ? ' ' + extraClass : '');
    return '<span class="' + cls + '">' + esc(statusShortLabel(st)) + '</span>';
  }

  /** 곡 분류 배지 (하코 / 공모전 / 원곡). 확인되지 않은 곡은 배지를 생략한다. */
  function originBadgeHtml(songId) {
    var tag = L.songOriginTag(songId);
    if (!tag) return '';
    var info = L.originTagInfo(tag);
    var title = info ? info.fullLabel : '';
    return '<span class="origin-badge origin-' + tag + '" title="' + esc(title) + '">' + esc(info ? info.label : tag) + '</span>';
  }

  /** v1.2.0 일섭 전용 곡(jp_N) 배지 */
  function jpOnlyBadgeHtml(songId) {
    if (!L.isJpSongId(songId)) return '';
    return '<span class="jp-only-badge" title="일섭에만 있는 곡 (한섭 미출시)">' + esc(L.JP_ONLY_BADGE) + '</span>';
  }

  /** 지금 곡 기록 화면의 레벨 기준: 한섭 필터면 한섭 공식 레벨(krLevel), 그 밖에는 일섭 최신 패치 레벨(jpLevel + jpIsPlus) */
  function currentChartBasis() {
    return L.basisForServerFilter(ui.songs.server);
  }

  /** 난이도 표기 (기준별: 한섭 34 · 일섭 33+) */
  function levelText(songId, difficulty, level, basis) {
    return L.chartBasisLabel(songId, difficulty, level, basis === undefined ? currentChartBasis() : basis);
  }

  function formatLevelPlus(v) {
    if (typeof v !== 'number' || !isFinite(v)) return '';
    return (Math.floor(v) === v) ? String(v) : v.toFixed(1);
  }

  var cachedCatalogLevels = {};
  var cachedCatalogLevelsSrc = null;

  /**
   * 기준(basis)별 곡→채보 공식 정수 레벨 표.
   *   일섭 기준(기본) = jpLevel(없으면 한섭 전용 곡은 krLevel · jpIsPlus 는 거병·문어에 안 쓰고 정수만)
   *   한섭 기준 = krLevel (일섭 전용 곡은 빈 행 → 계산·서열표에서 제외)
   */
  function catalogLevelMap(basis) {
    var b = L.normalizeChartServer(basis === undefined ? currentChartBasis() : basis);
    var fromLevels = L.buildBasisLevelMap(b);
    if (fromLevels) return fromLevels;
    // 채보별 레벨표가 없을 때(구 데이터 호환): 카탈로그 채보 레벨을 그대로 쓴다
    if (!catalog) return null;
    if (cachedCatalogLevelsSrc !== catalog) { cachedCatalogLevels = {}; cachedCatalogLevelsSrc = catalog; }
    if (cachedCatalogLevels[b]) return cachedCatalogLevels[b];
    var map = {};
    for (var i = 0; i < catalog.length; i++) {
      var c = catalog[i];
      var m = {};
      for (var d = 0; d < L.DIFFICULTY_NAMES.length; d++) {
        var diff = L.DIFFICULTY_NAMES[d];
        var rec = c.records ? c.records[diff] : null;
        if (rec && rec.level > 0) m[diff] = rec.level;
      }
      map[c.id] = m;
    }
    cachedCatalogLevels[b] = map;
    return map;
  }

  function currentRating() {
    var basis = currentChartBasis();
    return L.computeRating(data.songs, { levels: catalogLevelMap(basis), basis: basis });
  }

  // ---------------------------------------------------------------- 상태

  var data = L.defaultData();
  var catalog = null;        // 메모리에 올려 둔 한섭 전곡 DB (parseCatalog 결과)
  var booting = true;        // 첫 실행 시 카탈로그를 내려받는 중인지
  var catalogError = false;  // 카탈로그를 내려받지 못했는지

  var ui = {
    tab: 'songs',
    renderedTab: null,
    settingsMessage: '',
    scrollTops: { songs: 0, stats: 0, future: 0, community: 0, settings: 0, account: 0, inquiries: 0 },
    // v1.5.5 통계 탭 보기: 요약 | 서열표 (v1.2.2 미래시 독립 탭으로 분리)
    stats: {
      view: 'summary',
      tierDiff: 'MASTER',
      tierFilter: 'ALL'
    },
    // v1.2.2 미래시 독립 탭 — 이벤트 | 뽑기·복각 | 곡 · 이벤트 필터(전체/한섭 예정/일섭 예상) · 이벤트 유형 필터(v1.2.3: 전체/하코/혼합/월드 링크) · 뽑기 필터(전체/복각·재등장/한정·페스/생일/통상) · v1.2.4 카드 일러스트 보기(각전/각후/둘 다)
    future: {
      view: 'events',
      eventFilter: 'all',
      focusFilter: 'all',
      gachaFilter: 'all',
      pickupView: 'both'
    },
    friends: {
      listLoaded: false,
      listLoading: false,
      listError: '',
      list: [],
      searchCode: '',
      searchBusy: false,
      searchError: '',
      searchInfo: '',
      busy: false,
      cardMessage: '',
      cardError: false,
      syncing: false,
      authMode: 'signin',
      authBusy: false,
      authMessage: '',
      authError: false,
      authUsername: '',
      authEmail: '',
      keepLoggedIn: true
    },
    community: {
      loaded: false,
      loading: false,
      error: '',
      posts: [],
      category: null,
      segment: 'board'
    },
    // v1.1.4 원격 점검 모드 (siteConfig/status)
    maintenance: {
      status: (L.defaultSiteStatus ? L.defaultSiteStatus() : { maintenance: false, message: '', eta: '', updatedAt: '', updatedBy: '' }),
      loading: false,
      checked: false,
      recheckMessage: '',
      draftMessage: '',
      draftEta: '',
      draftDirty: false,
      busy: false,
      cardMessage: '',
      cardError: false
    },
    // v1.1.5 계정 정지 (accountBans/{uid}) — 커뮤니티 쓰기 · 공개 활동만 차단 (곡 기록·통계는 그대로)
    ban: {
      status: null,
      loading: false,
      checked: false,
      recheckMessage: '',
      targets: {}
    },
    // v1.5.1 관리자 전용 문의 탭 (isAdmin 일 때만)
    inquiries: {
      loaded: false,
      loading: false,
      error: '',
      list: [],
      filter: 'all'
    },
    // v1.1: 관리자 문의 탭 내부 `문의 | 신고` 세그먼트 · 게시물/프로필 신고 목록
    inboxView: 'inquiries',
    reports: {
      loaded: false,
      loading: false,
      error: '',
      list: [],
      filter: 'all'
    },
    // v1.1 알림창: 읽은 알림 ID(localStorage) · 내 문의 목록(알림용) · 알림 목록 캐시
    notify: {
      readIds: [],
      myInquiries: [],
      items: [],
      loaded: false
    },
    songs: {
      query: '',
      unit: null,
      difficulty: null,
      status: null,
      favoriteOnly: false,
      minLevel: null,
      maxLevel: null,
      // v1.2.0 서버 필터: 전체('all', 기본 · 일섭 최신 패치 레벨로 표시) | 한섭('kr' · 한섭 공식 레벨) | 일섭('jp' · 일섭 기준 전곡)
      server: 'all',
      sort: 'RECENT',
      limit: CHUNK
    },
    filtered: []
  };

  // ---------------------------------------------------------------- 색 계산 (Android Theme.kt 이식)

  function hexToRgb(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
  }
  function rgbToHex(r, g, b) {
    function part(v) {
      var s = Math.max(0, Math.min(255, Math.round(v))).toString(16);
      return s.length < 2 ? '0' + s : s;
    }
    return ('#' + part(r) + part(g) + part(b)).toUpperCase();
  }
  function lerpColor(a, b, t) {
    var A = hexToRgb(a), B = hexToRgb(b);
    return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
  }
  function rgba(hex, alpha) {
    var c = hexToRgb(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + alpha + ')';
  }
  function luminance(hex) {
    var c = hexToRgb(hex).map(function (v) {
      var s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  /** 다크/라이트 팔레트 (Android buildPalette 와 같은 계산). */
  function buildPalette(dark, theme) {
    if (dark) {
      var bg = theme.deep;
      return {
        dark: true,
        bg: bg,
        surface: lerpColor(bg, '#FFFFFF', 0.055),
        card: lerpColor(bg, '#FFFFFF', 0.08),
        ink: '#EAF3FF',
        sub: lerpColor(bg, '#FFFFFF', 0.62),
        line: lerpColor(bg, '#FFFFFF', 0.17),
        hi: theme.accentSoft,
        hiSoft: rgba(theme.accent, 0.24),
        onHi: '#07121E',
        track: lerpColor(bg, '#FFFFFF', 0.13)
      };
    }
    var accent = theme.accent;
    return {
      dark: false,
      bg: lerpColor('#FFFFFF', accent, 0.06),
      surface: '#FFFFFF',
      card: '#FFFFFF',
      ink: '#10203A',
      sub: '#566B85',
      line: lerpColor(theme.deep, '#FFFFFF', 0.84),
      hi: accent,
      hiSoft: rgba(accent, 0.16),
      onHi: luminance(accent) > 0.38 ? '#10203A' : '#FFFFFF',
      track: lerpColor(theme.deep, '#FFFFFF', 0.9)
    };
  }

  var DIFF_COLORS = {
    dark: { EASY: '#4ADE80', NORMAL: '#5AB0FF', HARD: '#FFC04D', EXPERT: '#FF6B85', MASTER: '#C08BFF', APPEND: '#FF7BC0' },
    light: { EASY: '#1E9E55', NORMAL: '#1F7AD1', HARD: '#C77A00', EXPERT: '#D9304F', MASTER: '#7E3FC7', APPEND: '#D6398D' }
  };
  var STATUS_COLORS = {
    dark: { AP: '#FFD24D', FC: '#FF7BD5', CLEAR: '#5AD68A' },
    light: { AP: '#B8860B', FC: '#C2359B', CLEAR: '#1F9E5A' }
  };

  function resolveDark() {
    var mode = data.settings.appearance;
    if (mode === 'DARK') return true;
    if (mode === 'LIGHT') return false;
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  /** 유닛 테마 · 화면 모드에 맞춰 :root CSS 변수를 바꾼다. */
  function applyTheme() {
    var theme = L.themeFor(data.settings.themeUnit);
    var dark = resolveDark();
    var p = buildPalette(dark, theme);
    var root = document.documentElement;
    var diff = DIFF_COLORS[dark ? 'dark' : 'light'];
    var st = STATUS_COLORS[dark ? 'dark' : 'light'];

    var vars = {
      '--bg': p.bg,
      '--surface': p.surface,
      '--card': p.card,
      '--ink': p.ink,
      '--sub': p.sub,
      '--line': p.line,
      '--hi': p.hi,
      '--hi-soft': p.hiSoft,
      '--hi-end': rgba(p.hi, 0.8),
      '--on-hi': p.onHi,
      '--track': p.track,
      '--sub-45': rgba(p.sub, 0.45),
      '--accent': theme.accent,
      '--accent-soft': theme.accentSoft,
      '--deep': theme.deep,
      '--g1': theme.gradient[0],
      '--g2': theme.gradient[1],
      '--g3': theme.gradient[2],
      '--danger': dark ? '#FF6B6B' : '#D9304F',
      '--st-ap': st.AP,
      '--st-fc': st.FC,
      '--st-clear': st.CLEAR,
      '--st-none': p.sub,
      '--st-ap-bg': rgba(st.AP, 0.18),
      '--st-fc-bg': rgba(st.FC, 0.18),
      '--st-clear-bg': rgba(st.CLEAR, 0.18),
      '--st-none-bg': rgba(p.sub, 0.18)
    };
    L.DIFFICULTY_NAMES.forEach(function (name) {
      var key = name.toLowerCase();
      vars['--diff-' + key] = diff[name];
      vars['--diff-' + key + '-bg'] = rgba(diff[name], 0.18);
    });
    Object.keys(vars).forEach(function (k) { root.style.setProperty(k, vars[k]); });
    root.dataset.theme = dark ? 'dark' : 'light';

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? theme.deep : p.bg);
    var bar = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (bar) bar.setAttribute('content', dark ? 'black-translucent' : 'default');
  }

  // ---------------------------------------------------------------- 저장소 (localStorage) · v1.1.9 계정별 슬롯
  // 계정별 로컬 저장소 슬롯 — guest · uid:<uid> 로 기록을 분리한다.
  //   · 활성 슬롯 : logic.ownerSlotKey(storageOwner)  ('sekai_data_slot_guest_v1' · 'sekai_data_slot_uid_<uid>_v1')
  //   · owner-uid('sekai_data_owner_v1') : 지금 data 가 어느 계정 것인지 ('guest' | 'uid:<uid>')
  //   · 예전 단일 키('sekai_data') : 지금 활성 계정 데이터를 그대로 미러링만 한다 (구버전 · 백업 도구 호환 · 읽기는 owner-uid 가 없을 때 마이그레이션 전용)

  var storageOwner = 'guest';   // 지금 data 의 소유자 토큰 ('guest' | 'uid:<uid>')
  var storageReady = false;     // boot 에서 슬롯 저장소를 연 뒤 true
  var autoPullDoneKey = '';     // 이 페이지 세션에서 서버 기록 자동 확인을 마친 uid|owner
  var autoPullBusy = false;     // 서버 기록 자동 불러오기 진행 중

  function loadFromStorage() {
    try {
      var raw = window.localStorage.getItem(L.STORAGE_KEY);
      if (!raw) return null;
      return L.parseStored(raw);
    } catch (e) {
      return null;
    }
  }

  function saveToStorage() {
    try {
      if (storageReady) L.writeSlot(window.localStorage, storageOwner, data);
      // 구버전 호환 미러 — 지금 활성 계정의 데이터만 쓴다 (계정 전환 시 항상 새 소유자 데이터로 덮어쓴다)
      window.localStorage.setItem(L.STORAGE_KEY, L.serializeForStorage(data));
    } catch (e) {
      showToast('브라우저 저장 공간을 쓸 수 없어 이번 세션에만 유지돼요.\n설정에서 JSON 백업을 꼭 내보내 주세요.');
    }
  }

  /** 모든 데이터 변경은 여기로: 저장 후 data 를 바꾼다. */
  function commit(newData) {
    data = newData;
    saveToStorage();
  }

  /** v1.1.9 새 계정의 깨끗한 기본 데이터 — 기록 0 · 최근 플레이 0 · 기본 곡 목록(카탈로그가 이미 있으면 즉시 채운다) */
  function buildEmptyAccountData() {
    return L.emptyAccountData(catalog);
  }

  /** v1.1.9 지금 로그인돼 있는(또는 복원될) 계정의 소유자 토큰 — SDK 없이 저장 메타(+이 탭 세션) 기준 */
  function desiredOwnerAtBoot() {
    var user = currentAuthUser();
    return L.ownerTokenFromUid(user && user.uid ? user.uid : '');
  }

  /** v1.1.9 계정별 메모리 캐시 초기화 — 공유 카드 · 알림 · 관리자 문의/신고 · 정지 배너 · 자동 동기화 예약 */
  function resetAccountScopedMemory() {
    if (cloudSyncTimer) { clearTimeout(cloudSyncTimer); cloudSyncTimer = null; }
    ui.friends.busy = false;
    ui.friends.syncing = false;
    ui.friends.cardMessage = '';
    ui.friends.cardError = false;
    ui.friends.authMessage = '';
    ui.friends.authError = false;
    ui.friends.authUsername = '';
    ui.friends.authEmail = '';
    ui.friends.authBusy = false;
    ui.friends.listLoaded = false;
    ui.inquiries = { loaded: false, loading: false, error: '', list: [], filter: 'all' };
    ui.reports = { loaded: false, loading: false, error: '', list: [], filter: 'all' };
    ui.inboxView = 'inquiries';
    ui.notify.myInquiries = [];
    ui.notify.items = [];
    ui.notify.loaded = false;
    ui.ban = { status: null, loading: false, checked: false, recheckMessage: '', targets: {} };
    autoPullDoneKey = '';
    autoPullBusy = false;
  }

  /** v1.1.9 계정 전환 뒤 화면 전체를 다시 그린다 (곡 목록 · 통계 · 서열표 · 설정 공유 카드 · 열린 모달까지) */
  function refreshAfterAccountDataChange() {
    if (typeof document === 'undefined' || !document || typeof document.getElementById !== 'function') return;
    if (!document.getElementById('screen')) return;
    applyTheme();
    if (detailEntry && detailEntry.refresh) detailEntry.refresh();
    renderTab();
    refreshNotifyBell();
    syncBanUi();
    syncMaintenanceUi();
  }

  /**
   * v1.1.9 계정 전환 — prevOwner !== nextOwner 일 때만:
   *   1) 현재 data 를 slot(prevOwner) 에 보존  2) slot(nextOwner) 로드(없으면 깨끗한 기본 카탈로그)
   *   3) owner-uid = nextOwner · 화면 전체 즉시 갱신
   */
  function switchAccountData(prevOwner, nextOwner) {
    if (!storageReady) return false;
    var prev = L.normalizeOwnerToken(prevOwner);
    var next = L.normalizeOwnerToken(nextOwner);
    if (prev === next) return false;
    var res = L.switchOwnerSlots(window.localStorage, prev, next, data);
    storageOwner = next;
    data = (res && res.data) || buildEmptyAccountData();
    saveToStorage();
    resetAccountScopedMemory();
    if (data.catalogVersion < L.CATALOG_VERSION) ensureCatalogForCurrentAccount();
    refreshAfterAccountDataChange();
    return true;
  }

  /** v1.1.9 새 계정 데이터에 기본 곡 목록이 아직 없으면(카탈로그 미로딩) 지금 받아 채운다. */
  function ensureCatalogForCurrentAccount() {
    if (!data || data.catalogVersion >= L.CATALOG_VERSION) return;
    if (catalog && catalog.length) {
      data = L.syncCatalog(data, catalog).data;
      saveToStorage();
      return;
    }
    fetchCatalog().then(function (c) {
      setCatalogInMemory(c);
      if (!data || data.catalogVersion >= L.CATALOG_VERSION) return;
      data = L.syncCatalog(data, c).data;
      saveToStorage();
      refreshAfterAccountDataChange();
    }, function () { /* 오프라인 — 다음 실행 때 boot 가 다시 채운다 */ });
  }

  /**
   * v1.1.9 cloud.js 가 알려 주는 계정 전환 처리 (로그인 · 가입 · 세션 복원 · 관리자 2차 비번 통과 · 로그아웃 · 세션 만료).
   *   · 다른 계정이면 switchAccountData(prev, next) 로 즉시 데이터를 격리 · 전환
   *   · 로그인된 계정이면 비동기로 profiles/{uid} 서버 기록을 자동 확인 (더 최신이거나 로컬이 비면 자동 적용)
   */
  function handleCloudAccountChange(info) {
    if (!storageReady) return;
    var uid = String((info && info.uid) || '');
    var nextOwner = L.ownerTokenFromUid(uid);
    if (nextOwner !== storageOwner) switchAccountData(storageOwner, nextOwner);
    if (uid) autoPullMyProfileFromCloud();
  }

  /**
   * v1.1.9 로그인 · 세션 복원 뒤 서버 profiles/{uid} 를 비동기로 자동 확인한다.
   *   · 로컬 slot(uid) 이 비어 있거나 · 서버 updatedAt 이 로컬의 마지막 동기화 시각보다 최신이면 서버 기록을 적용하고 다시 그린다
   *   · 페이지 세션에서 같은 계정은 한 번만 확인 (실패하면 다음 기회에 다시 시도)
   *   · 관리자 2차 비밀번호 미통과 · 로그아웃 상태면 아무것도 하지 않는다
   */
  function autoPullMyProfileFromCloud() {
    if (!storageReady) return Promise.resolve(null);
    if (!cloudAvailable() || typeof window.SekaiCloud.fetchMyProfile !== 'function') return Promise.resolve(null);
    var user = currentAuthUser();
    if (!user || !user.uid) return Promise.resolve(null);
    var uid = user.uid;
    var owner = storageOwner;
    var key = uid + '|' + owner;
    if (autoPullDoneKey === key || autoPullBusy) return Promise.resolve(null);
    autoPullDoneKey = key;
    autoPullBusy = true;
    return window.SekaiCloud.fetchMyProfile().then(function (profile) {
      autoPullBusy = false;
      // 그 사이 로그아웃 · 다른 계정 로그인이 일어났으면 무시
      var nowUser = currentAuthUser();
      if (!nowUser || nowUser.uid !== uid || storageOwner !== owner) return null;
      if (!profile) return null;
      var local = { recordCount: L.recordedChartCount((data && data.songs) || []), lastSyncedAt: L.readOwnerSyncTime(window.localStorage, owner) };
      var remote = { recordCount: (profile.records || []).length, updatedAt: profile.updatedAt };
      if (!L.shouldApplyRemoteProfile(local, remote)) return null;
      applyRemoteProfileAuto(profile, uid, owner);
      return profile;
    }, function () {
      autoPullBusy = false;
      if (autoPullDoneKey === key) autoPullDoneKey = ''; // 실패(오프라인 등) → 다음 기회에 다시 시도
      return null;
    });
  }

  /** v1.1.9 서버 profiles/{uid} 를 로컬에 자동 적용한다 (수동 `서버 기록 불러오기` 와 같은 importSharedProfile 사용). */
  function applyRemoteProfileAuto(profile, uid, owner) {
    var imported = L.importSharedProfile(data, profile);
    commit(imported.data);
    refreshPhotoEditors();
    var meta = cloudMeta();
    window.SekaiCloud.patchMeta({
      shareCode: profile.shareCode || meta.shareCode,
      shared: true,
      isPublic: profile.isPublic,
      lastSyncedAt: profile.updatedAt || Date.now(),
      uid: profile.uid || uid
    });
    L.writeOwnerSyncTime(window.localStorage, owner, profile.updatedAt || Date.now());
    ui.friends.listLoaded = false;
    refreshAfterAccountDataChange();
    showToast(L.remoteLoadedMessage(imported.applied));
  }

  // ---------------------------------------------------------------- 토스트

  function showToast(text) {
    var root = $('toast-root');
    if (!root) return;
    var node = document.createElement('div');
    node.className = 'toast';
    node.textContent = text;
    root.appendChild(node);
    setTimeout(function () {
      if (node.parentNode) node.parentNode.removeChild(node);
    }, 2800);
  }

  // ---------------------------------------------------------------- 모달 · 시트 관리 (뒤로 가기 대응)

  var modals = [];
  var modalSentinel = false;
  var modalSyncSuspended = false;
  var detailEntry = null;

  function syncModalHistory() {
    if (modalSyncSuspended) return;
    try {
      if (modals.length > 0 && !modalSentinel) {
        window.history.pushState({ sekaiModal: true }, '');
        modalSentinel = true;
      } else if (modals.length === 0 && modalSentinel) {
        // v1.1: 프로그램으로 모달을 닫을 때 history.back() 을 부르면 비동기 popstate 가 나중에 도착해
        // 바로 이어서 연 다른 모달(알림 → 게시글 상세 · 신고 → 원본 글 보기 등)까지 닫아 버린다.
        // 대신 현재 기록의 표시만 지워 다음 모달이 정상적으로 열려 있게 한다.
        modalSentinel = false;
        window.history.replaceState(null, '');
      }
    } catch (e) { /* history 를 못 쓰는 환경에서도 앱은 그대로 동작 */ }
  }

  window.addEventListener('popstate', function () {
    if (!modalSentinel) return;
    modalSentinel = false;
    if (modals.length > 0) closeModal(modals[modals.length - 1], true);
    syncModalHistory();
  });

  function addModal(entry) {
    var root = $('modal-root');
    root.appendChild(entry.el);
    modals.push(entry);
    document.body.classList.add('has-modal');
    syncModalHistory();
    var card = entry.el.querySelector('.modal-card, .sheet-card');
    if (card) setTimeout(function () { try { card.focus({ preventScroll: true }); } catch (e) { try { card.focus(); } catch (e2) {} } }, 30);
  }

  function closeModal(entry, fromPop) {
    var i = modals.indexOf(entry);
    if (i < 0) return;
    modals.splice(i, 1);
    if (entry.el.parentNode) entry.el.parentNode.removeChild(entry.el);
    if (modals.length === 0) document.body.classList.remove('has-modal');
    if (entry.onClose) { try { entry.onClose(); } catch (e) { /* 무시 */ } }
    if (!fromPop) syncModalHistory();
  }

  function closeTopModal() {
    if (modals.length > 0) closeModal(modals[modals.length - 1]);
  }

  function createModalLayer() {
    var layer = document.createElement('div');
    layer.className = 'modal-layer';
    layer.innerHTML = '<div class="modal-backdrop" data-modal-backdrop></div>' +
      '<div class="modal-card" role="dialog" aria-modal="true" tabindex="-1"></div>';
    return layer;
  }

  // ---------------------------------------------------------------- 확인 대화상자 · 옵션 시트

  function confirmDialog(opts) {
    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('confirm-card');
    card.innerHTML = '<div class="confirm-body"><h2 class="confirm-title">' + esc(opts.title) + '</h2><p class="confirm-message">' + esc(opts.message) + '</p></div>' +
      '<div class="modal-actions">' +
        '<button type="button" class="btn-outline" data-action="confirm-dismiss">' + esc(opts.dismissLabel || '취소') + '</button>' +
        '<button type="button" class="' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" data-action="confirm-ok">' + esc(opts.confirmLabel || '확인') + '</button>' +
      '</div>';
    var entry = { el: layer, type: 'modal', onClose: opts.onClose || null };
    card.addEventListener('click', function (e) {
      var a = e.target.closest('[data-action]');
      if (!a) return;
      if (a.dataset.action === 'confirm-dismiss') {
        closeModal(entry);
      } else if (a.dataset.action === 'confirm-ok') {
        closeModal(entry);
        if (opts.onConfirm) opts.onConfirm();
      }
    });
    addModal(entry);
    return entry;
  }

  function openOptionSheet(opts) {
    var layer = document.createElement('div');
    layer.className = 'sheet-layer';
    layer.innerHTML = '<div class="modal-backdrop" data-sheet-backdrop></div>' +
      '<div class="sheet-card" role="dialog" aria-modal="true" tabindex="-1" aria-label="' + esc(opts.title) + '">' +
        '<div class="sheet-title">' + esc(opts.title) + '</div>' +
        '<div class="sheet-options" role="listbox">' +
          opts.options.map(function (o) {
            var sel = o.value === opts.selected;
            return '<button type="button" class="sheet-option' + (sel ? ' is-selected' : '') + '" role="option" aria-selected="' + sel + '" data-value="' + esc(o.value) + '">' +
              (o.color ? '<span class="unit-dot" style="background:' + o.color + '"></span>' : '') +
              '<span class="sheet-option-label">' + esc(o.label) + '</span>' + (sel ? icon('check', 18) : '') +
            '</button>';
          }).join('') +
        '</div>' +
        '<button type="button" class="btn-outline sheet-cancel" data-sheet-cancel>닫기</button>' +
      '</div>';
    var entry = { el: layer, type: 'sheet' };
    layer.addEventListener('click', function (e) {
      var t = e.target;
      if ((t.closest && t.closest('[data-sheet-cancel]')) || (t.hasAttribute && t.hasAttribute('data-sheet-backdrop'))) {
        closeModal(entry);
        return;
      }
      var btn = t.closest ? t.closest('.sheet-option') : null;
      if (!btn) return;
      var val = btn.dataset.value;
      closeModal(entry);
      if (opts.onPick) opts.onPick(val === '' ? null : val);
    });
    addModal(entry);
    var selEl = layer.querySelector('.sheet-option.is-selected');
    if (selEl) setTimeout(function () { try { selEl.scrollIntoView({ block: 'nearest' }); } catch (e) {} }, 30);
    return entry;
  }

  function unitOptionLabel(u) {
    return u.shortLabel === u.label ? u.label : u.shortLabel + ' · ' + u.label;
  }

  function openUnitSheet() {
    openOptionSheet({
      title: '유닛 필터',
      options: [{ value: '', label: '전체 유닛' }].concat(L.UNITS.map(function (u) { return { value: u.name, label: unitOptionLabel(u), color: u.color }; })),
      selected: ui.songs.unit || '',
      onPick: function (v) { ui.songs.unit = v || null; applyFilterChange(); }
    });
  }

  function openDifficultySheet() {
    openOptionSheet({
      title: '난이도 필터',
      options: [{ value: '', label: '전체 난이도' }].concat(L.DIFFICULTIES.map(function (d) { return { value: d.name, label: d.label }; })),
      selected: ui.songs.difficulty || '',
      onPick: function (v) { ui.songs.difficulty = v || null; applyFilterChange(); }
    });
  }

  function openStatusSheet() {
    openOptionSheet({
      title: '상태 필터',
      options: [{ value: '', label: '전체 상태' }].concat(L.STATUSES.map(function (s) { return { value: s.name, label: s.label }; })),
      selected: ui.songs.status || '',
      onPick: function (v) { ui.songs.status = v || null; applyFilterChange(); }
    });
  }

  function openSortSheet() {
    openOptionSheet({
      title: '정렬',
      options: L.SORTS.map(function (s) { return { value: s.name, label: s.label }; }),
      selected: ui.songs.sort,
      onPick: function (v) { ui.songs.sort = v || 'RECENT'; applyFilterChange(); }
    });
  }

  // ---------------------------------------------------------------- 곡 기록 화면

  function findSong(id) {
    for (var i = 0; i < data.songs.length; i++) if (data.songs[i].id === id) return data.songs[i];
    return null;
  }

  function recomputeFiltered() {
    ui.filtered = L.filterSongs(data.songs, ui.songs);
  }

  function serverChipsHtml() {
    var server = L.normalizeSongServerFilter(ui.songs.server);
    return L.SONG_SERVER_FILTERS.map(function (f) {
      var on = server === f.name;
      return '<button type="button" class="chip server-chip server-chip-' + f.name + (on ? ' selected' : '') + '" data-action="pick-server" data-server="' + f.name + '" aria-pressed="' + on + '">' + esc(f.label) + '</button>';
    }).join('');
  }

  /** 지금 선택한 서버 필터에 따른 난이도 표시 기준 안내 */
  function basisNoteText() {
    var server = L.normalizeSongServerFilter(ui.songs.server);
    if (server === 'kr') return '난이도 표시: 한섭 공식 레벨 · 한섭 곡만 보여요';
    if (server === 'jp') return '난이도 표시: 일섭 최신 난이도 패치 레벨(+ 포함) · 일섭 기준 전곡';
    return '난이도 표시: 일섭 최신 난이도 패치 레벨(+ 포함) · 일섭 전용 곡 포함';
  }

  function filterChipsHtml() {
    var s = ui.songs;
    var unitLabel = s.unit ? L.unitOf(s.unit).shortLabel : '유닛 전체';
    var diffLabel = s.difficulty || '난이도 전체';
    var statusLabel = s.status ? '상태: ' + L.statusLabel(s.status) : '상태 전체';
    var levelActive = s.minLevel != null || s.maxLevel != null;
    return '<span class="server-chip-group" role="group" aria-label="서버 필터와 난이도 기준">' + serverChipsHtml() + '</span>' +
      '<button type="button" class="chip' + (s.unit ? ' selected' : '') + '" data-action="pick-unit" aria-haspopup="dialog">' + esc(unitLabel) + icon('chevronDown', 13) + '</button>' +
      '<button type="button" class="chip' + (s.difficulty ? ' selected' : '') + '" data-action="pick-difficulty" aria-haspopup="dialog">' + esc(diffLabel) + icon('chevronDown', 13) + '</button>' +
      '<button type="button" class="chip' + (s.status ? ' selected' : '') + '" data-action="pick-status" aria-haspopup="dialog">' + esc(statusLabel) + icon('chevronDown', 13) + '</button>' +
      '<button type="button" class="chip' + (s.favoriteOnly ? ' selected' : '') + '" data-action="toggle-favonly" aria-pressed="' + s.favoriteOnly + '">★ 즐겨찾기만</button>' +
      '<button type="button" class="chip' + (levelActive ? ' selected' : '') + '" data-action="pick-level" aria-haspopup="dialog">' + esc(L.levelRangeLabel(s.minLevel, s.maxLevel)) + '</button>' +
      '<button type="button" class="chip' + (s.sort !== 'RECENT' ? ' selected' : '') + '" data-action="pick-sort" aria-haspopup="dialog">정렬: ' + esc(L.sortLabel(s.sort)) + icon('chevronDown', 13) + '</button>';
  }

  function updateChips() {
    var chipsEl = $('filterChips');
    if (!chipsEl) return;
    var sl = chipsEl.scrollLeft;
    chipsEl.innerHTML = filterChipsHtml();
    chipsEl.scrollLeft = sl;
  }

  function updateCountRow() {
    var el = $('countLabel'); var btn = $('resetFilters');
    if (!el) return;
    if (booting) { el.textContent = ''; if (btn) btn.hidden = true; return; }
    el.textContent = ui.filtered.length === data.songs.length
      ? '전체 ' + data.songs.length + '곡'
      : '검색 결과 ' + ui.filtered.length + ' / 전체 ' + data.songs.length + '곡';
    if (btn) btn.hidden = L.isDefaultFilter(ui.songs);
    var note = $('basisNote');
    if (note) note.textContent = basisNoteText();
  }

  function loadingHtml() {
    return '<div class="state-panel"><div class="spinner" aria-hidden="true"></div>' +
      '<div class="state-title">한섭 전곡 DB와 일섭 추가 곡을 불러오는 중이에요…</div>' +
      '<div class="state-desc">처음 한 번만 내려받으면, 다음부터는 인터넷 없이도 바로 열려요.</div></div>';
  }

  function catalogErrorHtml() {
    return '<div class="state-panel"><div class="state-title">한섭 전곡 DB를 불러오지 못했어요</div>' +
      '<div class="state-desc">인터넷 연결을 확인한 뒤 다시 시도해 주세요.\n이미 이 기기에 저장된 기록은 그대로 남아 있어요.</div>' +
      '<button type="button" class="btn-primary" data-action="retry-catalog">다시 시도</button></div>';
  }

  function emptyHintHtml() {
    var text = data.songs.length === 0
      ? '아직 불러온 곡이 없어요.\n설정에서 한섭 전곡 DB를 다시 동기화해 보세요.'
      : '조건에 맞는 곡이 없어요.\n검색어나 필터를 바꿔 보세요.';
    return '<div class="empty-hint" style="margin:8px 0">' + esc(text) + '</div>';
  }

  function recordStatusClass(status) { return 'st-' + status; }

  function recChipHtml(diff, rec, songId) {
    var d = L.DIFFICULTY_BY_NAME[diff];
    var statusPart = rec.status !== 'NONE' ? statusPillHtml(rec.status, 'sm', 'rec-status') : '';
    var lv = rec.level > 0 ? levelText(songId, diff, rec.level) : '-';
    return '<span class="rec-chip"><span class="rec-diff diff-' + diff + '">' + esc(d.label) + '</span>' +
      '<span class="rec-level">' + esc(lv) + '</span>' + statusPart + '</span>';
  }

  function songCardHtml(song) {
    var unit = L.unitOf(song.unit);
    var recorded = L.songRecordedDifficulties(song);
    var body;
    if (recorded.length === 0) {
      body = '<div class="song-empty">아직 기록이 없어요 · 탭해서 채보 기록 추가</div>';
    } else {
      body = '<div class="chip-row wrap rec-chips">' + recorded.map(function (d) { return recChipHtml(d, song.records[d], song.id); }).join('') + '</div>';
    }
    return '<article class="song-card" data-song-id="' + esc(song.id) + '" data-action="open-detail" tabindex="0" role="button" aria-label="' + esc(song.title) + ' 상세 보기">' +
      '<div class="song-top">' +
        jacketHtml(song.id, song.unit, 'sm') +
        '<div class="song-info">' +
          '<div class="song-title-row"><span class="song-title">' + esc(song.title) + '</span>' + originBadgeHtml(song.id) + jpOnlyBadgeHtml(song.id) + (song.isSample ? '<span class="sample-badge">샘플</span>' : '') + '</div>' +
          (song.altTitle ? '<div class="song-alt">' + esc(song.altTitle) + '</div>' : '') +
          '<div class="song-meta"><span class="unit-dot" style="background:' + unit.color + '"></span><span class="song-sub">' + esc(unit.label) + (song.artist ? ' · ' + esc(song.artist) : '') + '</span></div>' +
        '</div>' +
        '<button type="button" class="icon-btn star-btn' + (song.favorite ? ' is-fav' : '') + '" data-action="toggle-fav" aria-label="' + (song.favorite ? '즐겨찾기 해제' : '즐겨찾기 추가') + '" aria-pressed="' + song.favorite + '">' + (song.favorite ? icon('star', 21) : icon('starOutline', 21)) + '</button>' +
      '</div>' +
      body +
    '</article>';
  }

  function findCardEl(songId) {
    var listEl = $('songList');
    if (!listEl) return null;
    var cards = listEl.children;
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].dataset && cards[i].dataset.songId === songId) return cards[i];
    }
    return null;
  }

  var footerObserver = null;

  function disconnectObserver() {
    if (footerObserver) {
      footerObserver.disconnect();
      footerObserver = null;
    }
  }

  function observeFooter() {
    if (!('IntersectionObserver' in window)) return;
    disconnectObserver();
    var root = $('songScroll');
    var target = $('listFooter');
    if (!root || !target) return;
    footerObserver = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) if (entries[i].isIntersecting) { loadMore(); break; }
    }, { root: root, rootMargin: '600px 0px' });
    footerObserver.observe(target);
  }

  function renderFooter() {
    var footerEl = $('listFooter');
    if (!footerEl) return;
    var remaining = ui.filtered.length - ui.songs.limit;
    if (remaining <= 0) {
      footerEl.innerHTML = '<div class="list-end">전체 ' + L.formatNumber(ui.filtered.length) + '곡을 다 불러왔어요</div>';
      disconnectObserver();
      return;
    }
    footerEl.innerHTML = '<button type="button" class="btn-outline load-more" data-action="load-more">더 보기 (' + L.formatNumber(remaining) + '곡 남음)</button>';
    observeFooter();
  }

  function renderSongList() {
    var listEl = $('songList');
    var footerEl = $('listFooter');
    if (!listEl) return;
    disconnectObserver();
    if (booting) { listEl.innerHTML = loadingHtml(); if (footerEl) footerEl.innerHTML = ''; return; }
    if (catalogError && data.songs.length === 0) { listEl.innerHTML = catalogErrorHtml(); if (footerEl) footerEl.innerHTML = ''; return; }
    var total = ui.filtered.length;
    if (total === 0) {
      listEl.innerHTML = emptyHintHtml();
      if (footerEl) footerEl.innerHTML = '';
      return;
    }
    var end = Math.min(total, ui.songs.limit);
    var html = '';
    for (var i = 0; i < end; i++) html += songCardHtml(ui.filtered[i]);
    listEl.innerHTML = html;
    renderFooter();
  }

  function loadMore() {
    if (booting || ui.songs.limit >= ui.filtered.length) return;
    var listEl = $('songList');
    if (!listEl) return;
    var start = listEl.querySelectorAll('.song-card').length;
    if (start === 0) return;
    ui.songs.limit = Math.min(ui.filtered.length, ui.songs.limit + CHUNK);
    var end = Math.min(ui.filtered.length, ui.songs.limit);
    if (end <= start) return;
    var html = '';
    for (var i = start; i < end; i++) html += songCardHtml(ui.filtered[i]);
    listEl.insertAdjacentHTML('beforeend', html);
    renderFooter();
  }

  /** 필터·검색어가 바뀌었을 때: 목록을 처음부터 다시 그린다. */
  function applyFilterChange() {
    ui.songs.limit = CHUNK;
    updateChips();
    recomputeFiltered();
    renderSongList();
    updateCountRow();
    ui.scrollTops.songs = 0;
    var sc = $('songScroll');
    if (sc) sc.scrollTop = 0;
  }

  function resetFilters() {
    ui.songs.query = '';
    ui.songs.unit = null;
    ui.songs.difficulty = null;
    ui.songs.status = null;
    ui.songs.favoriteOnly = false;
    ui.songs.minLevel = null;
    ui.songs.maxLevel = null;
    ui.songs.server = 'all';
    ui.songs.sort = 'RECENT';
    var input = $('searchInput');
    if (input) input.value = '';
    var clear = $('searchClear');
    if (clear) clear.hidden = true;
    applyFilterChange();
  }

  var searchTimer = null;

  function bindSearch() {
    var input = $('searchInput');
    var clear = $('searchClear');
    if (!input) return;
    var commitQuery = function () {
      ui.songs.query = input.value.slice(0, 40);
      if (clear) clear.hidden = !input.value;
      applyFilterChange();
    };
    input.addEventListener('input', function () {
      ui.songs.query = input.value.slice(0, 40);
      if (clear) clear.hidden = !input.value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(commitQuery, 140);
    });
    input.addEventListener('search', function () {
      clearTimeout(searchTimer);
      commitQuery();
    });
    if (clear) clear.addEventListener('click', function () {
      input.value = '';
      clear.hidden = true;
      clearTimeout(searchTimer);
      commitQuery();
      input.focus();
    });
  }

  function renderSongsScreen() {
    var main = $('screen');
    main.innerHTML =
      '<div class="screen-col">' +
        '<header class="topbar">' +
          '<div class="title-row">' +
            '<div class="title-text"><h1 class="page-title">곡 기록</h1><p class="page-sub">프로젝트 세카이 채보 기록장</p></div>' +
          '</div>' +
          '<div class="search-box">' + icon('search', 18) +
            '<input id="searchInput" type="search" placeholder="곡명 · 원제 · 아티스트 검색" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="곡명 · 원제 · 아티스트 검색" value="' + esc(ui.songs.query) + '">' +
            '<button type="button" id="searchClear" class="search-clear" aria-label="검색어 지우기"' + (ui.songs.query ? '' : ' hidden') + '>' + icon('close', 13) + '</button>' +
          '</div>' +
          '<div class="chip-row" id="filterChips">' + filterChipsHtml() + '</div>' +
          '<div class="count-row"><span id="countLabel" class="count-label"></span><button type="button" id="resetFilters" class="text-btn" data-action="reset-filters" hidden>필터 초기화</button></div>' +
          '<div class="basis-note" id="basisNote"></div>' +
        '</header>' +
        '<div class="scroll-area" id="songScroll">' +
          '<div id="songList" class="song-list"></div>' +
          '<div id="listFooter" class="list-footer"></div>' +
        '</div>' +
      '</div>';
    bindSearch();
    recomputeFiltered();
    renderSongList();
    updateCountRow();
  }

  function toggleFavoriteSong(songId) {
    commit(L.toggleFavorite(data, songId));
    var song = findSong(songId);
    if (!song) return;
    if (ui.tab === 'songs') {
      var sc = $('songScroll');
      var top = sc ? sc.scrollTop : 0;
      recomputeFiltered();
      if (ui.songs.favoriteOnly && !song.favorite) {
        renderSongList();
        updateCountRow();
        if (sc) sc.scrollTop = top;
      } else {
        var cardEl = findCardEl(songId);
        if (cardEl && ui.filtered.length > 0) cardEl.outerHTML = songCardHtml(song);
        updateCountRow();
      }
    }
    if (detailEntry) detailEntry.refresh();
  }

  /** 난이도 기록 저장·수정·삭제처럼 곡 내용이 바뀐 뒤: 카드 한 장만 바꾸거나, 순서가 바뀌면 목록을 다시 그린다. */
  function refreshAfterSongChange(songId) {
    // v1.5.5: 통계(서열표 포함)에서 기록을 바꿨으면 통계 화면을 바로 다시 그린다 (스크롤 위치 유지)
    if (ui.tab === 'stats') {
      var statsSc = $('pageScroll');
      var statsTop = statsSc ? statsSc.scrollTop : 0;
      renderStatsScreen();
      var statsSc2 = $('pageScroll');
      if (statsSc2) statsSc2.scrollTop = statsTop;
      return;
    }
    if (ui.tab !== 'songs') return;
    var sc = $('songScroll');
    var top = sc ? sc.scrollTop : 0;
    var before = ui.filtered.map(function (s) { return s.id; });
    recomputeFiltered();
    var after = ui.filtered.map(function (s) { return s.id; });
    var same = before.length === after.length;
    if (same) {
      for (var i = 0; i < before.length; i++) if (before[i] !== after[i]) { same = false; break; }
    }
    if (!same) {
      renderSongList();
      updateCountRow();
      if (sc) sc.scrollTop = top;
      return;
    }
    var idx = after.indexOf(songId);
    var cardEl = findCardEl(songId);
    if (cardEl && idx >= 0) cardEl.outerHTML = songCardHtml(ui.filtered[idx]);
    updateCountRow();
  }

  // ---------------------------------------------------------------- 곡 상세 · 곡 편집 · 기록 편집 모달

  /** 채보의 한섭·일섭 레벨이 다를 때 둘을 나란히 보여 주는 참고 힌트 (상세 화면) */
  function levelCrossHintHtml(songId, difficulty) {
    if (!L.chartLevelInfo(songId, difficulty)) return '';
    var krOnly = !L.isJpSongId(songId) && !L.isJpAvailableSong(songId);
    if (krOnly) return '<div class="diff-level-cross">한섭 전용 곡 · 일섭 미출시</div>';
    var info = L.chartLevelInfo(songId, difficulty);
    if (!info.krLevel) return '<div class="diff-level-cross">일섭 전용 · 한섭 미출시</div>';
    var kr = String(info.krLevel);
    var jp = info.jpLevel > 0 ? (info.jpLevel + (info.jpIsPlus ? '+' : '')) : kr;
    if (kr === jp) return '';
    return '<div class="diff-level-cross">한섭 Lv ' + esc(kr) + ' · 일섭 Lv ' + esc(jp) + '</div>';
  }

  function difficultyRowHtml(d, rec, songId) {
    var hasRecord = rec && L.recIsNotEmpty(rec);
    var info;
    if (!hasRecord) {
      info = '<div class="hint">미기록 · 눌러서 기록 추가</div>';
    } else {
      var parts = [];
      if (rec.score != null) parts.push('스코어 ' + L.formatNumber(rec.score));
      var acc = L.accuracyPercent(rec);
      if (acc != null) parts.push('계산 정확도 ' + L.formatAccuracy(acc));
      if (rec.updatedAt > 0) parts.push(L.formatDate(rec.updatedAt));
      var lvLabel = rec.level > 0 ? levelText(songId, d.name, rec.level) : '';
      info = '<div class="diff-row-top"><span class="diff-level">' + (lvLabel ? 'Lv ' + esc(lvLabel) : '레벨 미입력') + '</span>' +
        statusPillHtml(rec.status, 'lg') + '</div>' +
        levelCrossHintHtml(songId, d.name) +
        (parts.length ? '<div class="diff-row-parts">' + esc(parts.join(' · ')) + '</div>' : '');
    }
    return '<button type="button" class="diff-row" data-action="detail-diff" data-diff="' + d.name + '">' +
      '<span class="diff-badge diff-' + d.name + '">' + d.label + '</span>' +
      '<span class="diff-info">' + info + '</span>' +
      icon('chevronRight', 18, 'chev') +
    '</button>';
  }

  function songDetailInner(song) {
    var unit = L.unitOf(song.unit);
    var rows = L.DIFFICULTIES.map(function (d) { return difficultyRowHtml(d, song.records ? song.records[d.name] : null, song.id); }).join('');
    var yt = L.youtubeSearchUrl(song);
    return '<div class="modal-head">' +
        '<div class="detail-title-row">' +
          jacketHtml(song.id, song.unit, 'md') +
          '<div class="detail-title-text">' +
            '<div class="song-title-row"><h2 class="detail-title">' + esc(song.title) + '</h2>' + originBadgeHtml(song.id) + jpOnlyBadgeHtml(song.id) + (song.isSample ? '<span class="sample-badge">샘플</span>' : '') + '</div>' +
            (song.altTitle ? '<div class="song-alt">' + esc(song.altTitle) + '</div>' : '') +
            '<div class="song-meta"><span class="unit-dot" style="background:' + unit.color + '"></span><span class="song-sub">' + esc(unit.label) + (song.artist ? ' · ' + esc(song.artist) : '') + '</span></div>' +
            '<a class="youtube-btn" id="songYoutubeLink" href="' + esc(yt) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(song.title) + ' YouTube에서 찾기">' + icon('play', 15) + 'YouTube에서 찾기</a>' +
          '</div>' +
          '<button type="button" class="icon-btn star-btn' + (song.favorite ? ' is-fav' : '') + '" data-action="detail-toggle-fav" aria-label="' + (song.favorite ? '즐겨찾기 해제' : '즐겨찾기 추가') + '" aria-pressed="' + song.favorite + '">' + (song.favorite ? icon('star', 21) : icon('starOutline', 21)) + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="modal-scroll">' +
        '<div class="section-label">채보 기록</div>' +
        '<p class="hint">난이도를 눌러 상태·스코어·판정을 기록하세요. 지금은 <b>' + (currentChartBasis() === 'kr' ? '한섭 공식 레벨' : '일섭 최신 난이도 패치 레벨(+ 포함)') + '</b> 기준으로 보여요.</p>' +
        '<div class="diff-list">' + rows + '</div>' +
        '<p class="hint detail-note">레벨 옆 + 표시(예: 29+)는 일섭 공식 난이도 세분화(isPlus) 기준이에요. 한섭·일섭 레벨이 다르면 난이도 아래에 <b>한섭 Lv · 일섭 Lv</b> 를 나란히 보여 줘요.</p>' +
      '</div>' +
      '<div class="modal-actions">' +
        '<button type="button" class="btn-outline" data-action="detail-edit">정보 수정</button>' +
        '<button type="button" class="btn-primary" data-action="detail-close">닫기</button>' +
      '</div>';
  }

  function openSongDetail(songId) {
    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('detail-card');
    var entry = {
      el: layer,
      type: 'modal',
      onClose: function () { if (detailEntry === entry) detailEntry = null; }
    };
    entry.refresh = function () {
      var song = findSong(songId);
      if (!song) { closeModal(entry); return; }
      var prev = card.querySelector('.modal-scroll');
      var keep = prev ? prev.scrollTop : 0;
      card.innerHTML = songDetailInner(song);
      var sc = card.querySelector('.modal-scroll');
      if (sc) sc.scrollTop = keep;
    };
    card.addEventListener('click', function (e) {
      var a = e.target.closest('[data-action]');
      if (!a) return;
      var song = findSong(songId);
      if (!song) return;
      switch (a.dataset.action) {
        case 'detail-close':
          closeModal(entry);
          break;
        case 'detail-toggle-fav':
          toggleFavoriteSong(songId);
          break;
        case 'detail-edit':
          openSongEditModal(song);
          break;
        case 'detail-diff':
          openRecordEditModal(songId, a.dataset.diff);
          break;
      }
    });
    detailEntry = entry;
    entry.refresh();
    addModal(entry);
    return entry;
  }

  function songEditInner(initial, unit, favorite) {
    var unitChips = L.UNITS.map(function (u) {
      var sel = unit === u.name;
      return '<button type="button" class="choice-chip' + (sel ? ' selected' : '') + '" data-action="pick-song-unit" data-unit="' + u.name + '" aria-pressed="' + sel + '">' + esc(u.label) + '</button>';
    }).join('');
    return '<div class="modal-scroll form-body">' +
      '<h2 class="form-title">곡 정보 수정</h2>' +
      '<label class="field-label" for="songTitleInput">곡명 (필수 · 자유롭게 한국어로 바꿔도 돼요)</label>' +
      '<input class="input" id="songTitleInput" type="text" maxlength="80" autocomplete="off" placeholder="예: 스텔라" value="' + esc(initial.title) + '">' +
      '<label class="field-label" for="songAltInput">다른 이름 / 원제 (선택)</label>' +
      '<input class="input" id="songAltInput" type="text" maxlength="80" autocomplete="off" placeholder="예: ステラ (원제·별칭)" value="' + esc(initial.altTitle) + '">' +
      '<label class="field-label" for="songArtistInput">아티스트 / 작곡가 (선택)</label>' +
      '<input class="input" id="songArtistInput" type="text" maxlength="60" autocomplete="off" placeholder="예: 진" value="' + esc(initial.artist) + '">' +
      '<div class="field-label">유닛</div>' +
      '<div class="chip-row wrap">' + unitChips + '</div>' +
      '<div class="chip-row wrap" style="margin-top:10px"><button type="button" class="choice-chip' + (favorite ? ' selected' : '') + '" id="songFavChip" data-action="toggle-song-fav" aria-pressed="' + favorite + '">' + (favorite ? '★ 즐겨찾기' : '☆ 즐겨찾기') + '</button></div>' +
      '<div class="form-message" id="formMessage" role="alert" hidden></div>' +
    '</div>' +
    '<div class="modal-actions">' +
      '<button type="button" class="btn-outline" data-action="form-cancel">취소</button>' +
      '<button type="button" class="btn-primary" data-action="song-save">저장</button>' +
    '</div>';
  }

  function openSongEditModal(initial) {
    if (!initial) return;
    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('form-card');
    var entry = { el: layer, type: 'modal' };
    var unit = initial.unit || 'LEO_NEED';
    var favorite = !!initial.favorite;

    function msg(text) {
      var el = card.querySelector('#formMessage');
      if (!el) return;
      el.textContent = text || '';
      el.hidden = !text;
    }

    card.innerHTML = songEditInner(initial, unit, favorite);
    card.addEventListener('input', function () { msg(''); });
    card.addEventListener('click', function (e) {
      var a = e.target.closest('[data-action]');
      if (!a) return;
      var action = a.dataset.action;
      if (action === 'form-cancel') { closeModal(entry); return; }
      if (action === 'pick-song-unit') {
        unit = a.dataset.unit;
        card.querySelectorAll('[data-action="pick-song-unit"]').forEach(function (b) {
          var sel = b.dataset.unit === unit;
          b.classList.toggle('selected', sel);
          b.setAttribute('aria-pressed', sel ? 'true' : 'false');
        });
        return;
      }
      if (action === 'toggle-song-fav') {
        favorite = !favorite;
        var chip = card.querySelector('#songFavChip');
        if (chip) {
          chip.classList.toggle('selected', favorite);
          chip.setAttribute('aria-pressed', favorite ? 'true' : 'false');
          chip.textContent = favorite ? '★ 즐겨찾기' : '☆ 즐겨찾기';
        }
        return;
      }
      if (action === 'song-save') {
        var title = card.querySelector('#songTitleInput').value || '';
        var altTitle = card.querySelector('#songAltInput').value || '';
        var artist = card.querySelector('#songArtistInput').value || '';
        if (title.trim() === '') { msg('곡명을 입력해 주세요.'); return; }
        var fields = { title: title, altTitle: altTitle, artist: artist, unit: unit, favorite: favorite };
        var result = L.updateSong(data, initial.id, fields);
        if (!result.ok) { msg('곡명을 입력해 주세요.'); return; }
        commit(result.data);
        closeModal(entry);
        scheduleCloudSync();
        if (detailEntry) detailEntry.refresh();
        refreshAfterSongChange(initial.id);
      }
    });
    addModal(entry);
  }

  function recordEditInner(song, difficulty, existing, status) {
    var d = L.DIFFICULTY_BY_NAME[difficulty];
    var lv = existing && existing.level > 0 ? String(existing.level) : '';
    var numStr = function (v) { return v == null ? '' : String(v); };
    var stChips = L.STATUSES.map(function (s) {
      var sel = status === s.name;
      return '<button type="button" class="choice-chip status-choice status-choice-' + s.name + (sel ? ' selected' : '') + '" data-action="pick-status-chip" data-status="' + s.name + '" aria-pressed="' + sel + '">' + esc(s.label) + '</button>';
    }).join('');
    var judge = function (label, id, value, max) {
      return '<div class="judge-field"><label class="judge-label" for="' + id + '">' + label + '</label>' +
        '<input class="input input-sm num-input" id="' + id + '" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="' + max + '" data-max="' + max + '" autocomplete="off" value="' + (value == null ? '' : value) + '"></div>';
    };
    return '<div class="modal-scroll form-body">' +
        '<h2 class="form-title">' + esc(song.title) + ' · ' + d.label + '</h2>' +
        '<label class="field-label" for="recLevel">레벨 (1–' + L.MAX_LEVEL + ')</label>' +
        '<input class="input num-input" id="recLevel" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" data-max="2" autocomplete="off" placeholder="예: 26" value="' + esc(lv) + '">' +
        '<div class="field-label">클리어 상태</div>' +
        '<div class="chip-row wrap">' + stChips + '</div>' +
        '<label class="field-label" for="recScore">스코어 (선택)</label>' +
        '<input class="input num-input" id="recScore" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="8" data-max="8" autocomplete="off" placeholder="예: 1234567" value="' + esc(numStr(existing ? existing.score : null)) + '">' +
        '<div class="field-label">판정 횟수 (선택 · 하나 이상 입력하면 자동 계산)</div>' +
        '<div class="judge-grid">' +
          judge('PERFECT', 'recPerfect', existing ? existing.perfect : null, 6) +
          judge('GREAT', 'recGreat', existing ? existing.great : null, 6) +
          judge('GOOD', 'recGood', existing ? existing.good : null, 6) +
          judge('BAD', 'recBad', existing ? existing.bad : null, 6) +
          judge('MISS', 'recMiss', existing ? existing.miss : null, 6) +
          '<div class="judge-field" aria-hidden="true"></div>' +
        '</div>' +
        '<div class="accuracy-box"><span>계산 정확도</span><strong id="accPreview">—</strong></div>' +
        '<div class="caption">계산 정확도 = (PERFECT×3 + GREAT×2 + GOOD×1) ÷ (전체 판정×3) × 100</div>' +
        '<label class="field-label" for="recMemo">플레이 메모 (선택)</label>' +
        '<textarea class="textarea" id="recMemo" rows="2" maxlength="200" placeholder="예: 후반 폭타 연습 필요">' + esc(existing && existing.memo ? existing.memo : '') + '</textarea>' +
        (existing && existing.updatedAt > 0 ? '<div class="caption">마지막 기록: ' + esc(L.formatDateTime(existing.updatedAt)) + '</div>' : '') +
        '<div class="caption">저장하면 최근 기록 타임라인에도 한 줄 남아요.</div>' +
        '<div class="form-message" id="formMessage" role="alert" hidden></div>' +
      '</div>' +
      '<div class="modal-actions">' +
        (existing ? '<button type="button" class="btn-outline" data-action="rec-delete">기록 삭제</button>' : '') +
        '<button type="button" class="btn-outline" data-action="form-cancel">취소</button>' +
        '<button type="button" class="btn-primary" data-action="rec-save">저장</button>' +
      '</div>';
  }

  function openRecordEditModal(songId, difficulty) {
    var song = findSong(songId);
    if (!song || !L.DIFFICULTY_BY_NAME[difficulty]) return;
    var initial = L.songGetRecord(song, difficulty);
    var existing = (initial && L.recIsNotEmpty(initial)) ? initial : null;
    var status = (existing && existing.status !== 'NONE') ? existing.status : 'CLEAR';

    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('form-card');
    var entry = { el: layer, type: 'modal' };

    function msg(text) {
      var el = card.querySelector('#formMessage');
      if (!el) return;
      el.textContent = text || '';
      el.hidden = !text;
    }
    function readRaw(id) {
      var el = card.querySelector('#' + id);
      return el ? el.value.trim() : '';
    }
    function readInt(id) {
      var v = readRaw(id);
      if (v === '') return null;
      return /^\d+$/.test(v) ? parseInt(v, 10) : NaN;
    }
    function updatePreview() {
      var el = card.querySelector('#accPreview');
      if (!el) return;
      var rec = { perfect: readInt('recPerfect'), great: readInt('recGreat'), good: readInt('recGood'), bad: readInt('recBad'), miss: readInt('recMiss') };
      el.textContent = L.formatAccuracy(L.accuracyPercent(rec));
    }

    card.innerHTML = recordEditInner(song, difficulty, existing, status);
    updatePreview();

    card.addEventListener('input', function (e) {
      var t = e.target;
      if (t.classList && t.classList.contains('num-input')) {
        var max = parseInt(t.getAttribute('data-max') || '6', 10);
        var digits = t.value.replace(/\D/g, '').slice(0, max);
        if (digits !== t.value) t.value = digits;
        var judgeIds = { recPerfect: 1, recGreat: 1, recGood: 1, recBad: 1, recMiss: 1 };
        if (judgeIds[t.id]) updatePreview();
      }
      msg('');
    });

    card.addEventListener('click', function (e) {
      var a = e.target.closest('[data-action]');
      if (!a) return;
      var action = a.dataset.action;
      if (action === 'form-cancel') { closeModal(entry); return; }
      if (action === 'pick-status-chip') {
        status = a.dataset.status;
        card.querySelectorAll('[data-action="pick-status-chip"]').forEach(function (b) {
          var sel = b.dataset.status === status;
          b.classList.toggle('selected', sel);
          b.setAttribute('aria-pressed', sel ? 'true' : 'false');
        });
        return;
      }
      if (action === 'rec-delete') {
        commit(L.deleteRecord(data, songId, difficulty));
        closeModal(entry);
        if (detailEntry) detailEntry.refresh();
        refreshAfterSongChange(songId);
        scheduleCloudSync();
        return;
      }
      if (action === 'rec-save') {
        var levelText = readRaw('recLevel');
        var level = /^\d+$/.test(levelText) ? parseInt(levelText, 10) : null;
        var scoreText = readRaw('recScore');
        var score = readInt('recScore');
        var perfect = readInt('recPerfect');
        var great = readInt('recGreat');
        var good = readInt('recGood');
        var bad = readInt('recBad');
        var miss = readInt('recMiss');
        var memoEl = card.querySelector('#recMemo');
        var memo = memoEl ? memoEl.value : '';
        if (level == null || level < 1 || level > L.MAX_LEVEL) { msg('레벨은 1에서 ' + L.MAX_LEVEL + ' 사이의 숫자로 입력해 주세요.'); return; }
        if (scoreText !== '' && (score == null || isNaN(score) || score < 0)) { msg('스코어는 0 이상의 숫자만 입력할 수 있어요.'); return; }
        if (perfect != null && isNaN(perfect)) { msg('PERFECT 판정은 숫자만 입력할 수 있어요.'); return; }
        if (great != null && isNaN(great)) { msg('GREAT 판정은 숫자만 입력할 수 있어요.'); return; }
        if (good != null && isNaN(good)) { msg('GOOD 판정은 숫자만 입력할 수 있어요.'); return; }
        if (bad != null && isNaN(bad)) { msg('BAD 판정은 숫자만 입력할 수 있어요.'); return; }
        if (miss != null && isNaN(miss)) { msg('MISS 판정은 숫자만 입력할 수 있어요.'); return; }
        var record = {
          level: level, status: status, score: score,
          perfect: perfect, great: great, good: good, bad: bad, miss: miss,
          memo: memo, updatedAt: Date.now()
        };
        commit(L.saveRecord(data, songId, difficulty, record));
        closeModal(entry);
        if (detailEntry) detailEntry.refresh();
        refreshAfterSongChange(songId);
        scheduleCloudSync();
      }
    });
    addModal(entry);
  }

  function openLevelFilterModal() {
    var s = ui.songs;
    var presets = [
      { label: '전체', min: null, max: null },
      { label: '1–20', min: 1, max: 20 },
      { label: '21–25', min: 21, max: 25 },
      { label: '26–28', min: 26, max: 28 },
      { label: '29–30', min: 29, max: 30 },
      { label: '31+', min: 31, max: L.MAX_LEVEL }
    ];
    var selectedIdx = -1;
    for (var i = 0; i < presets.length; i++) {
      if (presets[i].min === s.minLevel && presets[i].max === s.maxLevel) { selectedIdx = i; break; }
    }
    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('form-card');
    var entry = { el: layer, type: 'modal' };

    function msg(text) {
      var el = card.querySelector('#formMessage');
      if (!el) return;
      el.textContent = text || '';
      el.hidden = !text;
    }

    card.innerHTML = '<div class="modal-scroll form-body">' +
        '<h2 class="form-title">레벨 범위 필터</h2>' +
        '<div class="field-label">빠른 선택</div>' +
        '<div class="chip-row wrap">' +
          presets.map(function (p, idx) {
            return '<button type="button" class="choice-chip' + (idx === selectedIdx ? ' selected' : '') + '" data-action="lv-preset" data-idx="' + idx + '">' + p.label + '</button>';
          }).join('') +
        '</div>' +
        '<div class="two-col">' +
          '<div><label class="field-label" for="lvMin">최소 레벨</label><input class="input num-input" id="lvMin" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" data-max="2" autocomplete="off" placeholder="1" value="' + (s.minLevel == null ? '' : s.minLevel) + '"></div>' +
          '<div><label class="field-label" for="lvMax">최대 레벨</label><input class="input num-input" id="lvMax" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" data-max="2" autocomplete="off" placeholder="' + L.MAX_LEVEL + '" value="' + (s.maxLevel == null ? '' : s.maxLevel) + '"></div>' +
        '</div>' +
        '<div class="caption">비워 두면 그쪽 범위는 제한하지 않아요. (1–' + L.MAX_LEVEL + ')</div>' +
        '<div class="form-message" id="formMessage" role="alert" hidden></div>' +
      '</div>' +
      '<div class="modal-actions">' +
        '<button type="button" class="btn-outline" data-action="form-cancel">취소</button>' +
        '<button type="button" class="btn-primary" data-action="lv-apply">적용</button>' +
      '</div>';

    card.addEventListener('input', function (e) {
      if (e.target.classList && e.target.classList.contains('num-input')) {
        var digits = e.target.value.replace(/\D/g, '').slice(0, 2);
        if (digits !== e.target.value) e.target.value = digits;
      }
      msg('');
    });
    card.addEventListener('click', function (e) {
      var a = e.target.closest('[data-action]');
      if (!a) return;
      var action = a.dataset.action;
      if (action === 'form-cancel') { closeModal(entry); return; }
      if (action === 'lv-preset') {
        var idx = Number(a.dataset.idx);
        var p = presets[idx];
        selectedIdx = idx;
        card.querySelector('#lvMin').value = p.min == null ? '' : String(p.min);
        card.querySelector('#lvMax').value = p.max == null ? '' : String(p.max);
        card.querySelectorAll('[data-action="lv-preset"]').forEach(function (b) {
          b.classList.toggle('selected', Number(b.dataset.idx) === selectedIdx);
        });
        msg('');
        return;
      }
      if (action === 'lv-apply') {
        var minText = card.querySelector('#lvMin').value.trim();
        var maxText = card.querySelector('#lvMax').value.trim();
        var minRaw = /^\d+$/.test(minText) ? parseInt(minText, 10) : null;
        var maxRaw = /^\d+$/.test(maxText) ? parseInt(maxText, 10) : null;
        if (minText !== '' && minRaw == null) { msg('최소 레벨은 숫자로 입력해 주세요.'); return; }
        if (maxText !== '' && maxRaw == null) { msg('최대 레벨은 숫자로 입력해 주세요.'); return; }
        if (minRaw != null && maxRaw != null && minRaw > maxRaw) { msg('최소 레벨이 최대 레벨보다 클 수 없어요.'); return; }
        ui.songs.minLevel = minRaw == null ? null : L.clamp(minRaw, 1, L.MAX_LEVEL);
        ui.songs.maxLevel = maxRaw == null ? null : L.clamp(maxRaw, 1, L.MAX_LEVEL);
        closeModal(entry);
        applyFilterChange();
      }
    });
    addModal(entry);
  }

  // ---------------------------------------------------------------- 통계 화면

  function stackedBarHtml(b) {
    var html = '<div class="stacked-bar">';
    if (b.total > 0) {
      if (b.ap > 0) html += '<span style="flex:' + b.ap + ' 1 0px;background:var(--st-ap)"></span>';
      if (b.fc > 0) html += '<span style="flex:' + b.fc + ' 1 0px;background:var(--st-fc)"></span>';
      if (b.clear > 0) html += '<span style="flex:' + b.clear + ' 1 0px;background:var(--st-clear)"></span>';
      if (b.none > 0) html += '<span style="flex:' + b.none + ' 1 0px;background:var(--sub-45)"></span>';
    }
    html += '</div>';
    return html;
  }

  function breakdownRowHtml(label, labelStyle, b, wide) {
    var cls = wide ? ' wide' : '';
    var detail = b.total > 0
      ? 'AP ' + b.ap + ' · FC ' + b.fc + ' · 클리어 ' + b.clear + ' · 미클리어 ' + b.none
      : '기록 없음';
    var count = b.total > 0 ? (b.cleared + '/' + b.total) : '—';
    return '<div class="bd-row">' +
      '<div class="bd-main"><span class="bd-label' + cls + '"' + (labelStyle ? ' style="' + labelStyle + '"' : '') + '>' + esc(label) + '</span>' +
        stackedBarHtml(b) +
        '<span class="bd-count">' + count + '</span></div>' +
      '<div class="bd-detail' + cls + '">' + detail + '</div>' +
    '</div>';
  }

  function legendHtml() {
    return '<div class="legend">' +
      '<span class="legend-item"><span class="legend-dot" style="background:var(--st-ap)"></span>AP</span>' +
      '<span class="legend-item"><span class="legend-dot" style="background:var(--st-fc)"></span>FC</span>' +
      '<span class="legend-item"><span class="legend-dot" style="background:var(--st-clear)"></span>클리어</span>' +
      '<span class="legend-item"><span class="legend-dot" style="background:var(--sub-45)"></span>미클리어</span>' +
    '</div>';
  }

  function summaryLineHtml(label, sub, count, total, ratio, colorVar) {
    var pct = Math.round(ratio * 100);
    var text = total > 0 ? (count + ' / ' + total + ' (' + pct + '%)') : '—';
    return '<div class="summary-line">' +
      '<div class="summary-head"><span class="summary-dot" style="background:' + colorVar + '"></span>' +
        '<span class="summary-name">' + esc(label) + '</span>' +
        (sub ? '<span class="summary-sub">' + esc(sub) + '</span>' : '') +
        '<span class="summary-count">' + text + '</span></div>' +
      '<div class="progress"><span style="width:' + (ratio * 100).toFixed(2) + '%;background:' + colorVar + '"></span></div>' +
    '</div>';
  }

  // ------------------------------------------------ 거병 포스 (v1.4.0 · 거병 점수 / 문어 점수)

  function ratingRowHtml(e) {
    var d = L.DIFFICULTY_BY_NAME[e.difficulty];
    var lv = levelText(e.songId, e.difficulty, e.baseLevel);
    var lvPart;
    if (e.status === 'CLEAR') {
      lvPart = 'Lv ' + esc(lv);
    } else if (e.constantUsed) {
      lvPart = 'Lv ' + esc(lv) + ' → ' + (e.status === 'AP' ? 'AP' : 'FC') + ' ' + esc(formatLevelPlus(e.level));
    } else {
      lvPart = 'Lv ' + esc(lv) + ' <span class="rating-basic">(기본)</span>';
    }
    var rawTitle = e.status + ' ' + (e.constantUsed ? formatLevelPlus(e.level) : String(e.baseLevel)) + ' × ' + e.weight + ' = ' + e.rawScore.toFixed(2) + ' → 반올림 ' + e.score;
    return '<div class="rating-row" data-song-id="' + esc(e.songId) + '">' +
        jacketHtml(e.songId, e.unit, 'xs') +
        '<div class="rating-row-body">' +
          '<div class="rating-row-title">' + esc(e.title) + '</div>' +
          '<div class="rating-row-meta">' +
            '<span class="diff-badge diff-' + d.name + '">' + d.label + '</span>' +
            '<span class="rating-row-lv">' + lvPart + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="rating-row-right" title="' + esc(rawTitle) + '">' +
          statusPillHtml(e.status, 'md') +
          '<span class="rating-row-score">+' + L.formatNumber(e.score) + '</span>' +
        '</div>' +
      '</div>';
  }

  function ratingDetailsHtml(kind, data, emptyText) {
    var rows = data.list.length ? data.list.map(ratingRowHtml).join('') : '<p class="hint rating-empty">' + esc(emptyText) + '</p>';
    var isMuneo = kind === 'muneo';
    var title = isMuneo ? '문어 상위 15곡' : '거병 상위 39곡';
    var note = '곡별 점수는 반올림 후 합산해요 · 채보(곡×난이도)마다 순위를 매겨요' + (isMuneo ? ' · 문어 점수 = 합산 × 2.6 버림(floor)' : '');
    return '<details class="rating-details" id="' + (isMuneo ? 'muneoDetails' : 'geobyeongDetails') + '">' +
        '<summary class="rating-summary"><span class="rating-summary-title">' + title + ' 보기</span>' +
          '<span class="rating-summary-fill">' + data.count + ' / ' + data.cap + '</span>' +
          '<span class="rating-summary-all">클리어 ' + L.formatNumber(data.clearedCount) + '채보</span>' +
        '</summary>' +
        '<div class="rating-list-note">' + esc(note) + '</div>' +
        '<div class="rating-list">' + rows + '</div>' +
      '</details>';
  }

  function ratingCardHtml() {
    var r = currentRating();
    var ci = r.constantsInfo;
    var meta = L.getSongMeta();
    var basis = currentChartBasis();
    var basisBadge = ci.loaded
      ? '<span class="rating-basis-badge is-const">서열표 상수 적용</span>'
      : '<span class="rating-basis-badge is-basic">기본 레벨(추정)</span>';
    var basisLine;
    if (ci.loaded) {
      basisLine = '난이도 상수(Level+): ' + esc(ci.sourceLabel || '셐포스') + (ci.updatedAt ? ' · ' + esc(ci.updatedAt) + ' 기준' : '') +
        ' · ' + ci.matchedSongs + ' / ' + ci.totalSongs + '곡 반영' +
        ' · 상수 있는 채보 ' + L.formatNumber(ci.constantCharts) + ' / ' + L.formatNumber(ci.totalCharts) + '채보' +
        ' (상수 없는 채보는 기준 정수 레벨로 계산) · CLEAR 와 EASY~HARD 는 항상 정수 레벨';
    } else {
      basisLine = '서열표 상수(Level+)를 불러오지 못해 모든 채보를 기준 정수 레벨로 계산했어요.';
    }
    var plusLine = '';
    if (meta && meta.plusSource) {
      var pc = meta.plusCounts || {};
      plusLine = '<br>난이도 +(예: 29+): 일섭 공식 isPlus 기준 · 일섭 기준 ' + (pc.jpPlusCharts != null ? pc.jpPlusCharts : 0) + '채보에 표시 (한섭 기준은 공식 정수 레벨)';
    }
    var basisNowLine = '<br><b>지금 기준: ' + (basis === 'kr' ? L.KR_SERVER_BASIS_NOTE : L.JP_SERVER_BASIS_NOTE) + '</b>' +
      (basis === 'kr' ? ' · 일섭 전용 곡 기록은 한섭 기준 점수에서 빠져요' : ' · 한섭 전용 곡은 한섭 레벨로 대체');
    var geo = r.geobyeong;
    var mun = r.muneo;
    return '<section class="section-card rating-card" id="ratingCard">' +
        '<div class="rating-head">' +
          '<div class="rating-title-row"><h2 class="rating-title">거병 포스</h2>' + basisBadge + '</div>' +
          '<p class="rating-formula">AP × 8 · FC × 7.65 · CL × 5<br>거병 점수 = Easy~Master 상위 39채보 합산 / 문어 점수 = Append 상위 15채보 합산 × 2.6</p>' +
        '</div>' +
        '<div class="rating-totals">' +
          '<div class="rating-total geo">' +
            '<div class="rating-total-label">거병 점수</div>' +
            '<div class="rating-total-value" id="geobyeongScore">' + L.formatNumber(geo.score) + '</div>' +
            '<div class="rating-total-sub">상위 39채보 <b id="geobyeongCount">' + geo.count + '</b> / 39</div>' +
          '</div>' +
          '<div class="rating-total muneo">' +
            '<div class="rating-total-label">문어 점수</div>' +
            '<div class="rating-total-value" id="muneoScore">' + L.formatNumber(mun.score) + '</div>' +
            '<div class="rating-total-sub">상위 15채보 <b id="muneoCount">' + mun.count + '</b> / 15</div>' +
          '</div>' +
        '</div>' +
        ratingDetailsHtml('geobyeong', geo, '아직 클리어한 Easy~Master 채보가 없어요. 곡 기록에서 상태를 올리면 여기에 쌓여요.') +
        ratingDetailsHtml('muneo', mun, '아직 클리어한 Append 채보가 없어요. Append 클리어·FC·AP 기록이 여기에 쌓여요.') +
        '<p class="rating-basis">' + basisLine + plusLine + basisNowLine + '</p>' +
      '</section>';
  }

  // ------------------------------------------------ v1.5.5 서열표 (상수/티어표 · Android v1.5.5 TierTable 과 같은 규칙)

  function normalizeStatsView(view) {
    if (view === 'tier') return view;
    return 'summary';
  }

  function statsSegmentInner() {
    var view = normalizeStatsView(ui.stats.view);
    var defs = [{ id: 'summary', label: '요약' }, { id: 'tier', label: '서열표' }];
    return defs.map(function (d) {
      var on = view === d.id;
      return '<button type="button" class="segment-btn' + (on ? ' selected' : '') + '" role="tab" aria-selected="' + on + '" data-action="stats-view" data-view="' + d.id + '">' + d.label + '</button>';
    }).join('');
  }

  function statsHeaderHtml(sub) {
    return '<header class="topbar stats-top">' +
        '<div class="title-text"><h1 class="page-title">통계</h1><p class="page-sub">' + sub + '</p></div>' +
        '<div class="segment-row compact stats-segment" role="tablist" aria-label="통계 보기">' + statsSegmentInner() + '</div>' +
      '</header>';
  }

  function tierDiffChipsHtml() {
    return L.TIER_DIFFICULTIES.map(function (d) {
      var on = ui.stats.tierDiff === d;
      return '<button type="button" class="chip tier-diff-chip diff-chip-' + d + (on ? ' selected' : '') + '" data-action="tier-diff" data-diff="' + d + '" aria-pressed="' + on + '">' + d + '</button>';
    }).join('');
  }

  /** v1.2.0 서열표 레벨 기준: 한섭 기준(krLevel) | 일섭 기준(jpLevel + jpIsPlus) — 곡 기록 탭 서버 필터와 같은 상태를 공유한다 */
  function tierBasisChipsHtml() {
    var basis = currentChartBasis();
    return L.CHART_SERVERS.map(function (s) {
      var on = basis === s.name;
      return '<button type="button" class="chip tier-basis-chip basis-chip-' + s.name + (on ? ' selected' : '') + '" data-action="tier-basis" data-basis="' + s.name + '" aria-pressed="' + on + '">' + esc(s.label) + '</button>';
    }).join('');
  }

  function tierFilterCountOf(counts, name) {
    if (name === 'ALL') return counts.total;
    if (name === 'NONE') return counts.none;
    if (name === 'CLEAR') return counts.clear;
    if (name === 'FC') return counts.fc;
    if (name === 'AP') return counts.ap;
    return counts.total;
  }

  function tierFilterChipsHtml(counts) {
    var sel = ui.stats.tierFilter || 'ALL';
    return L.TIER_FILTERS.map(function (f) {
      var on = sel === f.name;
      var n = counts ? tierFilterCountOf(counts, f.name) : null;
      return '<button type="button" class="chip tier-filter-chip flt-' + f.name + (on ? ' selected' : '') + '" data-action="tier-filter" data-filter="' + f.name + '" aria-pressed="' + on + '">' +
        esc(f.label) + (n != null ? ' <span class="chip-count">' + L.formatNumber(n) + '</span>' : '') + '</button>';
    }).join('');
  }

  function tierFilterLabel(name) {
    for (var i = 0; i < L.TIER_FILTERS.length; i++) if (L.TIER_FILTERS[i].name === name) return L.TIER_FILTERS[i].label;
    return '전체';
  }

  function tierConstantsSourceText() {
    var c = L.getRatingConstants();
    if (!c || !c.entries) return '';
    return (c.sourceLabel || '셐포스 난이도 상수(Level+)') + (c.updatedAt ? ' · ' + c.updatedAt + ' 기준' : '');
  }

  function tierStatTileHtml(cls, label, count, total) {
    var pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return '<div class="tier-stat ' + cls + '">' +
        '<span class="tier-stat-label">' + label + '</span>' +
        '<b class="tier-stat-count">' + L.formatNumber(count) + '</b>' +
        '<span class="tier-stat-pct">' + pct + '%</span>' +
      '</div>';
  }

  function tierSummaryCardHtml(table) {
    var c = table.counts;
    var total = c.total;
    var d = L.DIFFICULTY_BY_NAME[table.difficulty];
    var source = tierConstantsSourceText();
    var basis = currentChartBasis();
    var basisLine = '<p class="hint tier-basis-note" id="tierBasisNote"><b>' + (basis === 'kr' ? esc(L.KR_SERVER_BASIS_NOTE) : esc(L.JP_SERVER_BASIS_NOTE)) + '</b>' +
      (basis === 'kr' ? ' · 일섭 전용 곡은 한섭 서열표에서 빠져요' : ' · 한섭 전용 곡은 한섭 레벨로 표시') + '</p>';
    var note = source
      ? '서열표 상수: ' + esc(source) + ' · AP 상수 우선(없으면 FC 상수) 기준이에요. 달성 필터와 카운트는 AP · FC · CL · 미달성 상태를 정확히 나눠 센 값이고, 상수가 없는 채보는 자기 공식 레벨 구간에 <b>상수없음</b> 배지로 넣고, 메들리 곡은 서열표에서 빼요.'
      : '서열표 상수(Level+)를 불러오지 못해 상수 없이 공식 레벨 구간에만 보여 줘요. 온라인이 되면 다시 불러와 주세요.';
    return '<section class="section-card tier-summary-card" id="tierSummary">' +
        '<div class="tier-summary-head">' +
          '<div class="card-title"><span class="diff-badge diff-' + d.name + '">' + d.label + '</span><span class="tier-summary-title">달성 현황</span></div>' +
          '<div class="tier-summary-total">총 <b>' + L.formatNumber(total) + '</b>채보 · 상수 <b>' + L.formatNumber(c.withConstant) + '</b>' +
            (c.noConstant > 0 ? ' · 상수없음 ' + L.formatNumber(c.noConstant) : '') +
            (c.medley > 0 ? ' · 메들리 ' + L.formatNumber(c.medley) + ' 제외' : '') + '</div>' +
        '</div>' +
        basisLine +
        '<div class="tier-stat-grid">' +
          tierStatTileHtml('ts-ap', 'AP', c.ap, total) +
          tierStatTileHtml('ts-fc', 'FC', c.fc, total) +
          tierStatTileHtml('ts-cl', 'CL', c.clear, total) +
          tierStatTileHtml('ts-ach', '달성', c.achieved, total) +
        '</div>' +
        '<div class="stacked-bar tier-summary-bar">' +
          (total > 0
            ? (c.ap > 0 ? '<span style="flex:' + c.ap + ' 1 0px;background:var(--st-ap)"></span>' : '') +
              (c.fc > 0 ? '<span style="flex:' + c.fc + ' 1 0px;background:var(--st-fc)"></span>' : '') +
              (c.clear > 0 ? '<span style="flex:' + c.clear + ' 1 0px;background:var(--st-clear)"></span>' : '') +
              (c.none > 0 ? '<span style="flex:' + c.none + ' 1 0px;background:var(--sub-45)"></span>' : '')
            : '') +
        '</div>' +
        legendHtml() +
        '<p class="hint tier-note">' + note + '</p>' +
      '</section>';
  }

  function tierTileHtml(ch) {
    var st = ch.status;
    var constText = ch.constant != null ? formatLevelPlus(ch.constant) : '';
    var title = ch.title || '';
    var cparts = [];
    if (ch.ap != null) cparts.push('AP 상수 ' + formatLevelPlus(ch.ap));
    if (ch.fc != null) cparts.push('FC 상수 ' + formatLevelPlus(ch.fc));
    if (!cparts.length) cparts.push(L.TIER_NO_CONSTANT_TEXT);
    var tip = title + ' · ' + ch.difficulty + ' · 공식 Lv.' + ch.levelLabel + ' · ' + cparts.join(' · ');
    var aria = tip + ' · ' + (st === 'NONE' ? '미달성' : statusShortLabel(st)) + ' · 눌러서 기록 입력';
    var badge = st !== 'NONE' ? statusPillHtml(st, 'sm', 'tier-badge') : '';
    var constBadge = '<span class="tier-const' + (ch.unclassified ? ' is-unclassified' : '') + '" title="' +
      esc(constText ? (ch.constantKey === 'AP' ? 'AP 상수 ' : 'FC 상수 ') + constText : L.TIER_NO_CONSTANT_TEXT) + '">' +
      (constText || esc(L.TIER_NO_CONSTANT_TEXT)) + '</span>';
    return '<button type="button" class="tier-tile st-' + st + (ch.unclassified ? ' is-unclassified' : '') + '" data-action="tier-open" data-song-id="' + esc(ch.songId) + '" data-diff="' + ch.difficulty + '" data-status="' + st + '" data-const="' + esc(constText) + '" title="' + esc(tip) + '" aria-label="' + esc(aria) + '">' +
        '<span class="tier-jacket-wrap">' +
          jacketHtml(ch.songId, ch.unit, 'tier') +
          badge +
          constBadge +
        '</span>' +
        '<span class="tier-title">' + esc(title) + '</span>' +
      '</button>';
  }

  function tierConstRangeText(group) {
    if (group.constMax == null) return group.charts.length ? L.TIER_NO_CONSTANT_SUB_TEXT : '';
    var range = group.constMax === group.constMin ? '상수 ' + formatLevelPlus(group.constMax) : '상수 ' + formatLevelPlus(group.constMax) + ' ~ ' + formatLevelPlus(group.constMin);
    if (group.noConstant > 0) range += ' · 상수없음 ' + group.noConstant;
    return range;
  }

  /** v1.2.1: 서열표에서 뺐 메들리 곡 요약 (접힌 details · 펼치면 곡명 목록) */
  function tierMedleyHtml(medley) {
    if (!medley || !medley.length) return '';
    var items = medley.map(function (m) {
      return '<li><span class="tier-medley-name">' + esc(m.title || m.songId) + '</span>' +
        '<span class="tier-medley-lv">Lv.' + esc(String(m.levelLabel != null ? m.levelLabel : m.level)) + '</span></li>';
    }).join('');
    return '<details class="tier-medley" id="tierMedley">' +
        '<summary><span class="tier-medley-title">' + esc(L.TIER_MEDLEY_EXCLUDED_LABEL) + '</span>' +
        '<span class="tier-medley-count">' + L.formatNumber(medley.length) + '곡</span></summary>' +
        '<ul class="tier-medley-list">' + items + '</ul>' +
      '</details>';
  }

  function tierGroupHtml(group) {
    var c = group.counts;
    var cnt = '<span class="tier-cnt tc-ap" title="올퍼펙트">AP <b>' + c.ap + '</b></span>' +
      '<span class="tier-cnt tc-fc" title="풀콤보">FC <b>' + c.fc + '</b></span>' +
      '<span class="tier-cnt tc-clear" title="클리어">CL <b>' + c.clear + '</b></span>' +
      '<span class="tier-cnt tc-total">총 <b>' + c.total + '</b></span>';
    return '<section class="tier-group' + (group.isUnclassified ? ' is-unclassified' : '') + '" data-band="' + esc(group.key) + '">' +
        '<div class="tier-group-head">' +
          '<div class="tier-band-wrap"><span class="tier-band">' + esc(group.label) + '</span><span class="tier-band-sub">' + esc(tierConstRangeText(group)) + '</span></div>' +
          '<div class="tier-band-counts">' + cnt + '</div>' +
        '</div>' +
        '<div class="tier-grid">' + group.charts.map(tierTileHtml).join('') + '</div>' +
      '</section>';
  }

  function tierDynamicInner(table) {
    table = table || L.buildTierTable(data.songs, ui.stats.tierDiff, { basis: currentChartBasis() });
    var filter = ui.stats.tierFilter || 'ALL';
    var groups = L.filterTierGroups(table.groups, filter);
    var medleyHtml = tierMedleyHtml(table.medley);
    var body;
    if (table.counts.total === 0) {
      body = '<div class="section-card tier-empty"><p class="hint">이 난이도 채보가 없어요.</p></div>';
    } else if (!groups.length) {
      body = '<div class="section-card tier-empty"><p class="hint">\'' + esc(tierFilterLabel(filter)) + '\' 상태인 채보가 없어요.\n다른 달성 필터를 골라 보세요.</p></div>';
    } else {
      var shown = 0;
      for (var i = 0; i < groups.length; i++) shown += groups[i].charts.length;
      var showingLine = filter !== 'ALL'
        ? '<p class="hint tier-showing" id="tierShowing">\'' + esc(tierFilterLabel(filter)) + '\' 필터 · <b>' + L.formatNumber(shown) + '</b>채보 표시 중 (전체 ' + L.formatNumber(table.counts.total) + '채보)</p>'
        : '';
      body = showingLine + groups.map(tierGroupHtml).join('');
    }
    return tierSummaryCardHtml(table) + '<div class="tier-groups" id="tierGroups">' + body + medleyHtml + '</div>';
  }

  function renderStatsTierScreen() {
    var table = L.buildTierTable(data.songs, ui.stats.tierDiff, { basis: currentChartBasis() });
    $('screen').innerHTML = '<div class="screen-col">' +
      statsHeaderHtml('난이도 상수 서열표에서 내 AP · FC · CL 달성 현황을 봐요') +
      '<div class="scroll-area" id="pageScroll"><div class="page-pad tier-pad">' +
        '<section class="section-card tier-controls" id="tierControls">' +
          '<div class="tier-control-row"><div class="tier-control-label">레벨 기준 (곡 기록 탭 서버 필터와 연동)</div>' +
            '<div class="chip-row wrap tier-chips" id="tierBasisChips" role="group" aria-label="서열표 레벨 기준">' + tierBasisChipsHtml() + '</div></div>' +
          '<div class="tier-control-row"><div class="tier-control-label">난이도</div>' +
            '<div class="chip-row wrap tier-chips" id="tierDiffChips" role="group" aria-label="서열표 난이도">' + tierDiffChipsHtml() + '</div></div>' +
          '<div class="tier-control-row"><div class="tier-control-label">달성 필터</div>' +
            '<div class="chip-row wrap tier-chips" id="tierFilterChips" role="group" aria-label="달성 필터">' + tierFilterChipsHtml(table.counts) + '</div></div>' +
        '</section>' +
        '<div id="tierDynamic">' + tierDynamicInner(table) + '</div>' +
      '</div></div>' +
    '</div>';
    ensureNotifyBell();
  }

  /** 서열표 필터·난이도·기준 변경: 칩 상태와 아래 내용만 다시 그린다 (스크롤 위치 유지 옵션). */
  function refreshTierDynamic(keepScroll) {
    var dyn = $('tierDynamic');
    if (!dyn) { if (ui.tab === 'stats') renderStatsScreen(); return; }
    var sc = $('pageScroll');
    var top = sc ? sc.scrollTop : 0;
    var table = L.buildTierTable(data.songs, ui.stats.tierDiff, { basis: currentChartBasis() });
    dyn.innerHTML = tierDynamicInner(table);
    var basisWrap = $('tierBasisChips');
    if (basisWrap) basisWrap.innerHTML = tierBasisChipsHtml();
    var diffWrap = $('tierDiffChips');
    if (diffWrap) diffWrap.innerHTML = tierDiffChipsHtml();
    var fltWrap = $('tierFilterChips');
    if (fltWrap) fltWrap.innerHTML = tierFilterChipsHtml(table.counts);
    if (sc) sc.scrollTop = keepScroll ? top : 0;
  }

  function switchStatsView(view) {
    var next = normalizeStatsView(view);
    if (ui.stats.view === next) return;
    ui.stats.view = next;
    if (ui.tab === 'stats') {
      renderStatsScreen();
      var sc = $('pageScroll');
      if (sc) sc.scrollTop = 0;
    }
  }

  function renderStatsScreen() {
    if (ui.stats.view === 'tier') { renderStatsTierScreen(); return; }
    var songs = data.songs;
    var overall = L.overallStats(songs);
    var diffStats = L.difficultyStats(songs);
    var levelStats = L.levelBucketStats(songs);
    var unitStats = L.unitStats(songs);
    var logs = data.playLogs.slice(0, L.MAX_PLAY_LOG_TIMELINE);

    var diffRows = diffStats.map(function (st) {
      var d = L.DIFFICULTY_BY_NAME[st.difficulty];
      return breakdownRowHtml(d.label, 'color:var(--diff-' + st.difficulty.toLowerCase() + ')', st.breakdown, false);
    }).join('');

    var levelRows = levelStats.map(function (st) {
      return breakdownRowHtml(st.bucket.label, '', st.breakdown, true);
    }).join('');

    var visibleUnits = unitStats.filter(function (u) { return u.songCount > 0 || u.breakdown.total > 0; });
    var unitRows = visibleUnits.length === 0
      ? '<p class="hint">아직 등록된 곡이 없어요.</p>'
      : visibleUnits.map(function (st, idx) {
          var u = L.unitOf(st.unit);
          var b = st.breakdown;
          var detail = b.total > 0
            ? 'AP ' + b.ap + ' · FC ' + b.fc + ' · 클리어 ' + b.clear + ' · 미클리어 ' + b.none + ' (총 ' + b.total + '채보)'
            : '기록된 채보 없음';
          return (idx > 0 ? '<div class="divider"></div>' : '') +
            '<div class="unit-row">' +
              '<div class="unit-row-head"><span class="unit-dot" style="background:' + u.color + '"></span><span class="unit-name">' + esc(u.label) + '</span><span class="unit-count">' + st.songCount + '곡</span></div>' +
              stackedBarHtml(b) +
              '<div class="unit-detail">' + detail + '</div>' +
            '</div>';
        }).join('');

    var timeline = logs.length === 0
      ? '<p class="hint">아직 재생 기록이 없어요.\n곡 기록에서 클리어·FC·AP 상태나 스코어를 저장하면 여기에 최신순으로 쌓여요.</p>'
      : logs.map(function (log, idx) {
          var parts = [];
          if (log.score != null) parts.push('스코어 ' + L.formatNumber(log.score));
          if (log.accuracy != null) parts.push('계산 정확도 ' + L.formatAccuracy(log.accuracy));
          parts.push(L.relativeTime(log.timestamp));
          return (idx > 0 ? '<div class="divider"></div>' : '') +
            '<div class="tl-item">' +
              '<div class="tl-top"><span class="diff-badge diff-' + log.difficulty + '">' + log.difficulty + '</span>' +
                '<span class="tl-title">' + esc(log.songTitle) + '</span>' +
                '<span class="badge small ' + recordStatusClass(log.status) + '">' + esc(L.statusLabel(log.status)) + '</span></div>' +
              '<div class="tl-parts">' + esc(parts.join(' · ')) + '</div>' +
              (log.memo ? '<div class="tl-memo">' + esc(log.memo) + '</div>' : '') +
            '</div>';
        }).join('');

    $('screen').innerHTML = '<div class="screen-col">' +
      statsHeaderHtml('등록한 채보 기록을 한눈에 정리했어요') +
      '<div class="scroll-area" id="pageScroll"><div class="page-pad stats-grid">' +
        ratingCardHtml() +
        '<section class="section-card">' +
          '<div class="overall-top">' +
            '<div><div class="cap">총 등록 곡</div><div class="big-num">' + L.formatNumber(overall.songCount) + '<span class="unit-word">곡</span></div></div>' +
            '<div class="overall-right"><div class="cap">기록된 채보</div><div class="mid-num">' + overall.chartCount + '개</div></div>' +
          '</div>' +
          '<div class="divider"></div>' +
          summaryLineHtml('클리어', 'FC·AP 포함', overall.clearCount, overall.chartCount, L.ratioOf(overall, overall.clearCount), 'var(--st-clear)') +
          summaryLineHtml('풀콤보 (FC)', 'AP 포함', overall.fcCount, overall.chartCount, L.ratioOf(overall, overall.fcCount), 'var(--st-fc)') +
          summaryLineHtml('올퍼펙트 (AP)', '', overall.apCount, overall.chartCount, L.ratioOf(overall, overall.apCount), 'var(--st-ap)') +
        '</section>' +
        '<section class="section-card"><div class="card-title">난이도별 클리어 현황</div>' +
          '<p class="hint">레벨이나 상태를 적어 둔 채보 기록을 기준으로 집계해요.</p>' + diffRows + legendHtml() + '</section>' +
        '<section class="section-card"><div class="card-title">레벨별 클리어 현황</div>' + levelRows + legendHtml() + '</section>' +
        '<section class="section-card"><div class="card-title">유닛별 현황</div>' + unitRows + '</section>' +
        '<section class="section-card"><div class="card-title">최근 기록 타임라인</div>' + timeline + '</section>' +
      '</div></div>' +
    '</div>';
    ensureNotifyBell();
  }

  // ------------------------------------------------ v1.2.2 미래시 독립 탭 (이벤트 | 뽑기·복각 | 곡) · v1.2.3 멤버·하코·번역

  function normalizeFutureView(view) {
    if (view === 'gacha' || view === 'songs') return view;
    return 'events';
  }

  function normalizeFutureEventFilter(f) {
    if (f === 'kr' || f === 'jp') return f;
    return 'all';
  }

  function normalizeFutureFocusFilter(f) {
    return L.normalizeFutureFocusFilter(f);
  }

  function normalizeFutureGachaFilter(f) {
    for (var i = 0; i < L.FUTURE_GACHA_FILTERS.length; i++) {
      if (L.FUTURE_GACHA_FILTERS[i].name === f) return f;
    }
    return 'all';
  }

  function normalizeFuturePickupView(v) {
    return L.normalizeFuturePickupView(v);
  }

  /** 유닛 코드 → 유닛 고유 컬러 (하코 배지 강조) */
  function futureFocusUnitColor(unit) {
    var map = { light_sound: '#33AAEE', idol: '#88DD44', street: '#EE1166', theme_park: '#FF9900', school_refusal: '#884499', piapro: '#33CCBB' };
    return map[unit] || '';
  }

  /** 캐릭터 컬러 위에 올릴 글자색 — 밝은 색이면 진한 글자, 어두운 색이면 흰 글자 */
  function futureInkFor(hex) {
    var m = /^#([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/.exec(String(hex || ''));
    if (!m) return '#FFFFFF';
    var r = parseInt(m[1], 16) / 255, g = parseInt(m[2], 16) / 255, b = parseInt(m[3], 16) / 255;
    var lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return lum > 0.62 ? '#1B2230' : '#FFFFFF';
  }

  function futureFocusBadgeHtml(ev) {
    if (!ev || !ev.focusType) return '';
    var text = L.futureFocusBadgeText(ev);
    if (!text) return '';
    var style = '';
    if (ev.focusType === 'hako') {
      var uc = futureFocusUnitColor(ev.focusUnit);
      if (uc) style = ' style="--focus-color:' + uc + ';--focus-ink:' + futureInkFor(uc) + '"'; 
    }
    return '<span class="future-focus-badge is-' + esc(ev.focusType) + '"' + style + '>' + esc(text) + '</span>';
  }

  function futureAttrBadgeHtml(attr) {
    var label = L.futureAttrLabel(attr);
    if (!label) return '';
    return '<span class="future-attr-badge attr-' + esc(attr) + '">' + esc(label) + '</span>';
  }

  /** 이벤트 보너스 멤버 칩 줄 — 캐릭터 컬러 이니셜 칩 + 이름 · v1.2.5 fourStarIds 에 있는 멤버는 금색 ★4 배지 + 테두리 */
  function futureMemberChipsHtml(members, fd, fourStarIds) {
    if (!members || !members.length) return '';
    var star4 = Array.isArray(fourStarIds) ? fourStarIds : [];
    var chips = members.map(function (m) {
      var color = L.futureCharacterColor(fd, m.id);
      var initial = String(m.name || '?').slice(0, 1);
      var is4 = star4.indexOf(m.id) >= 0;
      var title = (m.fullName || m.name) + (is4 ? ' · ★4' : '');
      return '<span class="future-member-chip' + (is4 ? ' is-four-star' : '') + '" style="--char-color:' + esc(color) + ';--char-ink:' + esc(futureInkFor(color)) + '" title="' + esc(title) + '" data-four-star="' + (is4 ? '1' : '0') + '">' +
        '<span class="future-char-face" aria-hidden="true">' + esc(initial) + '</span>' +
        '<span class="future-member-name">' + esc(m.name) + '</span>' +
        (is4 ? '<span class="future-star4-mark" aria-label="★4">★4</span>' : '') +
      '</span>';
    }).join('');
    return '<div class="future-members"><span class="future-members-label">멤버</span><div class="future-member-chips">' + chips + '</div></div>';
  }

  /** v1.2.4 픽업/복각 멤버 카드에 그릴 일러스트 한 장 (각전 normal 또는 각후 after) — 카드 얼굴 썸네일, 없거나 실패하면 캐릭터 컬러 이니셜 폴백 */
  function futurePickupPhaseHtml(p, phase, color, ink) {
    var isAfter = phase === 'after';
    var thumb = isAfter ? L.futureCardAfterThumbUrl(p.ab) : L.futureCardThumbUrl(p.ab);
    var initial = String(p.name || '?').slice(0, 1);
    var phaseLabel = isAfter ? '각후' : '각전';
    return '<span class="future-pickup-face is-' + phase + '" style="--char-color:' + esc(color) + ';--char-ink:' + esc(ink) + '">' +
        (thumb ? '<img class="future-pickup-thumb" src="' + esc(thumb) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-phase="' + phase + '">' : '') +
        '<span class="future-pickup-initial" aria-hidden="true">' + esc(initial) + '</span>' +
        '<span class="future-pickup-phase">' + phaseLabel + '</span>' +
      '</span>';
  }

  /** v1.2.4 뽑기 픽업/복각 멤버 카드 — 각전·각후 미니 썸네일(둘 다/각전/각후 보기) + 이름 + rarity. 누르면 큰 일러스트 라이트박스. */
  function futurePickupChipHtml(p, fd) {
    var view = normalizeFuturePickupView(ui.future.pickupView);
    var color = L.futureCharacterColor(fd, p.id);
    var ink = futureInkFor(color);
    var phases = L.futurePickupHighlights(p, view);
    var hasAfter = L.futureHasAfter(p);
    var ab = L.sanitizeFutureCardAb(p.ab);
    var rarityLabel = L.futureRarityLabel(p.rarity);
    var attrLabel = L.futureAttrLabel(p.attr);
    var thumbs = phases.map(function (ph) { return futurePickupPhaseHtml(p, ph, color, ink); }).join('');
    var inner = '<span class="future-pickup-thumbs">' + thumbs + '</span>' +
      '<span class="future-pickup-meta">' +
        '<span class="future-pickup-name">' + esc(p.name) + '</span>' +
        (rarityLabel ? '<span class="future-pickup-rarity r-' + esc(p.rarity) + '">' + esc(rarityLabel) + '</span>' : '') +
      '</span>';
    var cls = 'future-pickup-card view-' + esc(view) + (phases.length > 1 ? ' is-pair' : ' is-single') + (hasAfter ? ' has-after' : ' no-after');
    var title = (p.fullName || p.name) + (attrLabel ? ' · ' + attrLabel : '') + (rarityLabel ? ' · ' + rarityLabel : '');
    if (!ab) {
      return '<span class="' + cls + ' is-noart" style="--char-color:' + esc(color) + '" title="' + esc(title) + '">' + inner + '</span>';
    }
    return '<button type="button" class="' + cls + '" style="--char-color:' + esc(color) + '" data-action="future-card-open" data-ab="' + esc(ab) + '" data-name="' + esc(p.name) + '" data-full-name="' + esc(p.fullName || p.name) + '" data-rarity="' + esc(p.rarity) + '" data-attr="' + esc(p.attr) + '" data-color="' + esc(color) + '" data-has-after="' + (hasAfter ? '1' : '0') + '" title="' + esc(title + ' · 눌러서 큰 일러스트') + '" aria-label="' + esc(title + ' 큰 일러스트 보기') + '">' + inner + '</button>';
  }

  function futurePickupRowHtml(g, fd) {
    var pickups = g.pickups || [];
    if (!pickups.length) return '';
    var view = normalizeFuturePickupView(ui.future.pickupView);
    var chips = pickups.map(function (p) { return futurePickupChipHtml(p, fd); }).join('');
    var hint = view === 'both' ? '각전 · 각후' : (view === 'after' ? '각후(특훈 후)' : '각전');
    return '<div class="future-pickups"><div class="future-pickups-head">' +
        '<span class="future-pickups-label">' + esc(L.futurePickupRowLabel(g)) + '</span>' +
        '<span class="future-pickups-hint">' + hint + ' · 눌러서 크게 보기</span>' +
      '</div><div class="future-pickup-grid view-' + view + '">' + chips + '</div></div>';
  }

  /** v1.2.5 한섭 공식 예정 이벤트 행용 ★4 미니 카드 — 한 장(둘 다/각후 보기 = 각후 · 각전 보기 = 각전) + 이름 + ★4 · 누르면 같은 라이트박스 */
  function futureFourStarMiniHtml(p, fd) {
    var view = normalizeFuturePickupView(ui.future.pickupView);
    var hasAfter = L.futureHasAfter(p);
    var phase = (view === 'normal' || !hasAfter) ? 'normal' : 'after';
    var color = L.futureCharacterColor(fd, p.id);
    var ink = futureInkFor(color);
    var ab = L.sanitizeFutureCardAb(p.ab);
    var rarityLabel = L.futureRarityLabel(p.rarity);
    var attrLabel = L.futureAttrLabel(p.attr);
    var initial = String(p.name || '?').slice(0, 1);
    var thumb = ab ? (phase === 'after' ? L.futureCardAfterThumbUrl(ab) : L.futureCardThumbUrl(ab)) : '';
    var title = (p.fullName || p.name) + ' · ' + (rarityLabel || '★4') + (attrLabel ? ' · ' + attrLabel : '');
    var inner = '<span class="future-mini-face is-' + phase + '" style="--char-color:' + esc(color) + ';--char-ink:' + esc(ink) + '">' +
        (thumb ? '<img class="future-pickup-thumb" src="' + esc(thumb) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-phase="' + phase + '">' : '') +
        '<span class="future-pickup-initial" aria-hidden="true">' + esc(initial) + '</span>' +
        '<span class="future-pickup-phase">' + (phase === 'after' ? '각후' : '각전') + '</span>' +
      '</span>' +
      '<span class="future-mini-meta"><span class="future-mini-name">' + esc(p.name) + '</span><span class="future-star4-mark">★4</span></span>';
    if (!ab) {
      return '<span class="future-mini-card is-noart" style="--char-color:' + esc(color) + '" title="' + esc(title) + '">' + inner + '</span>';
    }
    return '<button type="button" class="future-mini-card" style="--char-color:' + esc(color) + '" data-action="future-card-open" data-ab="' + esc(ab) + '" data-name="' + esc(p.name) + '" data-full-name="' + esc(p.fullName || p.name) + '" data-rarity="' + esc(p.rarity) + '" data-attr="' + esc(p.attr) + '" data-color="' + esc(color) + '" data-has-after="' + (hasAfter ? '1' : '0') + '" title="' + esc(title + ' · 눌러서 크게 보기') + '" aria-label="' + esc(title + ' 크게 보기') + '">' + inner + '</button>';
  }

  /** v1.2.5 이벤트 ★4 카드 줄 — 뽑기 픽업 카드와 같은 모양(각전·각후 토글을 같이 따름) · 누르면 같은 라이트박스(이름 + 확대). compact = 한섭 행용 미니 카드 */
  function futureEventFourStarRowHtml(ev, fd, compact) {
    var cards = (ev && Array.isArray(ev.fourStarCards)) ? ev.fourStarCards : [];
    if (!cards.length) return '';
    var view = normalizeFuturePickupView(ui.future.pickupView);
    var hint = compact
      ? (view === 'normal' ? '각전' : '각후')
      : (view === 'both' ? '각전 · 각후' : (view === 'after' ? '각후(특훈 후)' : '각전'));
    var grid;
    if (compact) {
      grid = '<div class="future-mini-grid">' + cards.map(function (c) { return futureFourStarMiniHtml(c, fd); }).join('') + '</div>';
    } else {
      grid = '<div class="future-pickup-grid view-' + view + '">' + cards.map(function (c) { return futurePickupChipHtml(c, fd); }).join('') + '</div>';
    }
    return '<div class="future-pickups future-event-4star' + (compact ? ' is-compact' : '') + '" data-four-star-row="1" data-count="' + cards.length + '">' +
        '<div class="future-pickups-head">' +
          '<span class="future-pickups-label future-4star-label"><span class="future-star4-mark">★4</span> 이벤트 4성 <span class="future-4star-count">' + cards.length + '명</span></span>' +
          '<span class="future-pickups-hint">' + hint + ' · 눌러서 크게 보기</span>' +
        '</div>' + grid +
      '</div>';
  }

  function futureHeaderHtml() {
    var view = normalizeFutureView(ui.future.view);
    var sub = view === 'gacha'
      ? '일섭 뽑기 일정으로 한섭 등장·복각 시점을 예상해 봐요'
      : (view === 'songs' ? '일섭 선행 곡을 미리 보고 바로 기록해요' : '한섭 공식 예정·일섭 선행 이벤트를 미리 봐요');
    var defs = [{ id: 'events', label: '이벤트' }, { id: 'gacha', label: '뽑기·복각' }, { id: 'songs', label: '곡' }];
    var seg = defs.map(function (d) {
      var on = view === d.id;
      return '<button type="button" class="segment-btn' + (on ? ' selected' : '') + '" role="tab" aria-selected="' + on + '" data-action="future-view" data-view="' + d.id + '">' + d.label + '</button>';
    }).join('');
    return '<header class="topbar stats-top">' +
        '<div class="title-text"><h1 class="page-title">미래시</h1><p class="page-sub">' + sub + '</p></div>' +
        '<div class="segment-row compact stats-segment future-segment" role="tablist" aria-label="미래시 보기">' + seg + '</div>' +
      '</header>';
  }

  /** v1.2.4 이벤트 배경사진 실패 시 그라디언트 폴백 — 하코는 유닛 컬러, 혼합·월드 링크는 테마 그라디언트 */
  function futureEventFallbackStyle(ev) {
    var uc = futureFocusUnitColor(ev && ev.focusUnit);
    if (ev && ev.focusType === 'hako' && uc) return 'background:linear-gradient(135deg,' + uc + ',#7B4BC9)';
    if (ev && ev.focusType === 'mixed') return 'background:linear-gradient(135deg,#B06AB3,#4568DC)';
    if (ev && ev.focusType === 'world_link') return 'background:linear-gradient(135deg,#F6B73C,#FF7A59 55%,#C06BFF)';
    return 'background:linear-gradient(135deg,#33AAEE,#884499)';
  }

  /** v1.2.4 미래시 배경사진 img — screen/bg.webp → 실패 시 기존 배너 bannerUrl → 유닛 그라디언트 폴백 */
  function futureBgImgHtml(ev) {
    var bg = L.eventBgUrl(ev.assetbundleName);
    var fallback = ev.bannerUrl || '';
    var primary = bg || fallback;
    if (!primary) return '';
    return '<img class="future-bg-img" src="' + esc(primary) + '"' +
      (bg && fallback ? ' data-fallback="' + esc(fallback) + '"' : '') +
      ' alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">';
  }

  function futureEventCardHtml(ev, fd) {
    var title = L.futureEventTitle(ev);
    var orig = ev.name && ev.name !== title ? '<div class="future-event-name-orig">' + esc(ev.name) + '</div>' : '';
    var hasImg = !!(L.eventBgUrl(ev.assetbundleName) || ev.bannerUrl);
    return '<article class="future-event" data-event-id="' + ev.id + '" data-focus="' + esc(ev.focusType || '') + '">' +
        '<div class="future-event-hero' + (hasImg ? '' : ' is-fallback') + '" style="' + futureEventFallbackStyle(ev) + '">' +
          futureBgImgHtml(ev) +
          '<div class="future-hero-scrim" aria-hidden="true"></div>' +
          (hasImg ? '' : '<span class="future-banner-fallback">' + esc(ev.eventTypeLabel || '이벤트') + '</span>') +
          '<div class="future-event-top"><span class="future-event-type">' + esc(ev.eventTypeLabel || '이벤트') + '</span>' + futureFocusBadgeHtml(ev) + futureAttrBadgeHtml(ev.bonusAttr) + '</div>' +
          '<div class="future-hero-title"><h3 class="future-event-name">' + esc(title) + '</h3>' + orig + '</div>' +
        '</div>' +
        '<div class="future-event-body">' +
          '<div class="future-event-dates">' +
            '<span class="future-event-jp">일섭 ' + esc(ev.jpStartDate || '—') + ' ~ ' + esc(ev.jpEndDate || '—') + '</span>' +
            '<span class="future-date-tag">' + esc(L.JP_EXPECTED_TAG) + ' ' + esc(ev.expectedKrStart || '—') + ' ~ ' + esc(ev.expectedKrEnd || '—') + '</span>' +
          '</div>' +
          futureMemberChipsHtml(ev.members, fd, ev.fourStarMemberIds) +
          futureEventFourStarRowHtml(ev, fd) +
        '</div>' +
      '</article>';
  }

  function futureKrEventRowHtml(ev, fd) {
    var title = L.futureEventTitle(ev);
    var hasImg = !!(L.eventBgUrl(ev.assetbundleName) || ev.bannerUrl);
    return '<div class="future-kr-event" data-event-id="' + ev.id + '" data-focus="' + esc(ev.focusType || '') + '">' +
        '<div class="future-kr-event-thumb' + (hasImg ? '' : ' is-fallback') + '" style="' + futureEventFallbackStyle(ev) + '">' +
          futureBgImgHtml(ev) +
        '</div>' +
        '<div class="future-kr-event-main">' +
          '<div class="future-kr-event-top">' +
            '<span class="future-event-type">' + esc(ev.eventTypeLabel || '이벤트') + '</span>' +
            futureFocusBadgeHtml(ev) + futureAttrBadgeHtml(ev.bonusAttr) +
            '<span class="future-date-tag is-official">' + esc(ev.krStartDate || '—') + ' ~ ' + esc(ev.krEndDate || '—') + '</span>' +
          '</div>' +
          '<div class="future-kr-event-name">' + esc(title) + '</div>' +
          futureMemberChipsHtml(ev.members, fd, ev.fourStarMemberIds) +
        '</div>' +
        futureEventFourStarRowHtml(ev, fd, true) +
      '</div>';
  }
  function futureSongRowHtml(s) {
    var unit = L.unitOf(s.unit);
    var dateLine;
    if (s.kind === 'krUpcoming') {
      dateLine = '<span class="future-date-tag is-official">' + esc(L.KR_OFFICIAL_TAG) + ' ' + esc(s.krPublishedDate || '—') + '</span>' +
        '<span class="future-date-sub">일섭 ' + esc(s.jpPublishedDate || '—') + '</span>';
    } else if (s.kind === 'krReleased') {
      dateLine = '<span class="future-date-tag is-released">한섭 출시됨 ' + esc(s.krPublishedDate || '—') + '</span>' +
        '<span class="future-date-sub">일섭 ' + esc(s.jpPublishedDate || '—') + '</span>';
    } else {
      dateLine = s.stale
        ? '<span class="future-date-tag is-stale">예상일 지남 · 한섭 미출시</span><span class="future-date-sub">일섭 ' + esc(s.jpPublishedDate || '—') + ' (예상 ' + esc(s.expectedKrDate || '—') + ')</span>'
        : '<span class="future-date-tag">' + esc(L.JP_EXPECTED_TAG) + ' ' + esc(s.expectedKrDate || '—') + '</span><span class="future-date-sub">일섭 ' + esc(s.jpPublishedDate || '—') + '</span>';
    }
    return '<button type="button" class="future-song" data-action="future-open" data-song-id="' + esc(s.id) + '" aria-label="' + esc(s.title) + ' 기록 열기">' +
        jacketHtml(s.id, s.unit, 'sm') +
        '<span class="future-song-body">' +
          '<span class="future-song-title-row"><span class="future-song-title">' + esc(s.title) + '</span>' + (L.songOriginTag(s.id) ? originBadgeHtml(s.id) : '') + jpOnlyBadgeHtml(s.id) + '</span>' +
          (s.altTitle ? '<span class="future-song-alt">' + esc(s.altTitle) + '</span>' : '') +
          '<span class="future-song-meta"><span class="unit-dot" style="background:' + unit.color + '"></span>' + esc(unit.label) + (s.artist ? ' · ' + esc(s.artist) : '') + '</span>' +
          '<span class="future-song-dates">' + dateLine + '</span>' +
        '</span>' +
        icon('chevronRight', 16, 'chev') +
      '</button>';
  }

  /** v1.2.2 뽑기 카드 — 배너(logo.webp) + 분류 배지 + 예상 한섭 기간 + 픽업 수 · v1.2.3 한국어 제목 + 픽업/복각 멤버 칩. 배너 실패 시 그라디언트 폴백. */
  function futureGachaCardHtml(g, fd) {
    var tag = g.tag;
    var tagLabel = L.futureGachaTagLabel(tag);
    var badgeText = g.isRerun ? '복각·재등장' : tagLabel;
    var img = g.bannerUrl
      ? '<img class="future-banner-img future-gacha-img" src="' + esc(g.bannerUrl) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">'
      : '';
    var jpStart = L.futureDateFromMs(g.startAt);
    var jpEnd = L.futureDateFromMs(g.endAt);
    var krStart = L.futureDateFromMs(g.expectedKrStartAt);
    var krEnd = L.futureDateFromMs(g.expectedKrEndAt);
    var title = L.futureGachaTitle(g);
    var orig = g.name && g.name !== title ? '<div class="future-gacha-name-jp">' + esc(g.name) + '</div>' : '';
    var pickupMeta = '';
    if (g.totalPickups > 0) {
      var uniq = (g.pickups || []).length;
      pickupMeta = g.totalPickups === uniq ? ('픽업 ' + g.totalPickups + '명') : ('픽업 카드 ' + g.totalPickups + '장');
    }
    return '<article class="future-gacha tag-' + esc(tag) + (g.isRerun ? ' is-rerun' : '') + '" data-gacha-id="' + g.id + '" data-tag="' + esc(tag) + '">' +
        '<div class="future-gacha-banner' + (g.bannerUrl ? '' : ' is-fallback') + '">' + img +
          '<span class="future-gacha-fallback">' + esc(badgeText) + '</span>' +
        '</div>' +
        '<div class="future-gacha-body">' +
          '<div class="future-gacha-top">' +
            '<span class="future-tag-badge tag-' + esc(tag) + '">' + esc(badgeText) + '</span>' +
            (pickupMeta ? '<span class="future-gacha-meta">' + esc(pickupMeta) + '</span>' : '') +
            '<span class="future-gacha-jp">일섭 ' + esc(jpStart || '—') + ' ~ ' + esc(jpEnd || '—') + '</span>' +
          '</div>' +
          '<h3 class="future-gacha-name">' + esc(title) + '</h3>' + orig +
          '<div class="future-gacha-dates">' +
            '<span class="future-date-tag' + (g.isRerun ? ' is-rerun' : '') + '">' + esc(L.JP_EXPECTED_TAG) + ' ' + esc(krStart || '—') + ' ~ ' + esc(krEnd || '—') + '</span>' +
          '</div>' +
          futurePickupRowHtml(g, fd) +
        '</div>' +
      '</article>';
  }

  function futureEventFilterChipsHtml(counts) {
    return L.FUTURE_EVENT_FILTERS.map(function (f) {
      var on = ui.future.eventFilter === f.name;
      var n = f.name === 'kr' ? counts.kr : (f.name === 'jp' ? counts.jp : counts.all);
      return '<button type="button" class="chip future-chip' + (on ? ' selected' : '') + '" data-action="future-event-filter" data-filter="' + f.name + '" aria-pressed="' + on + '">' + esc(f.label) + ' <span class="chip-count">' + n + '</span></button>';
    }).join('');
  }

  /** v1.2.3 이벤트 유형 필터 칩: 전체 41 | 하코 28 | 혼합 7 | 월드 링크 6 */
  function futureFocusFilterChipsHtml(counts) {
    return L.FUTURE_FOCUS_FILTERS.map(function (f) {
      var on = ui.future.focusFilter === f.name;
      var n = f.name === 'all' ? counts.all : (counts[f.name] || 0);
      return '<button type="button" class="chip future-chip future-focus-chip' + (f.name === 'hako' ? ' future-chip-hako' : '') + (on ? ' selected' : '') + '" data-action="future-focus-filter" data-filter="' + f.name + '" aria-pressed="' + on + '">' + esc(f.label) + ' <span class="chip-count">' + n + '</span></button>';
    }).join('');
  }

  function futureGachaFilterChipsHtml(counts) {
    return L.FUTURE_GACHA_FILTERS.map(function (f) {
      var on = ui.future.gachaFilter === f.name;
      var n = f.name === 'rerun' ? counts.rerun : (f.name === 'limited_fes' ? counts.limitedFes : (f.name === 'birthday' ? counts.birthday : (f.name === 'normal' ? counts.normalAll : counts.total)));
      return '<button type="button" class="chip future-chip' + (f.name === 'rerun' ? ' future-chip-rerun' : '') + (on ? ' selected' : '') + '" data-action="future-gacha-filter" data-filter="' + f.name + '" aria-pressed="' + on + '">' + esc(f.label) + ' <span class="chip-count">' + n + '</span></button>';
    }).join('');
  }

  /** v1.2.4 카드 일러스트 보기 토글 — 각전 | 각후 | 둘 다 (기본 둘 다 = 각전·각후 나란히) */
  function futurePickupViewChipsHtml() {
    var cur = normalizeFuturePickupView(ui.future.pickupView);
    return L.FUTURE_PICKUP_VIEWS.map(function (v) {
      var on = cur === v.name;
      return '<button type="button" class="chip future-chip future-pickup-view-chip view-' + esc(v.name) + (on ? ' selected' : '') + '" data-action="future-pickup-view" data-view="' + esc(v.name) + '" aria-pressed="' + on + '">' + esc(v.label) + '</button>';
    }).join('');
  }

  function futureIntroHtml(fd) {
    return '<section class="section-card future-intro" id="futureIntro">' +
      '<div class="card-title">🔭 미래시</div>' +
      '<p class="hint">일섭이 한섭보다 먼저 나온 곡·이벤트·뽑기를 미리 보고 바로 기록할 수 있어요. 기준일 ' + esc(fd.generatedAt || '—') + ' · 예상 한섭 일정 = 일섭 + ' + esc(String(fd.lagDays || 365)) + '일 (최근 한섭 공통 이벤트 지연 중앙값)</p>' +
      (fd.note ? '<p class="hint future-disclaimer">' + esc(fd.note) + '</p>' : '') +
      (fd.lagNote ? '<p class="hint future-lag-note">' + esc(fd.lagNote) + '</p>' : '') +
      '<p class="hint">※ 예상 날짜는 공식 확정 일정이 아니에요. 한섭 공식 일정이 등록된 곡·이벤트에는 <b>' + esc(L.KR_OFFICIAL_TAG) + '</b> 표시를 달아 두었어요.</p>' +
    '</section>';
  }

  function futureEventsBodyHtml(fd) {
    var counts = L.futureEventCounts(fd);
    var focusCounts = L.futureFocusCounts(fd);
    var filter = normalizeFutureEventFilter(ui.future.eventFilter);
    var focus = normalizeFutureFocusFilter(ui.future.focusFilter);
    var krList = L.futureEventsOfFocus(fd.krEvents, focus);
    var jpList = L.futureEventsOfFocus(fd.events, focus);
    var parts = [];
    parts.push(futureIntroHtml(fd));
    parts.push('<div class="chip-row wrap future-chip-row" id="futureEventChips" role="group" aria-label="이벤트 필터">' + futureEventFilterChipsHtml(counts) + '</div>');
    parts.push('<div class="chip-row wrap future-chip-row future-focus-row" id="futureFocusChips" role="group" aria-label="이벤트 유형 필터">' + futureFocusFilterChipsHtml(focusCounts) + '</div>');
    if (filter === 'all' || filter === 'kr') {
      parts.push('<section class="section-card future-section" id="futureKrEvents">' +
        '<div class="card-title">한섭 공식 예정 이벤트 <span class="future-count">' + krList.length + '개</span></div>' +
        '<p class="hint">한섭 마스터 DB에 공식 일정이 등록된 예정 이벤트예요.</p>' +
        (krList.length ? '<div class="future-kr-event-list">' + krList.map(function (ev) { return futureKrEventRowHtml(ev, fd); }).join('') + '</div>' : '<p class="hint">' + (focus === 'all' ? '한섭 공식 예정 이벤트가 없어요.' : '이 유형의 한섭 공식 예정 이벤트가 없어요.') + '</p>') +
      '</section>');
    }
    if (filter === 'all' || filter === 'jp') {
      parts.push('<section class="section-card future-section" id="futureEvents">' +
        '<div class="card-title">한섭 미출시 일섭 이벤트 <span class="future-count">' + jpList.length + '개</span></div>' +
        '<p class="hint">최근 1년 사이 일섭에서 열린(열리는) 이벤트 중 한섭에 아직 오지 않은 이벤트예요. 예상 한섭 일정은 일섭 일정 + 약 ' + esc(String(fd.lagDays || 365)) + '일 근사치예요.</p>' +
        (jpList.length ? '<div class="future-event-list">' + jpList.map(function (ev) { return futureEventCardHtml(ev, fd); }).join('') + '</div>' : '<p class="hint">' + (focus === 'all' ? '미출시 이벤트가 없어요.' : '이 유형의 미출시 이벤트가 없어요.') + '</p>') +
      '</section>');
    }
    return parts.join('');
  }

  function futureGachaBodyHtml(fd) {
    var counts = L.futureGachaCounts(fd);
    var filter = normalizeFutureGachaFilter(ui.future.gachaFilter);
    var list = L.futureGachasOfFilter(fd, filter);
    var parts = [];
    parts.push('<section class="section-card future-intro future-gacha-note" id="futureGachaNote">' +
      '<div class="card-title">🎰 뽑기·복각</div>' +
      '<p class="hint future-disclaimer">' + esc(L.FUTURE_GACHA_DISCLAIMER) + '</p>' +
      '<p class="hint">기준일 ' + esc(fd.generatedAt || '—') + ' · 일섭 뽑기 중 최근 1년 안에 시작한 것에서 한섭에 아직 오지 않은 뽑기만 모았어요. 예상 한섭 기간은 일섭 일정 + 약 ' + esc(String(fd.lagDays || 365)) + '일 근사치예요.</p>' +
    '</section>');
    parts.push('<div class="chip-row wrap future-chip-row" id="futureGachaChips" role="group" aria-label="뽑기·복각 필터">' + futureGachaFilterChipsHtml(counts) + '</div>');
    parts.push('<div class="future-pickup-view-row" id="futurePickupViewRow">' +
      '<span class="future-pickup-view-title">카드 일러스트</span>' +
      '<div class="chip-row wrap future-pickup-view-chips" id="futurePickupViewChips" role="group" aria-label="각전·각후 보기">' + futurePickupViewChipsHtml() + '</div>' +
    '</div>');
    parts.push('<p class="hint future-gacha-summary" id="futureGachaSummary">예상 한섭 뽑기 <b>' + counts.total + '</b>개 · 복각·재등장 <b>' + counts.rerun + '</b> · 한정·페스 <b>' + counts.limitedFes + '</b> · 생일 <b>' + counts.birthday + '</b> · 통상 <b>' + counts.normalAll + '</b> (특수·유료 ' + counts.other + ' 포함)</p>');
    if (list.length) {
      parts.push('<div class="future-gacha-list" id="futureGachaList">' + list.map(function (g) { return futureGachaCardHtml(g, fd); }).join('') + '</div>');
    } else {
      parts.push('<section class="section-card future-empty" id="futureGachaList"><p class="hint">이 분류의 예상 뽑기가 없어요.\n다른 필터를 골라 보세요.</p></section>');
    }
    return parts.join('');
  }

  function futureSongsBodyHtml(fd) {
    var upcoming = L.futureSongsOfKind(fd, 'krUpcoming');
    var jpOnly = L.futureSongsOfKind(fd, 'jpOnly');
    var released = L.futureSongsOfKind(fd, 'krReleased');
    var jpOnlyFuture = jpOnly.filter(function (s) { return !s.stale; });
    var jpOnlyStale = jpOnly.filter(function (s) { return s.stale; });
    var parts = [];
    parts.push(futureIntroHtml(fd));
    if (released.length) {
      parts.push('<section class="section-card future-section" id="futureReleased">' +
        '<div class="card-title">최근 한섭 출시 <span class="future-count">' + released.length + '곡</span></div>' +
        '<p class="hint">한섭에 막 출시된 곡이에요. 한섭 곡 목록(곡 기록 DB)에는 다음 데이터 갱신 때 들어가요.</p>' +
        '<div class="future-song-list">' + released.map(futureSongRowHtml).join('') + '</div>' +
      '</section>');
    }
    parts.push('<section class="section-card future-section" id="futureUpcoming">' +
      '<div class="card-title">한섭 출시 예정 곡 <span class="future-count">' + upcoming.length + '곡</span></div>' +
      '<p class="hint">한섭 마스터 DB에 공식 출시일이 등록된 곡이에요. 누르면 바로 기록할 수 있어요.</p>' +
      (upcoming.length ? '<div class="future-song-list">' + upcoming.map(futureSongRowHtml).join('') + '</div>' : '<p class="hint">아직 예정된 곡이 없어요.</p>') +
    '</section>');
    parts.push('<section class="section-card future-section" id="futureJpOnly">' +
      '<div class="card-title">일섭 선행 곡 <span class="future-count">' + jpOnly.length + '곡</span></div>' +
      '<p class="hint">한섭에는 아직 없는 일섭 곡이에요. 예상 한섭 출시일은 <b>일섭 출시일 + 약 1년(' + esc(String(fd.lagDays || 365)) + '일)</b> 근사치예요. 누르면 일섭 기준 난이도로 바로 기록할 수 있어요.</p>' +
      '<div class="future-song-list">' + jpOnlyFuture.map(futureSongRowHtml).join('') + '</div>' +
      (jpOnlyStale.length ? '<div class="future-stale-head">기대 시점이 이미 지난 곡 · 한섭 미출시</div><div class="future-song-list">' + jpOnlyStale.map(futureSongRowHtml).join('') + '</div>' : '') +
    '</section>');
    return parts.join('');
  }

  function renderFutureScreen() {
    var view = normalizeFutureView(ui.future.view);
    ui.future.view = view;
    ui.future.eventFilter = normalizeFutureEventFilter(ui.future.eventFilter);
    ui.future.focusFilter = normalizeFutureFocusFilter(ui.future.focusFilter);
    ui.future.gachaFilter = normalizeFutureGachaFilter(ui.future.gachaFilter);
    ui.future.pickupView = normalizeFuturePickupView(ui.future.pickupView);
    var fd = L.getFutureData();
    var body;
    if (!fd) {
      body = '<section class="section-card future-empty"><p class="hint">미래시 데이터를 불러오지 못했어요.\n인터넷 연결을 확인한 뒤 다시 시도해 주세요.</p>' +
        '<button type="button" class="btn-outline btn-block" data-action="future-retry">다시 불러오기</button></section>';
    } else if (view === 'gacha') {
      body = futureGachaBodyHtml(fd);
    } else if (view === 'songs') {
      body = futureSongsBodyHtml(fd);
    } else {
      body = futureEventsBodyHtml(fd);
    }
    $('screen').innerHTML = '<div class="screen-col">' +
      futureHeaderHtml() +
      '<div class="scroll-area" id="pageScroll"><div class="page-pad future-pad">' + body + '</div></div>' +
    '</div>';
    ensureNotifyBell();
  }

  function switchFutureView(view) {
    var next = normalizeFutureView(view);
    if (ui.future.view === next) return;
    ui.future.view = next;
    if (ui.tab === 'future') {
      renderFutureScreen();
      var sc = $('pageScroll');
      if (sc) sc.scrollTop = 0;
    }
  }

  /** v1.2.2 미래시 필터 변경 — 화면을 다시 그리고 맨 위로 올린다. (v1.2.3: 'focus' 이벤트 유형 필터 포함 · v1.2.4: 'pickupView' 각전/각후 보기) */
  function setFutureFilter(kind, value) {
    if (kind === 'event') {
      var ef = normalizeFutureEventFilter(value);
      if (ui.future.eventFilter === ef) return;
      ui.future.eventFilter = ef;
    } else if (kind === 'focus') {
      var ff = normalizeFutureFocusFilter(value);
      if (ui.future.focusFilter === ff) return;
      ui.future.focusFilter = ff;
    } else if (kind === 'pickupView') {
      var pv = normalizeFuturePickupView(value);
      if (ui.future.pickupView === pv) return;
      // 각전/각후 보기 전환은 보고 있던 카드 위치를 그대로 유지한다.
      var keep = ui.tab === 'future' ? $('pageScroll') : null;
      var top = keep ? keep.scrollTop : 0;
      ui.future.pickupView = pv;
      if (ui.tab === 'future') {
        renderFutureScreen();
        var sc2 = $('pageScroll');
        if (sc2) sc2.scrollTop = top;
      }
      return;
    } else {
      var gf = normalizeFutureGachaFilter(value);
      if (ui.future.gachaFilter === gf) return;
      ui.future.gachaFilter = gf;
    }
    if (ui.tab === 'future') {
      renderFutureScreen();
      var sc = $('pageScroll');
      if (sc) sc.scrollTop = 0;
    }
  }

  /** v1.2.5 카드 라이트박스 내용 — mode 'pair' = 각전·각후 큰 비교 / mode 'zoom' = 한 장 전체 화면 확대(각전|각후 전환 · 탭하면 원본 크기)
   *  어느 모드에서든 맨 위에 캐릭터 한국어 풀네임(fullName)을 크게 보여 준다. */
  function futureCardLightboxInner(info, state) {
    var phases = state.phases;
    var hasAfter = phases.indexOf('after') >= 0;
    var normalUrl = L.futureCardFullUrl(info.ab, false);
    var afterUrl = hasAfter ? L.futureCardFullUrl(info.ab, true) : '';
    var rarityLabel = L.futureRarityLabel(info.rarity);
    var attrLabel = L.futureAttrLabel(info.attr);
    var color = /^#[0-9A-Fa-f]{6}$/.test(info.color || '') ? info.color : '#8A94AD';
    var ink = futureInkFor(color);
    var initial = String(info.name || '?').slice(0, 1);
    var fullName = info.fullName || info.name || '';
    var headHtml = '<div class="modal-head future-light-head">' +
        '<div class="future-light-title">' +
          '<span class="future-light-face" style="--char-color:' + esc(color) + ';--char-ink:' + esc(ink) + '">' + esc(initial) + '</span>' +
          '<div class="future-light-text">' +
            '<h2 class="future-light-name">' + esc(fullName) + '</h2>' +
            '<div class="future-light-badges">' +
              '<span class="future-light-chip">' + esc(info.name) + '</span>' +
              (rarityLabel ? '<span class="future-pickup-rarity r-' + esc(info.rarity) + '">' + esc(rarityLabel) + '</span>' : '') +
              (attrLabel ? '<span class="future-attr-badge attr-' + esc(info.attr) + '">' + esc(attrLabel) + '</span>' : '') +
            '</div>' +
          '</div>' +
          '<button type="button" class="icon-btn future-light-close" data-action="future-light-close" aria-label="닫기">' + icon('close', 18) + '</button>' +
        '</div>' +
      '</div>';
    if (state.mode === 'zoom') {
      var phase = state.phase === 'after' && hasAfter ? 'after' : 'normal';
      var isAfter = phase === 'after';
      var url = isAfter ? afterUrl : normalUrl;
      var phaseShort = isAfter ? '각후' : '각전';
      var phaseLong = isAfter ? '각후 (특훈 후)' : '각전 (특훈 전)';
      var switchHtml = hasAfter
        ? '<div class="future-zoom-switch" role="group" aria-label="각전·각후 전환">' +
            '<button type="button" class="future-zoom-phase is-normal' + (!isAfter ? ' selected' : '') + '" data-action="future-light-phase" data-phase="normal" aria-pressed="' + (!isAfter) + '">각전</button>' +
            '<button type="button" class="future-zoom-phase is-after' + (isAfter ? ' selected' : '') + '" data-action="future-light-phase" data-phase="after" aria-pressed="' + isAfter + '">각후</button>' +
          '</div>'
        : '';
      return headHtml +
        '<div class="future-zoom-stage">' +
          '<div class="future-zoom-topline">' +
            '<button type="button" class="future-zoom-back" data-action="future-light-back">' + icon('chevronLeft', 14) + ' 비교 보기</button>' +
            '<span class="future-zoom-phase-label is-' + phase + '">' + phaseLong + '</span>' +
            switchHtml +
          '</div>' +
          '<div class="future-zoom-scroll' + (state.zoomed ? ' is-zoomed' : '') + '">' +
            '<button type="button" class="future-zoom-canvas' + (state.zoomed ? ' is-zoomed' : '') + '" data-action="future-light-toggle-zoom" aria-label="' + esc(state.zoomed ? '화면에 맞추기' : '원본 크기로 더 크게 보기') + '">' +
              '<img class="future-light-img future-zoom-img" src="' + esc(url) + '" alt="' + esc(fullName + ' ' + phaseLong + ' 일러스트') + '" decoding="async" referrerpolicy="no-referrer">' +
              '<span class="future-light-miss">' + phaseShort + ' 그림을 불러오지 못했어요.</span>' +
            '</button>' +
          '</div>' +
          '<div class="future-zoom-foot">' +
            '<span class="future-zoom-name-caption">' + esc(fullName) + '</span>' +
            (state.zoomed
              ? '<span class="future-zoom-hint">탭해서 화면에 맞추기 · 밀어서 자세히 보기</span>'
              : '<span class="future-zoom-hint">' + icon('zoom', 13) + ' 탭하면 원본 크기로 더 크게</span>') +
          '</div>' +
        '</div>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn-outline" data-action="future-light-back">' + icon('chevronLeft', 15) + ' 각전·각후 비교</button>' +
          '<button type="button" class="btn-primary" data-action="future-light-close">닫기</button>' +
        '</div>';
    }
    function fig(cls, phase, label, sub, url) {
      return '<button type="button" class="future-light-fig ' + cls + '" data-action="future-light-zoom" data-phase="' + phase + '" aria-label="' + esc(fullName + ' ' + label + ' 크게 보기') + '">' +
          '<img class="future-light-img" src="' + esc(url) + '" alt="' + esc(fullName + ' ' + label + ' 일러스트') + '" decoding="async" referrerpolicy="no-referrer">' +
          '<span class="future-light-figcap">' + label + '<small>' + sub + '</small></span>' +
          '<span class="future-light-zoomtag">' + icon('zoom', 12) + ' 탭하여 확대</span>' +
          '<span class="future-light-miss">' + label + ' 그림을 불러오지 못했어요.</span>' +
        '</button>';
    }
    return headHtml +
      '<div class="modal-scroll future-light-body' + (hasAfter ? '' : ' is-single') + '">' +
        fig('is-normal', 'normal', '각전', '특훈 전', normalUrl) +
        (hasAfter ? fig('is-after', 'after', '각후', '특훈 후', afterUrl) : '') +
        '<p class="hint future-light-note">' + (hasAfter ? '각전(특훈 전) · 각후(특훈 후) 일러스트예요. 그림을 누르면 한 장을 전체 화면으로 더 크게 볼 수 있어요.' : '생일 카드는 각전 일러스트만 있어요. 그림을 누르면 전체 화면으로 더 크게 볼 수 있어요.') + '</p>' +
      '</div>' +
      '<div class="modal-actions">' +
        '<button type="button" class="btn-primary" data-action="future-light-close">닫기</button>' +
      '</div>';
  }

  /** v1.2.5 카드 라이트박스 — 각전·각후 큰 비교 → 그림을 누르면 전체 화면 확대(각전|각후 전환 · 탭하면 원본 크기). 뽑기 카드·이벤트 ★4 카드 공용. */
  function openFutureCardLightbox(target) {
    if (!target || !target.dataset) return null;
    var info = {
      ab: L.sanitizeFutureCardAb(target.dataset.ab),
      name: target.dataset.name || '',
      fullName: target.dataset.fullName || target.dataset.name || '',
      rarity: target.dataset.rarity || '',
      attr: target.dataset.attr || '',
      color: target.dataset.color || '',
      hasAfter: target.dataset.hasAfter === '1'
    };
    if (!info.ab) return null;
    var layer = createModalLayer();
    layer.classList.add('future-light-layer');
    var card = layer.querySelector('.modal-card');
    card.classList.add('future-light-card');
    var state = {
      mode: 'pair',
      phase: 'normal',
      phases: L.futureCardPhases({ rarity: info.rarity, ab: info.ab }),
      zoomed: false
    };
    function paint() {
      card.classList.toggle('is-zoom', state.mode === 'zoom');
      card.classList.toggle('is-pair', state.mode === 'pair');
      card.innerHTML = futureCardLightboxInner(info, state);
    }
    function safePhase(ph) {
      return ph === 'after' && state.phases.indexOf('after') >= 0 ? 'after' : 'normal';
    }
    paint();
    var entry = { el: layer, type: 'modal' };
    card.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-action]') : null;
      if (!a) return;
      var act = a.dataset.action;
      if (act === 'future-light-close') { closeModal(entry); return; }
      if (act === 'future-light-zoom') {
        state.mode = 'zoom';
        state.phase = safePhase(a.dataset.phase);
        state.zoomed = false;
        paint();
        return;
      }
      if (act === 'future-light-back') {
        state.mode = 'pair';
        state.zoomed = false;
        paint();
        return;
      }
      if (act === 'future-light-phase') {
        var nextPh = safePhase(a.dataset.phase);
        if (nextPh !== state.phase) {
          state.phase = nextPh;
          state.zoomed = false;
          paint();
        }
        return;
      }
      if (act === 'future-light-toggle-zoom') {
        // 원본 크기로 키울 때는 누른 지점 근처가 화면 가운데 오도록 스크롤한다.
        var cx = 0.5, cy = 0.5;
        if (e.clientX != null && a.getBoundingClientRect && e.target && e.target.getBoundingClientRect) {
          var r = e.target.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            cx = (e.clientX - r.left) / r.width;
            cy = (e.clientY - r.top) / r.height;
          }
        }
        state.zoomed = !state.zoomed;
        paint();
        var sc = card.querySelector('.future-zoom-scroll');
        if (sc && state.zoomed) {
          sc.scrollLeft = Math.max(0, Math.round(cx * sc.scrollWidth - sc.clientWidth / 2));
          sc.scrollTop = Math.max(0, Math.round(cy * sc.scrollHeight - sc.clientHeight / 2));
        }
      }
    });
    addModal(entry);
    return entry;
  }

  // ---------------------------------------------------------------- 설정 화면

  function starrySvg() {
    // 안드로이드 Compose 의 StarryBackdrop 과 비슷한 별밭을 고정 시드로 만든다.
    var seed = 20241224;
    function rnd() {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    var W = 320, H = 110;
    var out = '';
    for (var i = 0; i < 46; i++) {
      var x = rnd() * W, y = rnd() * H;
      var r = 0.6 + rnd() * 1.4;
      var alpha = 0.2 + rnd() * 0.55;
      if (rnd() < 0.15) {
        var R = r * 3.6, k = R * 0.14;
        out += '<path d="M' + x.toFixed(1) + ' ' + (y - R).toFixed(1) + ' Q' + (x + k).toFixed(1) + ' ' + (y - k).toFixed(1) + ' ' + (x + R).toFixed(1) + ' ' + y.toFixed(1) +
          ' Q' + (x + k).toFixed(1) + ' ' + (y + k).toFixed(1) + ' ' + x.toFixed(1) + ' ' + (y + R).toFixed(1) +
          ' Q' + (x - k).toFixed(1) + ' ' + (y + k).toFixed(1) + ' ' + (x - R).toFixed(1) + ' ' + y.toFixed(1) +
          ' Q' + (x - k).toFixed(1) + ' ' + (y - k).toFixed(1) + ' ' + x.toFixed(1) + ' ' + (y - R).toFixed(1) + ' Z" fill="#FFFFFF" fill-opacity="' + Math.min(1, alpha + 0.15).toFixed(2) + '"/>';
      } else {
        out += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="#FFFFFF" fill-opacity="' + alpha.toFixed(2) + '"/>';
      }
    }
    return '<svg class="hero-stars" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs><radialGradient id="heroGlow" cx="84%" cy="10%" r="75%"><stop offset="0%" style="stop-color:var(--accent)" stop-opacity="0.45"/><stop offset="100%" style="stop-color:var(--accent)" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#heroGlow)"/>' + out + '</svg>';
  }

  function profileHeroHtml() {
    var p = data.profile;
    return '<div class="hero">' + starrySvg() +
      '<div class="hero-content">' +
        avatarHtml(p.photoData, p.favoriteUnit, 54, 'hero-avatar') +
        '<div class="hero-text">' +
          '<div class="hero-name">' + adminDisplayNameHtml(p.nickname || '이치카 팬', authUserIsAdmin()) + '</div>' +
          '<div class="hero-line">Lv. ' + p.playerRank + ' · ' + esc(L.unitOf(p.favoriteUnit).label) + '</div>' +
          '<div class="hero-line dim">최애: ' + esc(p.favoriteCharacter || '호시노 이치카') + '</div>' +
          (p.bio ? '<div class="hero-bio">' + esc(p.bio) + '</div>' : '') +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function updateHero() {
    var h = $('heroCard');
    if (h) h.innerHTML = profileHeroHtml();
  }

  function profileFormInner() {
    var p = data.profile;
    var unitChips = L.UNITS.map(function (u) {
      var sel = p.favoriteUnit === u.name;
      return '<button type="button" class="choice-chip' + (sel ? ' selected' : '') + '" data-action="pick-fav-unit" data-unit="' + u.name + '" aria-pressed="' + sel + '">' + esc(u.label) + '</button>';
    }).join('');
    return '<div class="photo-editor" data-source="profile">' + photoEditorInner('profile') + '</div>' +
      '<div class="card-title">프로필 편집</div>' +
      '<label class="field-label" for="pfNickname">닉네임</label>' +
      '<input class="input" id="pfNickname" type="text" maxlength="20" autocomplete="off" placeholder="이치카 팬" value="' + esc(p.nickname) + '">' +
      '<label class="field-label" for="pfRank">플레이어 랭크</label>' +
      '<input class="input num-input" id="pfRank" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" data-max="4" autocomplete="off" placeholder="1" value="' + esc(p.playerRank) + '">' +
      '<div class="field-label">즐겨찾는 유닛</div>' +
      '<div class="chip-row wrap">' + unitChips + '</div>' +
      '<label class="field-label" for="pfCharacter">최애 캐릭터</label>' +
      '<input class="input" id="pfCharacter" type="text" maxlength="30" autocomplete="off" placeholder="호시노 이치카" value="' + esc(p.favoriteCharacter) + '">' +
      '<label class="field-label" for="pfBio">한 줄 메모</label>' +
      '<textarea class="textarea" id="pfBio" rows="2" maxlength="200" placeholder="예: Leo/need 노래방 가고 싶다">' + esc(p.bio) + '</textarea>' +
      '<button type="button" class="btn-primary btn-block" data-action="save-profile" style="margin-top:12px">프로필 저장</button>';
  }

  function themeSectionInner() {
    var s = data.settings;
    var swatches = L.THEME_UNIT_NAMES.map(function (name) {
      var u = L.unitOf(name);
      var t = L.themeFor(name);
      var sel = s.themeUnit === name;
      return '<button type="button" class="theme-swatch' + (sel ? ' is-selected' : '') + '" data-action="pick-theme" data-unit="' + name + '" aria-pressed="' + sel + '" aria-label="' + esc(u.shortLabel) + ' 테마" style="background:linear-gradient(135deg, ' + t.gradient[0] + ', ' + t.gradient[1] + ' 55%, ' + t.gradient[2] + ')">' +
        (sel ? '<span class="theme-check">' + icon('check', 11) + '</span>' : '') +
        '<span class="theme-swatch-name">' + esc(u.shortLabel) + '</span>' +
        (sel ? '<span class="theme-swatch-sub">선택됨</span>' : '') +
      '</button>';
    }).join('');
    var modes = L.APPEARANCES.map(function (m) {
      var sel = s.appearance === m.name;
      return '<button type="button" class="choice-chip' + (sel ? ' selected' : '') + '" data-action="pick-appearance" data-mode="' + m.name + '" aria-pressed="' + sel + '">' + esc(m.label) + '</button>';
    }).join('');
    return '<div class="card-title">테마 설정</div>' +
      '<div class="field-label">유닛 강조 테마</div>' +
      '<div class="theme-grid">' + swatches + '</div>' +
      '<div class="field-label">화면 모드</div>' +
      '<div class="mode-row">' + modes + '</div>' +
      '<div class="caption" style="margin-top:2px">기본값은 라이트 모드예요. 언제든 시스템 · 다크로 바꿀 수 있어요.</div>';
  }

  function refreshThemeSection() {
    var s = $('themeSection');
    if (s) s.innerHTML = themeSectionInner();
  }

  function dataSectionInner() {
    return '<div class="card-title">데이터 백업 / 복원</div>' +
      '<p class="hint">곡·채보 기록, 프로필과 테마 설정을 JSON 파일 하나로 백업해요.</p>' +
      '<div class="btn-stack">' +
        '<button type="button" class="btn-primary btn-block" data-action="export-json">' + icon('download', 17) + 'JSON 파일로 내보내기</button>' +
        '<button type="button" class="btn-outline btn-block" data-action="copy-json">' + icon('copy', 17) + '백업 JSON을 클립보드에 복사</button>' +
        '<button type="button" class="btn-outline btn-block" data-action="import-json">' + icon('upload', 17) + 'JSON 파일에서 복원하기</button>' +
        '<button type="button" class="btn-outline btn-block" data-action="resync-db">' + icon('refresh', 17) + '한섭 전곡 DB 다시 동기화</button>' +
      '</div>' +
      '<input type="file" id="importFile" accept=".json,application/json,text/plain" hidden>' +
      '<p class="hint">빠진 곡과 비어 있는 난이도 레벨만 채워 넣어요. 내가 적은 클리어·스코어·즐겨찾기 기록은 그대로 유지됩니다.</p>' +
      '<p class="hint">복원하면 지금 기기의 기록을 백업 내용으로 덮어씁니다.</p>';
  }

  /** 설정 탭 문의하기 카드 (v1.5.1 — mailto 대신 앱 안 모달을 바로 연다 · v1.5.3 이메일 주소 문구 제거) */
  function inquirySectionInner() {
    return '<div class="card-title">문의하기</div>' +
      '<p class="hint">앱 안에서 바로 문의를 남길 수 있어요. 불편한 점이나 건의할 내용을 적어 주시면 확인 후 회신처(또는 가입 이메일)로 안내해 드려요.</p>' +
      '<button type="button" class="btn-primary btn-block inquiry-open-btn" data-action="inquiry-open">' + icon('mail', 17) + '문의하기</button>';
  }

  /** v1.5.1 앱 내 문의하기 모달 — 제목(1~60) · 내용(1~1000) · 회신처(선택) → Firestore inquiries/{id} */
  function inquiryFormInner() {
    var user = currentAuthUser();
    var contact = L.inquiryDefaultContact(user);
    return '<div class="modal-head inquiry-form-head">' +
        '<h2 class="form-title">문의하기</h2>' +
        '<button type="button" class="icon-btn inquiry-form-close" data-action="inquiry-form-close" aria-label="닫기">' + icon('close', 18) + '</button>' +
      '</div>' +
      '<div class="modal-scroll form-body inquiry-form-body">' +
        '<label class="field-label inquiry-label" for="inquiryTitleInput">제목 <span class="field-required">*</span><span class="char-count" id="inquiryTitleCount">0/' + L.INQUIRY_TITLE_MAX + '</span></label>' +
        '<input class="input" id="inquiryTitleInput" type="text" maxlength="' + L.INQUIRY_TITLE_MAX + '" autocomplete="off" placeholder="예: 곡 검색이 안 돼요" aria-label="문의 제목">' +
        '<label class="field-label inquiry-label" for="inquiryBodyInput">내용 <span class="field-required">*</span><span class="char-count" id="inquiryBodyCount">0/' + L.INQUIRY_BODY_MAX + '</span></label>' +
        '<textarea class="textarea inquiry-body-input" id="inquiryBodyInput" rows="7" maxlength="' + L.INQUIRY_BODY_MAX + '" placeholder="불편한 점이나 건의할 내용을 적어 주세요. (최대 ' + L.INQUIRY_BODY_MAX + '자)" aria-label="문의 내용"></textarea>' +
        '<label class="field-label inquiry-label" for="inquiryContactInput">회신받을 이메일/아이디 <span class="field-optional">(선택)</span></label>' +
        '<input class="input" id="inquiryContactInput" type="text" maxlength="' + L.INQUIRY_CONTACT_MAX + '" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="예: name@example.com 또는 @아이디" aria-label="회신받을 이메일 또는 아이디" value="' + esc(contact) + '">' +
        '<div class="caption inquiry-contact-caption">' + (user ? '로그인 중이고 실제 이메일 계정이면 가입한 이메일이 자동으로 채워져요. 비워 두어도 문의는 접수돼요.' : '답변을 받을 이메일이나 @아이디를 적어 주세요(선택). 비워 두어도 문의는 접수돼요.') + '</div>' +
        '<div class="friend-message inquiry-form-message" id="inquiryFormMessage" role="status" hidden></div>' +
      '</div>' +
      '<div class="modal-actions">' +
        '<button type="button" class="btn-outline" data-action="inquiry-form-close">취소</button>' +
        '<button type="button" class="btn-primary" id="inquirySubmitBtn" data-action="inquiry-submit">' + icon('mail', 16) + '<span>보내기</span></button>' +
      '</div>';
  }

  /** v1.1.7: prefill({ title, body }) 을 넘기면 제목 · 내용을 미리 채워서 연다 (비밀번호 재설정 요청 등) */
  function openInquiryModal(prefill) {
    var opts = prefill && typeof prefill === 'object' ? prefill : {};
    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('form-card', 'inquiry-form-card');
    card.innerHTML = inquiryFormInner();
    var prefillTitle = card.querySelector('#inquiryTitleInput');
    var prefillBody = card.querySelector('#inquiryBodyInput');
    if (prefillTitle && typeof opts.title === 'string' && opts.title) prefillTitle.value = opts.title.slice(0, L.INQUIRY_TITLE_MAX);
    if (prefillBody && typeof opts.body === 'string' && opts.body) prefillBody.value = opts.body.slice(0, L.INQUIRY_BODY_MAX);
    var entry = { el: layer, type: 'modal' };
    var busy = false;

    function field(id) { return card.querySelector('#' + id); }
    function updateCounts() {
      var t = field('inquiryTitleInput'), b = field('inquiryBodyInput');
      var tc = card.querySelector('#inquiryTitleCount'), bc = card.querySelector('#inquiryBodyCount');
      if (t && tc) tc.textContent = t.value.length + '/' + L.INQUIRY_TITLE_MAX;
      if (b && bc) bc.textContent = b.value.length + '/' + L.INQUIRY_BODY_MAX;
    }
    /** 안내 메시지 (v1.5.3: 이메일 보조 링크 없음 — 실패 시 재시도 안내만) */
    function setMessage(text, kind) {
      var el = card.querySelector('#inquiryFormMessage');
      if (el) {
        el.hidden = !text;
        el.className = 'friend-message inquiry-form-message' + (text ? (kind === 'error' ? ' is-error' : (kind === 'ok' ? ' is-ok' : '')) : '');
        el.textContent = text || '';
        el.setAttribute('role', kind === 'error' ? 'alert' : 'status');
      }
    }
    function setBusy(next) {
      busy = next;
      var btn = card.querySelector('#inquirySubmitBtn');
      var label = btn ? btn.querySelector('span') : null;
      if (btn) btn.disabled = busy;
      if (label) label.textContent = busy ? '보내는 중…' : '보내기';
      ['inquiryTitleInput', 'inquiryBodyInput', 'inquiryContactInput'].forEach(function (id) {
        var el = field(id);
        if (el) el.disabled = busy;
      });
    }
    function submitInquiry() {
      if (busy) return;
      var titleEl = field('inquiryTitleInput'), bodyEl = field('inquiryBodyInput'), contactEl = field('inquiryContactInput');
      var title = titleEl ? titleEl.value : '';
      var body = bodyEl ? bodyEl.value : '';
      var contact = contactEl ? contactEl.value : '';
      var user = currentAuthUser();
      var built = L.buildInquiryDoc({ title: title, body: body, contact: contact }, {
        uid: user ? user.uid : 'guest',
        username: user ? user.username : '',
        email: user ? user.email : '',
        nickname: data.profile.nickname
      });
      if (!built.ok) {
        setMessage(built.error, 'error');
        var focusEl = L.inquiryTitleError(title) ? titleEl : bodyEl;
        if (focusEl) { try { focusEl.focus(); } catch (e) { /* 무시 */ } }
        return;
      }
      if (!cloudAvailable()) {
        setMessage('지금은 문의를 보낼 수 없어요.\n잠시 뒤 다시 시도해 주세요.', 'error');
        return;
      }
      setMessage('', '');
      setBusy(true);
      window.SekaiCloud.createInquiry(built.doc).then(function () {
        setBusy(false);
        closeModal(entry);
        showToast('문의가 접수됐어요!');
      }, function (err) {
        setBusy(false);
        setMessage('문의를 보내지 못했어요.\n잠시 뒤 다시 시도해 주세요.', 'error');
      });
    }

    card.addEventListener('input', function (e) {
      if (e.target && (e.target.id === 'inquiryTitleInput' || e.target.id === 'inquiryBodyInput')) updateCounts();
      var msgEl = card.querySelector('#inquiryFormMessage');
      if (msgEl && !msgEl.hidden) setMessage('', '');
    });
    card.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-action]') : null;
      if (!a) return;
      if (a.dataset.action === 'inquiry-form-close') { closeModal(entry); return; }
      if (a.dataset.action === 'inquiry-submit') { submitInquiry(); return; }
    });
    addModal(entry);
    updateCounts();
    var first = card.querySelector('#inquiryTitleInput');
    if (first) { try { first.focus(); } catch (e) { /* 무시 */ } }
    return entry;
  }

  function aboutSectionInner() {
    return '<div class="about-head">' + icon('sparkle', 18) + '<span class="about-title">세카이 레코드 v' + L.APP_VERSION + '</span></div>' +
      '<p class="about-lead">모든 기록은 이 브라우저(기기)에만 저장돼요.</p>' +
      '<p class="about-desc">이벤트 순위 기능은 포함되지 않았어요. 인터넷에 연결하지 않고도 동작하는 비공식 팬메이드 기록장이고, 한섭 전곡 목록(한국어 제목·원제·유닛·난이도)이 기본으로 들어 있어요. 게임의 이미지나 음원은 포함하지 않았어요.\n설정 탭의 계정 카드에서 아이디 또는 이메일로 로그인한 뒤 "내 기록 올리기"를 누른 경우에만 내 프로필과 기록이 클라우드(Firebase)에 올라가고, 언제든 "내 공유 데이터 삭제"로 지울 수 있어요.</p>';
  }

  function isStandalone() {
    try {
      if (window.navigator.standalone === true) return true;
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
      if (window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches) return true;
    } catch (e) { /* 무시 */ }
    return false;
  }

  function installTipInner() {
    return '<div class="about-head">' + icon('phone', 18) + '<span class="about-title">홈 화면에 추가하기 (아이폰 · 안드로이드)</span></div>' +
      '<ul class="tip-list">' +
        '<li><b>아이폰 · 아이패드(Safari)</b>: 공유 버튼(↑)을 누르고 <b>홈 화면에 추가</b>를 선택하세요. 홈 화면 아이콘으로 열면 주소창 없이 전체 화면으로 열리고, 한 번 열어 두면 오프라인에서도 기록할 수 있어요.</li>' +
        '<li><b>안드로이드(Chrome)</b>: 오른쪽 위 ⋮ 메뉴에서 <b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 선택하세요.</li>' +
        '<li><b>PC(Chrome · Edge)</b>: 주소창 오른쪽의 설치 아이콘을 누르면 앱처럼 설치할 수 있어요.</li>' +
      '</ul>' +
      (isStandalone() ? '<p class="hint">지금 홈 화면 앱 모드로 실행 중이에요.</p>' : '');
  }

  function setSettingsMessage(text) {
    ui.settingsMessage = text || '';
    var el = $('settingsBanner');
    if (!el) return;
    if (!ui.settingsMessage) {
      el.hidden = true;
      el.innerHTML = '';
      return;
    }
    el.hidden = false;
    el.innerHTML = '<div class="message-banner" role="status"><span>' + esc(ui.settingsMessage) + '</span>' +
      '<button type="button" data-action="settings-banner-close" aria-label="안내 닫기">' + icon('close', 15) + '</button></div>';
  }

  function bindSettingsInputs() {
    var rank = $('pfRank');
    if (rank) {
      rank.addEventListener('input', function () {
        var digits = rank.value.replace(/\D/g, '').slice(0, 4);
        if (digits !== rank.value) rank.value = digits;
      });
    }
    var file = $('importFile');
    if (file) {
      file.addEventListener('change', function () {
        var f = file.files && file.files[0];
        if (f) onImportFileChosen(f);
      });
    }
  }

  function renderSettingsScreen() {
    $('screen').innerHTML =
      '<div class="screen-col">' +
        '<header class="topbar settings-top"><div class="title-text"><h1 class="page-title">설정</h1><p class="page-sub">계정 · 공유 · 데이터 백업 · 문의를 관리해요</p></div></header>' +
        '<div id="settingsBanner" class="settings-banner" hidden></div>' +
        '<div class="scroll-area" id="pageScroll">' +
          '<div class="page-pad settings-grid">' +
            '<section class="section-card" id="accountSection">' + accountCardInner() + '</section>' +
            '<section class="section-card" id="myShareCard">' + shareCardInner() + '</section>' +
            '<section class="section-card" id="dataSection">' + dataSectionInner() + '</section>' +
            '<section class="section-card" id="inquirySection">' + inquirySectionInner() + '</section>' +
            '<section class="section-card" id="aboutSection">' + aboutSectionInner() + '</section>' +
            '<section class="section-card" id="installTipSection">' + installTipInner() + '</section>' +
          '</div>' +
        '</div>' +
      '</div>';
    bindSettingsInputs();
    setSettingsMessage(ui.settingsMessage);
    refreshAuthFromCloud();
  }

  function saveProfileFromForm() {
    var nick = $('pfNickname'), rank = $('pfRank'), ch = $('pfCharacter'), bio = $('pfBio');
    var selectedUnitBtn = document.querySelector('#profileSection [data-action="pick-fav-unit"].selected');
    var rankDigits = rank ? rank.value.replace(/\D/g, '') : '';
    var profile = {
      nickname: nick ? nick.value : data.profile.nickname,
      playerRank: rankDigits === '' ? data.profile.playerRank : parseInt(rankDigits, 10),
      favoriteUnit: selectedUnitBtn ? selectedUnitBtn.dataset.unit : data.profile.favoriteUnit,
      favoriteCharacter: ch ? ch.value : data.profile.favoriteCharacter,
      bio: bio ? bio.value : data.profile.bio
    };
    function applySave() {
      commit(L.saveProfile(data, profile));
      var n = $('pfNickname'), r = $('pfRank'), c = $('pfCharacter'), b = $('pfBio');
      if (n) n.value = data.profile.nickname;
      if (r) r.value = String(data.profile.playerRank);
      if (c) c.value = data.profile.favoriteCharacter;
      if (b) b.value = data.profile.bio;
      updateHero();
      setSettingsMessage('프로필을 저장했어요.');
      scheduleCloudSync();
    }
    // v1.1 중복 닉네임 방지: 공백 제거·대소문자 무시로 같은 닉네임이 다른 계정의 공개 프로필에 있으면 저장을 막는다.
    // (본인 기존 닉네임은 그대로 허용 · 로그인/공유 중인 사용자만 확인 · 오프라인이거나 확인 실패 시에는 그대로 저장)
    var nextNick = L.saveProfile(data, profile).profile.nickname;
    var prevNick = data.profile.nickname;
    var user = currentAuthUser();
    var meta = cloudMeta();
    var myUid = (user && user.uid) || meta.uid || '';
    var needsCheck = cloudAvailable() && typeof window.SekaiCloud.fetchPublicProfiles === 'function'
      && !!myUid
      && L.nicknameKey(nextNick) !== L.nicknameKey(prevNick);
    if (!needsCheck) { applySave(); return; }
    setSettingsMessage('닉네임을 확인하는 중이에요…');
    window.SekaiCloud.fetchPublicProfiles().then(function (list) {
      if (L.isNicknameTaken(list, nextNick, myUid, prevNick)) {
        setSettingsMessage('이미 사용 중인 닉네임이에요. 다른 닉네임을 써 주세요.');
        var el = $('pfNickname');
        if (el) { try { el.focus(); if (el.select) el.select(); } catch (e) { /* 무시 */ } }
        return;
      }
      applySave();
    }, function () {
      // 닉네임 목록을 확인하지 못했으면(오프라인 등) 저장은 그대로 진행한다
      applySave();
    });
  }

  // ---------------------------------------------------------------- 백업 · 복원

  function exportBackupFile() {
    var json = L.exportJson(data, Date.now());
    var filename = 'sekai-record-backup-' + L.todayIso() + '.json';
    try {
      var blob = new Blob([json], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      if (a.parentNode) a.parentNode.removeChild(a);
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) {} }, 4000);
      setSettingsMessage('백업 파일을 내보냈어요. 다운로드 폴더를 확인해 주세요.');
    } catch (e) {
      setSettingsMessage('백업 파일을 만들지 못했어요. "백업 JSON을 클립보드에 복사"를 사용해 보세요.');
    }
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function copyBackupJson() {
    var json = L.exportJson(data, Date.now());
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(json).then(function () {
        setSettingsMessage('백업 JSON을 클립보드에 복사했어요.');
      }, function () {
        if (legacyCopy(json)) setSettingsMessage('백업 JSON을 클립보드에 복사했어요.');
        else setSettingsMessage('클립보드에 복사하지 못했어요. "JSON 파일로 내보내기"를 사용해 주세요.');
      });
    } else if (legacyCopy(json)) {
      setSettingsMessage('백업 JSON을 클립보드에 복사했어요.');
    } else {
      setSettingsMessage('클립보드에 복사하지 못했어요. "JSON 파일로 내보내기"를 사용해 주세요.');
    }
  }

  function onImportFileChosen(file) {
    var input = $('importFile');
    if (input) input.value = ''; // 같은 파일을 다시 고를 수 있게 비운다
    if (file.size > 5000000) {
      setSettingsMessage('파일이 너무 커요. 5MB 이하의 백업 파일만 불러올 수 있어요.');
      return;
    }
    var reader = new FileReader();
    reader.onerror = function () { setSettingsMessage('파일을 읽지 못했어요.'); };
    reader.onload = function () {
      var text = String(reader.result || '');
      var parsed = L.parseBackup(text);
      if (!parsed) {
        setSettingsMessage('백업 파일을 읽을 수 없어요. 세카이 레코드에서 내보낸 JSON인지 확인해 주세요.');
        return;
      }
      confirmDialog({
        title: '백업에서 복원할까요?',
        message: '곡 ' + parsed.songs.length + '개 · 재생 기록 ' + parsed.playLogs.length + '개\n\n지금 기기의 모든 기록을 이 백업으로 덮어씁니다. 되돌릴 수 없어요.\n(빠진 한섭 전곡 목록은 복원 뒤 다시 채워집니다.)',
        confirmLabel: '복원',
        dismissLabel: '취소',
        danger: true,
        onConfirm: function () { doRestore(parsed); }
      });
    };
    reader.readAsText(file, 'utf-8');
  }

  function doRestore(parsed) {
    var finish = function () {
      var restored = L.replaceAll(parsed, catalog || []);
      commit(restored);
      applyTheme();
      ui.settingsMessage = '백업을 복원했어요.';
      ui.scrollTops.settings = 0;
      renderTab();
      scheduleCloudSync();
    };
    if (!catalog) {
      fetchCatalog().then(function (c) { setCatalogInMemory(c); finish(); }, function () { finish(); });
    } else {
      finish();
    }
  }

  function resyncCatalogAction() {
    var run = function () {
      var result = L.resyncCatalog(data, catalog || []);
      commit(result.data);
      if (result.changed) {
        setSettingsMessage('한섭 전곡 DB를 동기화했어요. 새 곡 ' + result.addedCount + '곡 추가 · ' + result.updatedCount + '곡 정보 보완 (전체 ' + result.totalCount + '곡)');
      } else {
        setSettingsMessage('이미 한섭 전곡 DB와 같아요. (전체 ' + result.totalCount + '곡)');
      }
    };
    if (!catalog) {
      setSettingsMessage('한섭 전곡 DB를 불러오는 중이에요…');
      fetchCatalog().then(function (c) { setCatalogInMemory(c); run(); }, function () {
        setSettingsMessage('한섭 전곡 DB를 불러오지 못했어요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.');
      });
    } else {
      run();
    }
  }

  // ---------------------------------------------------------------- 아바타 · 프로필 사진 (v1.3.0)

  /**
   * 동그란 아바타. photoData 가 있으면 사진을, 없거나 불러오지 못하면 유닛 색 + 별 엠블럼을 보여 준다.
   * (사진은 Firebase Storage 없이 base64 data URL 로 profiles/{uid}.photoData · 글/댓글의 authorPhoto 에 들어간다)
   */
  function avatarHtml(photoData, unitName, size, extraClass) {
    var u = L.unitOf(unitName);
    var safe = L.sanitizePhotoData(photoData);
    var px = Math.max(16, Math.round(Number(size) || 32));
    var starSize = Math.max(11, Math.round(px * 0.52));
    var cls = 'avatar' + (safe ? ' avatar-has-photo' : '') + (extraClass ? ' ' + extraClass : '');
    return '<span class="' + cls + '" style="width:' + px + 'px;height:' + px + 'px;background:' + u.color + '" aria-hidden="true">' +
      (safe ? '<img class="avatar-img" src="' + esc(safe) + '" alt="">' : '') +
      '<span class="avatar-star">' + icon('star', starSize) + '</span>' +
    '</span>';
  }

  /** 사진 선택 · 사진 삭제 컨트롤 (프로필 → 프로필 사진) */
  function photoEditorInner(source) {
    var hasPhoto = L.hasPhotoData(data.profile.photoData);
    var src = esc(source || 'account');
    return '<div class="photo-editor-row">' +
        avatarHtml(data.profile.photoData, data.profile.favoriteUnit, 60, 'photo-editor-avatar') +
        '<div class="photo-editor-text">' +
          '<div class="photo-editor-title">프로필 사진</div>' +
          '<div class="photo-editor-desc">' + (hasPhoto ? '사진이 저장되어 있어요. 160×160 JPEG로 작게 저장돼요.' : '사진을 고르면 정사각형 160×160 JPEG로 자동으로 줄여요.') + '</div>' +
          '<div class="photo-editor-actions">' +
            '<label class="btn-outline btn-sm photo-pick-btn">사진 선택<input type="file" accept="image/*" class="photo-file-input" data-source="' + src + '" aria-label="프로필 사진 선택"></label>' +
            '<button type="button" class="btn-outline btn-sm" data-action="photo-remove" data-source="' + src + '"' + (hasPhoto ? '' : ' disabled') + '>사진 삭제</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  /** 화면에 있는 모든 사진 편집 블록을 현재 프로필 사진으로 다시 그린다. */
  function refreshPhotoEditors() {
    var blocks = document.querySelectorAll('.photo-editor');
    for (var i = 0; i < blocks.length; i++) {
      blocks[i].innerHTML = photoEditorInner(blocks[i].dataset.source || 'account');
    }
    if (ui.tab === 'account') updateHero();
  }

  /** 고른 이미지 파일을 정사각형 중앙 크롭 → 160×160 JPEG(0.72 → 필요하면 0.55) data URL 로 만든다. */
  function resizePhotoFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(String(file.type || ''))) {
        reject(new Error('이미지 파일만 선택할 수 있어요.'));
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        reject(new Error('사진 파일이 너무 커요. 15MB 이하의 사진을 선택해 주세요.'));
        return;
      }
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('사진 파일을 읽지 못했어요.')); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error('사진을 불러오지 못했어요. 다른 이미지 파일을 선택해 주세요.')); };
        img.onload = function () {
          try {
            var size = L.PHOTO_SIZE;
            var w = img.naturalWidth || img.width || size;
            var h = img.naturalHeight || img.height || size;
            var side = Math.min(w, h);
            var sx = (w - side) / 2;
            var sy = (h - side) / 2;
            var canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            var ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('canvas');
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, size, size);
            ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
            var out = String(canvas.toDataURL('image/jpeg', L.PHOTO_JPEG_QUALITY) || '');
            if (out.length > L.MAX_PHOTO_CHARS) {
              out = String(canvas.toDataURL('image/jpeg', L.PHOTO_RETRY_QUALITY) || '');
            }
            if (out.length > L.MAX_PHOTO_CHARS) {
              reject(new Error('사진 용량이 너무 커요. 다른 사진을 선택해 주세요.'));
              return;
            }
            if (!L.hasPhotoData(out)) {
              reject(new Error('사진을 처리하지 못했어요. 다른 사진을 선택해 주세요.'));
              return;
            }
            resolve(out);
          } catch (e) {
            reject(new Error('사진을 처리하지 못했어요. 다른 사진을 선택해 주세요.'));
          }
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  }

  function handlePhotoInput(input) {
    var file = input && input.files && input.files[0];
    if (input) input.value = '';
    if (!file) return;
    resizePhotoFile(file).then(function (dataUrl) {
      commit(L.saveProfile(data, Object.assign({}, data.profile, { photoData: dataUrl })));
      refreshPhotoEditors();
      showToast('프로필 사진을 저장했어요.');
      scheduleCloudSync();
    }, function (err) {
      showToast((err && err.message) || '사진을 처리하지 못했어요.');
    });
  }

  function removeProfilePhoto() {
    if (!L.hasPhotoData(data.profile.photoData)) return;
    commit(L.saveProfile(data, Object.assign({}, data.profile, { photoData: '' })));
    refreshPhotoEditors();
    showToast('프로필 사진을 삭제했어요.');
    scheduleCloudSync();
  }

  // ---------------------------------------------------------------- 커뮤니티 게시판 UI 도우미 (v1.3.0)

  /** v1.5.4 관리자 칭호 배지 — 닉네임 옆에 '관리자' 만 표시한다 (로그인 아이디 @pjs_0616 은 절대 출력하지 않는다) */
  function adminTitleBadgeHtml(isAdmin) {
    return isAdmin ? '<span class="admin-title-badge" title="관리자">관리자</span>' : '';
  }

  /** v1.1 관리자 계정은 닉네임 없이 '관리자' 하나만 표시한다 (저장된 nickname 은 그대로 두고 화면에만 치환) */
  function adminDisplayNameHtml(nickname, isAdmin) {
    return isAdmin ? adminTitleBadgeHtml(true) : esc(nickname);
  }

  function categoryClass(cat) {
    switch (cat) {
      case '공지': return 'cat-notice';
      case '이벤트런': return 'cat-event';
      case '자랑': return 'cat-show';
      case '질문': return 'cat-question';
      case '라이브 팟':
      case '친구모집': return 'cat-friend';
      case '자작패턴': return 'cat-pattern';
      default: return 'cat-chat';
    }
  }

  /** v1.2.0 자작패턴 박스: 난이도 칩 + 패턴/영상 열기 버튼(새 탭 · noopener noreferrer) */
  function patternBoxHtml(post, compact) {
    if (!post || post.category !== L.PATTERN_CATEGORY) return '';
    var level = L.sanitizeChartLevel(post.chartLevel || '');
    var url = L.sanitizeChartUrl(post.chartUrl || '');
    if (!level && !url) return '';
    var html = '<div class="pattern-box' + (compact ? ' is-compact' : '') + '">';
    if (level) html += '<span class="pattern-level-chip">난이도 <b>' + esc(level) + '</b></span>';
    if (url) {
      html += '<a class="pattern-link-btn" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" data-action="chart-link" aria-label="' + esc(post.title || '자작패턴') + ' 패턴/영상 새 탭으로 열기">' + icon('play', 13) + '<span>패턴/영상 열기</span></a>';
    } else {
      html += '<span class="pattern-link-none">링크 없음</span>';
    }
    html += '</div>';
    return html;
  }

  /** 카드에 붙는 미니 채보 배지: [MASTER] 로키 · Lv.31 · AP · 99.85% */
  function attachedRecordMiniHtml(rec) {
    if (!rec) return '';
    var d = L.DIFFICULTY_BY_NAME[rec.difficulty];
    var parts = [];
    if (rec.level > 0) parts.push('Lv.' + rec.level);
    if (rec.status && rec.status !== 'NONE') parts.push(L.statusLabel(rec.status));
    if (rec.accuracy != null) parts.push(L.formatAccuracy(rec.accuracy));
    return '<span class="attached-mini">' +
      (d ? '<span class="diff-badge diff-' + d.name + '">' + esc(d.label) + '</span>' : '') +
      '<span class="attached-mini-title">' + esc(rec.songTitle) + '</span>' +
      (parts.length ? '<span class="attached-mini-meta">' + esc(parts.join(' · ')) + '</span>' : '') +
    '</span>';
  }

  /** 상세 모달 · 작성 미리보기에 쓰는 채보 기록 카드 */
  function attachedRecordDetailHtml(rec) {
    if (!rec) return '';
    var d = L.DIFFICULTY_BY_NAME[rec.difficulty];
    var parts = [];
    if (rec.level > 0) parts.push('Lv.' + rec.level);
    if (rec.accuracy != null) parts.push('정확도 ' + L.formatAccuracy(rec.accuracy));
    if (rec.score != null) parts.push('스코어 ' + L.formatNumber(rec.score));
    return '<div class="attached-card">' +
      '<div class="attached-card-head"><span class="attached-card-label">자랑한 채보</span>' +
        (d ? '<span class="diff-badge diff-' + d.name + '">' + esc(d.label) + '</span>' : '') +
        '<span class="badge small ' + recordStatusClass(rec.status) + '">' + esc(L.statusLabel(rec.status)) + '</span>' +
      '</div>' +
      '<div class="attached-card-title">' + esc(rec.songTitle) + '</div>' +
      (parts.length ? '<div class="attached-card-meta">' + esc(parts.join(' · ')) + '</div>' : '') +
    '</div>';
  }

  /** 이벤트런 모집 정보 박스: 모집중(초록) / 마감(회색) 배지 + 시간 · 인원 · 연락 */
  function eventRunBoxHtml(ev) {
    if (!ev) return '';
    var open = ev.isOpen !== false;
    var rows = [];
    if (ev.targetTime) rows.push('<span class="eventrun-chip"><b>시간</b> ' + esc(ev.targetTime) + '</span>');
    if (ev.slots) rows.push('<span class="eventrun-chip"><b>인원</b> ' + esc(ev.slots) + '</span>');
    if (ev.contact) rows.push('<span class="eventrun-chip eventrun-contact"><b>연락</b> ' + esc(ev.contact) + '</span>');
    return '<div class="eventrun-box ' + (open ? 'is-open' : 'is-closed') + '">' +
      '<div class="eventrun-head"><span class="eventrun-status ' + (open ? 'is-open' : 'is-closed') + '">' + (open ? '모집중' : '마감') + '</span>' +
        '<span class="eventrun-title">이벤트런 모집</span></div>' +
      (rows.length ? '<div class="eventrun-rows">' + rows.join('') + '</div>' : '') +
    '</div>';
  }

  function commentHtml(c, myUid, admin, post) {
    if (!c) return '';
    var mine = !!myUid && c.authorUid === myUid;
    var canDelete = mine || !!admin;
    // v1.1.2 댓글 고정: 글 작성자 본인 또는 관리자만 — 고정된 댓글은 배지 + 맨 위 정렬
    var pinId = post && post.pinnedCommentId ? String(post.pinnedCommentId) : '';
    var pinned = !!pinId && c.id === pinId;
    var canPin = !!post && L.canPinComment(post, myUid, !!admin);
    var actions = '';
    if (canPin) {
      actions += '<button type="button" class="text-btn comment-pin' + (pinned ? ' is-pinned' : '') + '" data-action="comment-pin" data-comment-id="' + esc(c.id) + '" aria-pressed="' + (pinned ? 'true' : 'false') + '" aria-label="' + (pinned ? '댓글 고정 해제' : '댓글 고정') + '">' + (pinned ? '해제' : '고정') + '</button>';
    }
    if (canDelete) {
      actions += '<button type="button" class="text-btn comment-delete' + (mine ? '' : ' admin-comment-delete') + '" data-action="comment-delete" data-comment-id="' + esc(c.id) + '" data-own="' + (mine ? '1' : '0') + '">삭제</button>';
    }
    return '<div class="comment-item' + (pinned ? ' is-pinned' : '') + '" data-comment-id="' + esc(c.id) + '">' +
        '<button type="button" class="comment-avatar-btn"' + authorOpenAttrs(c) + '>' + avatarHtml(c.authorPhoto, c.authorUnit, 28, 'comment-avatar') + '</button>' +
        '<div class="comment-body">' +
          '<div class="comment-head">' +
            '<button type="button" class="comment-name-btn"' + authorOpenAttrs(c) + '><span class="comment-name">' + adminDisplayNameHtml(c.authorNickname, L.isAdminAuthor(c)) + '</span></button>' +
            (pinned ? '<span class="comment-pin-badge">' + esc(L.COMMENT_PIN_BADGE) + '</span>' : '') +
            '<span class="comment-time">' + esc(L.relativeTime(c.createdAt)) + '</span>' +
            (actions ? '<span class="comment-actions">' + actions + '</span>' : '') +
          '</div>' +
          '<div class="comment-text">' + esc(c.body) + '</div>' +
        '</div>' +
      '</div>';
  }

  /** 확인 버튼 하나만 있는 안내 대화상자 */
  function noticeDialog(title, message, confirmLabel) {
    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('confirm-card');
    card.innerHTML = '<div class="confirm-body"><h2 class="confirm-title">' + esc(title) + '</h2><p class="confirm-message">' + esc(message) + '</p></div>' +
      '<div class="modal-actions"><button type="button" class="btn-primary" data-action="notice-ok">' + esc(confirmLabel || '확인') + '</button></div>';
    var entry = { el: layer, type: 'modal' };
    card.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-action]') : null;
      if (a && a.dataset.action === 'notice-ok') closeModal(entry);
    });
    addModal(entry);
    return entry;
  }

  // ---------------------------------------------------------------- 친구 · 공유 화면 (Firebase)

  function cloudAvailable() {
    return !!(window.SekaiCloud && typeof window.SekaiCloud.publish === 'function');
  }

  function cloudMeta() {
    if (!cloudAvailable()) return { shareCode: '', shared: false, isPublic: false, lastSyncedAt: 0, uid: '' };
    return window.SekaiCloud.getMeta();
  }

  function cloudFriendly(err) {
    if (window.SekaiCloud && typeof window.SekaiCloud.friendlyError === 'function') return window.SekaiCloud.friendlyError(err);
    return '공유 기능을 사용할 수 없어요. 잠시 뒤 다시 시도해 주세요.';
  }

  /** 공개 친구 목록 카드용 아바타: 사진이 있으면 사진, 없으면 유닛 색 별 엠블럼 (.profile-emblem) */
  function friendAvatarHtml(photoData, unitName, size) {
    return avatarHtml(photoData, unitName, size, 'profile-emblem');
  }

  function currentAuthUser() {
    if (!cloudAvailable() || typeof window.SekaiCloud.currentUser !== 'function') return null;
    return window.SekaiCloud.currentUser();
  }

  /** 지금 로그인한 계정이 관리자(pjs_0616@sekai-record.app)인지 — UI 버튼 노출용 (실제 권한은 Firestore 규칙이 막는다) */
  function authUserIsAdmin() {
    var u = currentAuthUser();
    return !!(u && u.isAdmin);
  }

  /** v1.1.6 고유 식별코드 배지 — uid 에서 계산한 SR-XXXX-XXXX (uid 가 비면 빈 문자열) */
  function userCodeChipHtml(uid, extraClass, id) {
    var code = L.userCodeFromUid(uid);
    if (!code) return '';
    return '<span class="user-code-chip' + (extraClass ? ' ' + extraClass : '') + '"' + (id ? ' id="' + esc(id) + '"' : '') + '>' + esc(code) + '</span>';
  }

  /** 비밀번호 입력칸 + 보기/숨기기 눈 버튼 (v1.5.0) */
  function passwordFieldHtml(id, autocomplete, busy, ariaLabel) {
    return '<div class="password-field">' +
        '<input class="input password-input" id="' + id + '" type="password" maxlength="72" autocomplete="' + autocomplete + '" placeholder="6자 이상" aria-label="' + esc(ariaLabel) + '"' + (busy ? ' disabled' : '') + '>' +
        '<button type="button" class="password-toggle" data-action="toggle-password" data-target="' + id + '" aria-label="비밀번호 보기" aria-pressed="false" title="비밀번호 보기">' + icon('eye', 18) + '</button>' +
      '</div>';
  }

  /** 비밀번호 보기/숨기기 토글: type="password" ↔ "text" (aria-label 도 함께 바뀜) */
  function togglePasswordVisibility(btn) {
    var id = btn && btn.dataset ? btn.dataset.target : '';
    var input = id ? $(id) : null;
    if (!input) return;
    var show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    var label = show ? '비밀번호 숨기기' : '비밀번호 보기';
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
    btn.setAttribute('aria-pressed', show ? 'true' : 'false');
    btn.classList.toggle('is-visible', show);
    btn.innerHTML = icon(show ? 'eyeOff' : 'eye', 18);
    try { input.focus(); } catch (e) { /* 무시 */ }
  }

  /** v1.5.4 로그인 상태 유지 체크박스 — 기본 체크(true). 끄면 이 탭을 닫을 때 자동 로그아웃(SESSION) */
  function authKeepLoggedInHtml(busy) {
    var checked = ui.friends.keepLoggedIn !== false;
    return '<label class="auth-keep-row" for="authKeepLoggedIn">' +
        '<input type="checkbox" id="authKeepLoggedIn" class="auth-keep-check"' + (checked ? ' checked' : '') + (busy ? ' disabled' : '') + '>' +
        '<span class="auth-keep-text"><span class="auth-keep-title">로그인 상태 유지</span>' +
          '<span class="auth-keep-sub">끄면 이 탭을 닫을 때 자동으로 로그아웃돼요</span></span>' +
      '</label>';
  }

  /** 로그인하지 않았을 때: 로그인 / 회원가입 (아이디 또는 이메일 + 비밀번호) — 설정 탭 계정 카드 */
  function authFormInner() {
    var isSignup = ui.friends.authMode === 'signup';
    var busy = ui.friends.authBusy;
    var html = '<div class="share-card-head">' +
        '<div class="card-title">계정</div>' +
        '<span class="share-status is-private">로그인 전</span>' +
      '</div>' +
      '<div class="auth-tabs" role="tablist" aria-label="로그인 또는 회원가입">' +
        '<button type="button" class="auth-tab' + (isSignup ? '' : ' selected') + '" role="tab" aria-selected="' + (!isSignup) + '" data-action="auth-mode" data-mode="signin">로그인</button>' +
        '<button type="button" class="auth-tab' + (isSignup ? ' selected' : '') + '" role="tab" aria-selected="' + isSignup + '" data-action="auth-mode" data-mode="signup">회원가입</button>' +
      '</div>';
    if (ui.friends.authMessage) {
      html += '<div class="friend-message' + (ui.friends.authError ? ' is-error' : '') + '" id="authMessage" role="' + (ui.friends.authError ? 'alert' : 'status') + '">' + esc(ui.friends.authMessage) + '</div>';
    }
    if (isSignup) {
      html += '<label class="field-label" for="authUsernameInput">아이디</label>' +
        '<input class="input" id="authUsernameInput" type="text" maxlength="20" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="영문 소문자 · 숫자 · _ . - (3~20자)" aria-label="아이디" value="' + esc(ui.friends.authUsername || '') + '"' + (busy ? ' disabled' : '') + '>' +
        '<label class="field-label" for="authEmailInput">이메일 <span class="field-optional">(복구용 · 필수)</span></label>' +
        '<input class="input" id="authEmailInput" type="email" maxlength="254" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="예: name@example.com" aria-label="이메일" value="' + esc(ui.friends.authEmail || '') + '"' + (busy ? ' disabled' : '') + '>' +
        '<div class="caption auth-email-caption">비밀번호를 잊었을 때 재설정 메일을 받을 실제 이메일이에요. 친구에게는 보이지 않아요.</div>' +
        '<div class="caption signup-code-notice" id="signupCodeNotice">' + esc(L.USER_CODE_SIGNUP_NOTICE) + '</div>' +
        '<label class="field-label" for="authPasswordInput">비밀번호</label>' +
        passwordFieldHtml('authPasswordInput', 'new-password', busy, '비밀번호') +
        '<label class="field-label" for="authPassword2Input">비밀번호 확인</label>' +
        passwordFieldHtml('authPassword2Input', 'new-password', busy, '비밀번호 확인');
    } else {
      html += '<label class="field-label" for="authUsernameInput">' + esc(L.LOGIN_INPUT_LABEL) + '</label>' +
        '<input class="input" id="authUsernameInput" type="text" maxlength="254" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="' + esc(L.LOGIN_INPUT_PLACEHOLDER) + '" aria-label="' + esc(L.LOGIN_INPUT_LABEL) + '" value="' + esc(ui.friends.authUsername || '') + '"' + (busy ? ' disabled' : '') + '>' +
        '<label class="field-label" for="authPasswordInput">비밀번호</label>' +
        passwordFieldHtml('authPasswordInput', 'current-password', busy, '비밀번호');
    }
    html += authKeepLoggedInHtml(busy);
    html += '<button type="button" class="btn-primary btn-block" id="authSubmitBtn" data-action="auth-submit"' + (busy ? ' disabled' : '') + '>' +
        icon('users', 17) + (busy ? (isSignup ? '가입 중…' : '로그인 중…') : (isSignup ? '회원가입' : '로그인')) + '</button>' +
      '<button type="button" class="btn-outline btn-block auth-guest-btn" data-action="auth-guest"' + (busy ? ' disabled' : '') + '>' + icon('phone', 16) + '비회원으로 계속</button>';
    if (!isSignup) {
      html += '<button type="button" class="text-btn auth-find-link" data-action="auth-find-open">아이디 / 비밀번호 찾기</button>';
    }
    html += '<div class="caption">로그인하지 않아도 기록은 이 기기에 그대로 저장되고 모든 기능을 쓸 수 있어요.\n' + (isSignup ? '가입할 때 적은 이메일로 비밀번호 재설정 메일을 받을 수 있어요.' : '아이디 또는 가입한 이메일로 로그인하면 안드로이드 앱과 같은 계정으로 기록을 주고받을 수 있어요.') + '</div>';
    return html;
  }

  /** 내 공유 카드용 거병·문어 점수 배지 (이 기기 기록 기준) */
  function myRatingBadgesHtml() {
    var r = currentRating();
    return '<div class="rating-badges" id="myRatingBadges">' +
        '<span class="rating-badge geo"><span class="rating-badge-label">거병 점수</span><strong>' + L.formatNumber(r.geobyeong.score) + '</strong></span>' +
        '<span class="rating-badge muneo"><span class="rating-badge-label">문어 점수</span><strong>' + L.formatNumber(r.muneo.score) + '</strong></span>' +
      '</div>';
  }

  /** 설정 탭 — 계정 카드 (로그인 / 회원가입 / 비회원 계속 / 서버 동기화 / 로그아웃) */
  function accountCardInner() {
    if (!cloudAvailable()) {
      return '<div class="card-title">계정</div>' +
        '<p class="hint">이 브라우저에서는 로그인 기능을 사용할 수 없어요.\n기록은 이 기기에 그대로 저장돼요.</p>';
    }
    var user = currentAuthUser();
    if (!user) return authFormInner();
    var busy = ui.friends.busy;
    var admin = !!user.isAdmin;
    var html = '<div class="share-card-head">' +
        '<div class="card-title">계정</div>' +
        '<div class="account-badges">' +
          (admin ? '<span class="admin-badge" id="adminBadge" title="관리자 계정">관리자</span>' : '') +
          '<span class="account-badge" id="myAccountBadge">@' + esc(user.username) + ' 로그인 중</span>' +
        '</div>' +
      '</div>';
    if (ui.friends.authMessage) {
      html += '<div class="friend-message' + (ui.friends.authError ? ' is-error' : '') + '" id="authMessage" role="' + (ui.friends.authError ? 'alert' : 'status') + '">' + esc(ui.friends.authMessage) + '</div>';
    }
    // v1.1.6 고유 식별코드 SR-XXXX-XXXX — uid 에서 즉시 계산 (전화번호 · 이메일 · @아이디는 표시하지 않는다)
    var myCode = L.userCodeFromUid(user.uid);
    if (myCode) {
      html += '<div class="account-code-box" id="myUserCodeBox">' +
        '<div class="account-code-row">' +
          '<span class="account-code-label">' + esc(L.USER_CODE_LABEL) + '</span>' +
          '<span class="user-code-chip" id="myUserCode">' + esc(myCode) + '</span>' +
          '<button type="button" class="btn-outline btn-sm account-code-copy" data-action="copy-user-code" data-code="' + esc(myCode) + '" aria-label="식별코드 복사">' + icon('copy', 14) + esc(L.USER_CODE_COPY_LABEL) + '</button>' +
        '</div>' +
        '<div class="caption account-code-caption">' + esc(L.ACCOUNT_CODE_NOTICE) + '</div>' +
        '<button type="button" class="text-btn legacy-phone-open" data-action="legacy-phone-open">' + esc(L.LEGACY_PHONE_DELETE_LABEL) + '</button>' +
      '</div>';
    }
    html += '<button type="button" class="btn-primary btn-block" data-action="share-sync"' + (busy ? ' disabled' : '') + '>' + icon('cloud', 17) + (busy ? '처리 중…' : '내 기록 올리기 (동기화)') + '</button>' +
      '<button type="button" class="btn-outline btn-block" data-action="share-pull"' + (busy ? ' disabled' : '') + '>' + icon('refresh', 17) + '서버 기록 불러오기</button>' +
      '<button type="button" class="btn-outline btn-block" data-action="auth-signout"' + (busy ? ' disabled' : '') + '>로그아웃</button>' +
      '<div class="caption">공유 중에는 기록을 저장할 때마다 최신 내용이 자동으로 올라가요.\n로그인하면 서버에 올린 기록을 자동으로 불러와요 — 다른 기기의 기록도 로그인만 하면 이 기기에 맞춰요.</div>';
    return html;
  }

  /** 내 공유 카드의 아바타 미리보기 (사진 변경 버튼 없이 읽기 전용) */
  function shareProfilePreviewHtml(user) {
    var p = data.profile;
    var u = L.unitOf(p.favoriteUnit);
    return '<div class="share-profile-preview">' +
        avatarHtml(p.photoData, p.favoriteUnit, 44) +
        '<div class="share-profile-preview-text">' +
          '<div class="share-profile-preview-name">' + adminDisplayNameHtml(p.nickname || '이치카 팬', !!(user && user.isAdmin === true)) + '</div>' +
          '<div class="share-profile-preview-sub">Lv. ' + p.playerRank + ' · ' + esc(u.label) + (p.favoriteCharacter ? ' · ' + esc(p.favoriteCharacter) : '') + '</div>' +
        '</div>' +
      '</div>';
  }

  /** 설정 탭 — 내 공유 카드 (공개/비공개 · 친구 코드 · 아바타 미리보기 · 거병/문어 점수) */
  function shareCardInner() {
    var user = cloudAvailable() ? currentAuthUser() : null;
    var meta = cloudMeta();
    var isOn = !!(meta.shared && meta.isPublic);
    var statusText = !cloudAvailable() ? '사용 불가' : (!user ? '로그인 전' : (meta.shared ? (isOn ? '공개 중' : '비공개') : '아직 올리지 않음'));
    var html = '<div class="share-card-head">' +
        '<div class="card-title">내 공유 카드</div>' +
        '<span class="share-status ' + (isOn ? 'is-public' : 'is-private') + '">' + statusText + '</span>' +
      '</div>' +
      shareProfilePreviewHtml(user) +
      myRatingBadgesHtml();
    if (!cloudAvailable()) {
      html += '<p class="hint">이 브라우저에서는 친구 공유 기능을 사용할 수 없어요.\n기록은 이 기기에 그대로 저장돼요.</p>';
      return html;
    }
    if (!user) {
      html += '<p class="hint">로그인하면 친구 코드와 공개 설정이 만들어져요.\n로그인은 설정 탭의 계정 카드에서 할 수 있어요.</p>';
      return html;
    }
    var synced = meta.lastSyncedAt > 0 ? '마지막 동기화 ' + L.relativeTime(meta.lastSyncedAt) : '아직 클라우드에 올린 기록이 없어요';
    var busy = ui.friends.busy;
    html += '<div class="account-share-row">' +
        '<span class="caption" style="margin-top:0" id="shareSyncedLabel">' + esc(synced) + '</span>' +
      '</div>';

    if (meta.shareCode) {
      html += '<div class="code-box">' +
          '<div class="code-label">내 친구 코드</div>' +
          '<div class="friend-code" id="myFriendCode">' + esc(meta.shareCode) + '</div>' +
          '<div class="code-actions">' +
            '<button type="button" class="btn-outline btn-sm" data-action="share-copy-code">' + icon('copy', 15) + '코드 복사</button>' +
            '<button type="button" class="btn-outline btn-sm" data-action="share-copy-link">' + icon('share', 15) + '링크 공유</button>' +
          '</div>' +
        '</div>';
    }

    if (ui.friends.cardMessage) {
      html += '<div class="friend-message' + (ui.friends.cardError ? ' is-error' : '') + '" role="status">' + esc(ui.friends.cardMessage) + '</div>';
    }

    if (meta.shared) {
      html += '<div class="switch-row">' +
          '<div class="switch-text"><div class="switch-title">전체 공개 목록에 표시</div>' +
            '<div class="switch-sub">켜면 친구 코드로 찾거나 공개 목록에서 볼 수 있어요</div></div>' +
          '<button type="button" class="switch' + (meta.isPublic ? ' is-on' : '') + '" role="switch" aria-checked="' + (meta.isPublic ? 'true' : 'false') + '" aria-label="전체 공개 목록에 표시" data-action="share-toggle-public"' + (busy ? ' disabled' : '') + '><span></span></button>' +
        '</div>' +
        '<button type="button" class="text-btn danger-text" data-action="share-delete"' + (busy ? ' disabled' : '') + '>내 공유 데이터 삭제</button>';
    }

    html += '<div class="caption">공개를 켜면 전체 목록 + 친구 코드로 누구나 볼 수 있고, 끄면 나만 볼 수 있어요!\n공유 중에는 기록을 저장할 때마다 최신 내용이 자동으로 올라가요.</div>';
    return html;
  }

  /** 친구 프로필의 거병·문어 점수: 최신 프로필은 stats 값을, 예전 프로필은 기록으로 계산한 값을 쓴다. */
  function profileRating(p) {
    var st = (p && p.stats) || {};
    if (st.ratingFromRecords) {
      var r = L.computeRatingFromRecords((p && p.records) || []);
      return { geo: r.geobyeong.score, muneo: r.muneo.score };
    }
    return { geo: st.geobyeongScore || 0, muneo: st.muneoScore || 0 };
  }

  function publicProfileCardHtml(p) {
    var u = L.unitOf(p.favoriteUnit);
    var updated = p.updatedAt ? L.relativeTime(p.updatedAt) + ' 업데이트' : '업데이트 시각 없음';
    var pr = profileRating(p);
    return '<button type="button" class="profile-card" data-action="friend-open" data-uid="' + esc(p.uid) + '" aria-label="' + esc(L.adminDisplayName(p.nickname, L.isAdminProfile(p))) + ' 프로필 보기">' +
        friendAvatarHtml(p.photoData, p.favoriteUnit, 40) +
        '<span class="profile-card-body">' +
          '<span class="profile-card-top"><span class="profile-name">' + adminDisplayNameHtml(p.nickname, L.isAdminProfile(p)) + '</span><span class="profile-rank">Lv. ' + p.rank + '</span></span>' +
          '<span class="profile-card-sub"><span class="unit-dot" style="background:' + u.color + '"></span>' + esc(u.label) + (p.favoriteCharacter ? ' · ' + esc(p.favoriteCharacter) : '') + '</span>' +
          '<span class="profile-card-stats">AP ' + p.stats.apCount + ' · FC ' + p.stats.fcCount + ' · 클리어 ' + p.stats.clearCount + ' <span class="profile-card-sep">·</span> 기록 ' + p.records.length + '채보</span>' +
          '<span class="profile-card-rating">거병 ' + L.formatNumber(pr.geo) + ' · 문어 ' + L.formatNumber(pr.muneo) + '</span>' +
          '<span class="profile-card-time">' + esc(updated) + '</span>' +
        '</span>' +
        icon('chevronRight', 18, 'chev') +
      '</button>';
  }

  function publicListInner() {
    if (ui.friends.listLoading) {
      return '<div class="friend-list-state"><div class="spinner" aria-hidden="true"></div><div class="hint">공개 프로필을 불러오는 중이에요…</div></div>';
    }
    if (ui.friends.listError) {
      return '<p class="hint">' + esc(ui.friends.listError) + '</p>' +
        '<button type="button" class="btn-outline btn-block" data-action="friend-retry-list">다시 불러오기</button>';
    }
    if (!ui.friends.list.length) {
      return '<p class="hint">아직 공개로 올린 프로필이 없어요.\n내 공유 카드에서 "공개하기"를 누르면 이 목록에 가장 먼저 나타나요.</p>';
    }
    return '<div class="profile-list">' + ui.friends.list.map(publicProfileCardHtml).join('') + '</div>';
  }

  function refreshMyShareCard() {
    ensureAdminTabButton();
    var a = $('accountSection');
    if (a) a.innerHTML = accountCardInner();
    var el = $('myShareCard');
    if (el) el.innerHTML = shareCardInner();
  }

  function refreshPublicList() {
    var el = $('publicListBody');
    if (el) el.innerHTML = publicListInner();
  }

  function updateFriendSearchMessage() {
    var el = $('friendSearchMessage');
    if (!el) return;
    if (ui.friends.searchError) {
      el.innerHTML = '<div class="friend-message is-error" role="alert">' + esc(ui.friends.searchError) + '</div>';
    } else if (ui.friends.searchInfo) {
      el.innerHTML = '<div class="friend-message" role="status">' + esc(ui.friends.searchInfo) + '</div>';
    } else {
      el.innerHTML = '';
    }
  }

  function refreshFriendSearchButton() {
    var btn = $('friendSearchBtn');
    if (!btn) return;
    btn.disabled = ui.friends.searchBusy;
    btn.innerHTML = icon('users', 16) + (ui.friends.searchBusy ? '찾는 중…' : '친구 찾기');
  }

  var friendCodeTimer = null;

  function bindFriendCodeInput() {
    var input = $('friendCodeInput');
    var clear = $('friendCodeClear');
    if (!input) return;
    input.addEventListener('input', function () {
      ui.friends.searchCode = input.value.slice(0, 10);
      if (clear) clear.hidden = !input.value;
      if (ui.friends.searchError || ui.friends.searchInfo) {
        clearTimeout(friendCodeTimer);
        friendCodeTimer = setTimeout(function () {
          ui.friends.searchError = '';
          ui.friends.searchInfo = '';
          updateFriendSearchMessage();
        }, 140);
      }
    });
    input.addEventListener('search', function () { searchFriendByCode(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        searchFriendByCode();
      }
    });
    if (clear) {
      clear.addEventListener('click', function () {
        input.value = '';
        ui.friends.searchCode = '';
        clear.hidden = true;
        ui.friends.searchError = '';
        ui.friends.searchInfo = '';
        updateFriendSearchMessage();
        input.focus();
      });
    }
  }

  /** 공개 프로필 보기: 친구 코드로 찾기 + 공개 프로필 구경 (커뮤니티 → 공개 프로필 세그먼트) */
  function profilesPanelInner() {
    return '<section class="section-card" id="friendSearchCard">' +
        '<div class="card-title">친구 코드로 찾기</div>' +
        '<div class="search-box friend-code-search">' + icon('search', 18) +
          '<input id="friendCodeInput" type="search" placeholder="6자리 친구 코드 (예: SK4829)" maxlength="10" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="search" aria-label="친구 코드 입력" value="' + esc(ui.friends.searchCode) + '">' +
          '<button type="button" id="friendCodeClear" class="search-clear" aria-label="친구 코드 지우기"' + (ui.friends.searchCode ? '' : ' hidden') + '>' + icon('close', 13) + '</button>' +
        '</div>' +
        '<button type="button" class="btn-primary btn-block" id="friendSearchBtn" data-action="friend-search"' + (ui.friends.searchBusy ? ' disabled' : '') + '>' + icon('users', 16) + (ui.friends.searchBusy ? '찾는 중…' : '친구 찾기') + '</button>' +
        '<div id="friendSearchMessage"></div>' +
        '<div class="caption">친구가 "전체 공개 목록에 표시"를 켠 경우에만 코드로 찾을 수 있어요.</div>' +
      '</section>' +
      '<section class="section-card" id="publicListCard">' +
        '<div class="card-title">공개 프로필 구경</div>' +
        '<div id="publicListBody">' + publicListInner() + '</div>' +
      '</section>';
  }

  /** 프로필 탭 (v1.4.2): 프로필 배너 · 프로필 사진 · 프로필 편집 · 테마 설정 */
  function renderAccountScreen() {
    $('screen').innerHTML =
      '<div class="screen-col">' +
        '<header class="topbar">' +
          '<div class="title-text"><h1 class="page-title">프로필</h1><p class="page-sub">프로필 사진 · 정보 · 테마를 꾸며요</p></div>' +
        '</header>' +
        '<div id="settingsBanner" class="settings-banner" hidden></div>' +
        '<div class="scroll-area" id="pageScroll"><div class="page-pad profile-grid">' +
          '<div id="heroCard">' + profileHeroHtml() + '</div>' +
          '<section class="section-card" id="profileSection">' + profileFormInner() + '</section>' +
          '<section class="section-card" id="themeSection">' + themeSectionInner() + '</section>' +
        '</div></div>' +
      '</div>';
    bindSettingsInputs();
    setSettingsMessage(ui.settingsMessage);
  }

  /** 커뮤니티 허브 (v1.1.1 — 상단 세그먼트: 공지 | 게시판 | 공개 프로필) */
  function normalizeCommunitySegment(seg) {
    return seg === 'notice' || seg === 'profiles' ? seg : 'board';
  }

  function communitySegmentInner() {
    var seg = normalizeCommunitySegment(ui.community.segment);
    var defs = [{ id: 'notice', label: '공지' }, { id: 'board', label: '게시판' }, { id: 'profiles', label: '공개 프로필' }];
    return defs.map(function (d) {
      var on = seg === d.id;
      return '<button type="button" class="segment-btn' + (on ? ' selected' : '') + '" role="tab" aria-selected="' + on + '" data-action="community-segment" data-segment="' + d.id + '">' + d.label + '</button>';
    }).join('');
  }

  function isCommunityProfiles() {
    return ui.tab === 'community' && normalizeCommunitySegment(ui.community.segment) === 'profiles';
  }

  function isCommunityNotice() {
    return ui.tab === 'community' && normalizeCommunitySegment(ui.community.segment) === 'notice';
  }

  /** v1.1.1 커뮤니티 헤더 오른쪽 버튼 — 공개 프로필: 없음 · 공지: 새로고침 + (관리자만) 공지 쓰기 · 게시판: 새로고침 + 글쓰기 */
  function communityHeaderButtonsHtml(seg) {
    if (seg === 'profiles') return '';
    var refresh = '<button type="button" class="icon-btn community-refresh-btn" data-action="community-refresh" aria-label="커뮤니티 새로고침"' + (ui.community.loading ? ' disabled' : '') + '>' + icon('refresh', 19) + '</button>';
    if (seg === 'notice') {
      if (!authUserIsAdmin()) return refresh;
      return refresh + '<button type="button" class="btn-primary btn-sm community-write-btn notice-write-btn" data-action="post-compose" data-category="공지">' + icon('edit', 15) + '공지 쓰기</button>';
    }
    return refresh + '<button type="button" class="btn-primary btn-sm community-write-btn" data-action="post-compose">' + icon('edit', 15) + '글쓰기</button>';
  }

  function renderCommunityScreen() {
    var seg = normalizeCommunitySegment(ui.community.segment);
    var isProfiles = seg === 'profiles';
    var sub = isProfiles ? '친구 코드로 서로의 채보 기록을 구경해요' : (seg === 'notice' ? '운영진이 올린 공지를 확인해요' : '채보 자랑 · 질문 · 이벤트런 모집');
    $('screen').innerHTML =
      '<div class="screen-col">' +
        '<header class="topbar community-top">' +
          '<div class="title-row">' +
            '<div class="title-text"><h1 class="page-title">커뮤니티</h1><p class="page-sub">' + sub + '</p></div>' +
            '<span id="communityHeaderButtons" class="community-header-buttons">' + communityHeaderButtonsHtml(seg) + '</span>' +
          '</div>' +
          '<div class="segment-row compact" role="tablist" aria-label="커뮤니티 보기">' + communitySegmentInner() + '</div>' +
        '</header>' +
        '<div class="scroll-area" id="pageScroll"><div class="page-pad ' + (isProfiles ? 'profiles-grid' : 'board-grid') + '">' +
          (isProfiles ? profilesPanelInner() : communityPanelInner()) +
        '</div></div>' +
      '</div>';
    if (isProfiles) {
      bindFriendCodeInput();
      updateFriendSearchMessage();
      refreshAuthFromCloud();
      ensurePublicList();
    } else {
      refreshAuthFromCloud();
      // 이미 불러온 목록이 있으면 다시 들어올 때마다 새 글을 조용히 갱신한다.
      ensureCommunityPosts(ui.community.loaded === true);
    }
    ensureNotifyBell();
  }

  function switchCommunitySegment(seg) {
    var next = normalizeCommunitySegment(seg);
    if (normalizeCommunitySegment(ui.community.segment) === next) return;
    ui.community.segment = next;
    if (next === 'notice' || next === 'profiles') ui.community.category = null;
    if (ui.tab === 'community') {
      renderCommunityScreen();
      var sc = $('pageScroll');
      if (sc) sc.scrollTop = 0;
    }
  }

  // ------------------------------------------------ 커뮤니티 게시판 (v1.3.0)

  function communityCategories() {
    // v1.1.1: 게시판 탭은 일반 글 전용 — 공지는 `공지` 탭으로 분리해 칩에서 뺀다 (전체 · 자랑 · 질문 · 잡담 · 라이브 팟 · 이벤트런)
    return [{ value: '', label: '전체' }].concat(L.BOARD_FILTER_CATEGORIES.map(function (c) { return { value: c, label: c }; }));
  }

  /** v1.5.3 최신 공지글 배너 — 게시판 | 공개 프로필 토글 바로 아래 · 카테고리 필터 칩 바로 위.
   *  공지글이 1건도 없으면 빈 문자열(배너 숨김 · 빈 공간 없음). 누르면 그 공지글 상세 모달이 열린다. */
  function noticeBannerHtml() {
    var notice = L.latestNotice(ui.community.posts);
    if (!notice) return '';
    return '<button type="button" class="notice-banner" id="noticeBanner" data-action="post-open" data-post-id="' + esc(notice.id) + '" aria-label="공지 글 열기: ' + esc(notice.title) + '">' +
        '<span class="notice-pill">📢 공지</span>' +
        '<span class="notice-title">' + esc(notice.title) + '</span>' +
        icon('chevronRight', 15, 'notice-chev') +
      '</button>';
  }

  function communityChipsHtml() {
    var sel = ui.community.category || '';
    return communityCategories().map(function (c) {
      return '<button type="button" class="chip' + (sel === c.value ? ' selected' : '') + '" data-action="community-category" data-category="' + esc(c.value) + '" aria-pressed="' + (sel === c.value) + '">' + esc(c.label) + '</button>';
    }).join('');
  }

  function communityPanelInner() {
    var seg = normalizeCommunitySegment(ui.community.segment);
    if (seg === 'notice') {
      // v1.1.1 공지 탭: 공지 배너 · 카테고리 필터 칩 없이 공지 글만 최신순으로 깔끔하게
      return '<div id="communityMessage"></div>' +
        '<div id="communityPostList" class="post-list notice-list">' + communityListInner() + '</div>';
    }
    return '<div id="noticeBannerSlot" class="notice-banner-slot">' + noticeBannerHtml() + '</div>' +
      '<div class="community-toolbar">' +
        '<div class="chip-row community-chips" id="communityChips">' + communityChipsHtml() + '</div>' +
      '</div>' +
      '<div id="communityMessage"></div>' +
      '<div id="communityPostList" class="post-list">' + communityListInner() + '</div>';
  }

  function communityListInner() {
    if (ui.community.loading && ui.community.posts.length === 0) {
      return '<div class="friend-list-state"><div class="spinner" aria-hidden="true"></div><div class="hint">커뮤니티 글을 불러오는 중이에요…</div></div>';
    }
    if (ui.community.error) {
      return '<p class="hint">' + esc(ui.community.error) + '</p>' +
        '<button type="button" class="btn-outline btn-block" data-action="community-retry">다시 불러오기</button>';
    }
    var seg = normalizeCommunitySegment(ui.community.segment);
    var isNotice = seg === 'notice';
    // v1.1.1: 공지 탭은 공지 글만, 게시판 탭은 일반 글만 (공지는 배너 + `공지` 탭으로)
    var list = isNotice
      ? L.filterNoticePosts(ui.community.posts)
      : L.filterBoardPosts(ui.community.posts, { category: ui.community.category });
    if (!list.length) {
      if (ui.community.loading) {
        return '<div class="friend-list-state"><div class="spinner" aria-hidden="true"></div><div class="hint">커뮤니티 글을 불러오는 중이에요…</div></div>';
      }
      var msg;
      if (isNotice) {
        msg = authUserIsAdmin()
          ? '아직 올라온 공지가 없어요.\n위의 공지 쓰기 버튼으로 첫 공지를 올려 보세요!'
          : '아직 올라온 공지가 없어요.';
      } else if (ui.community.category) {
        msg = '\'' + ui.community.category + '\' 카테고리에 아직 글이 없어요.\n첫 글을 남겨 보세요!';
      } else {
        msg = '아직 커뮤니티 글이 없어요.\n첫 글을 남겨 보세요!';
      }
      return '<p class="hint community-empty">' + esc(msg) + '</p>';
    }
    return list.map(postCardHtml).join('');
  }

  // ------------------------------------------------ v1.1 게시물 · 프로필 신고 버튼 도우미

  /** 신고 버튼 노출 조건: 공지 글 · 본인 글에는 숨긴다 (비회원도 신고 가능) */
  function canReportPost(post) {
    if (!post || !post.id) return false;
    if (post.category === L.NOTICE_CATEGORY) return false;
    var u = currentAuthUser();
    if (u && u.uid && post.authorUid && u.uid === post.authorUid) return false;
    return true;
  }

  /** 프로필 신고 버튼 노출 조건: 본인 프로필 · 관리자 프로필에는 숨긴다 (비회원도 신고 가능) */
  function canReportProfile(p) {
    if (!p || !p.uid) return false;
    if (p.isAdmin) return false;
    var u = currentAuthUser();
    if (u && u.uid && u.uid === p.uid) return false;
    return true;
  }

  function postReportBtnHtml(post, extraCls) {
    if (!canReportPost(post)) return '';
    return '<button type="button" class="post-report-btn' + (extraCls ? ' ' + extraCls : '') + '" data-action="post-report" data-post-id="' + esc(post.id) + '" aria-label="' + esc(post.title || '') + ' 글 신고하기" title="신고">' + icon('flag', 13) + '<span>신고</span></button>';
  }

  function profileReportBtnHtml(p, extraCls) {
    if (!canReportProfile(p)) return '';
    return '<button type="button" class="post-report-btn profile-report-btn' + (extraCls ? ' ' + extraCls : '') + '" data-action="friend-report" data-profile-uid="' + esc(p.uid) + '" aria-label="' + esc(p.nickname || '') + ' 프로필 신고하기" title="신고">' + icon('flag', 13) + '<span>신고</span></button>';
  }

  /** v1.1.1 작성자 프로필 열기 버튼 속성 — 게시물 목록 카드 · 게시글 상세 헤더 · 댓글 공용.
   *  authorUid 로 공개 프로필을 찾고, 관리자 작성자는 data-author-admin="1" 로 표시한다. */
  function authorOpenAttrs(author) {
    var a = author || {};
    var admin = L.isAdminAuthor(a);
    var name = L.adminDisplayName(a.authorNickname || '이름 없는 유저', admin);
    return ' data-action="author-open" data-author-uid="' + esc(a.authorUid || '') + '" data-author-admin="' + (admin ? '1' : '0') + '" aria-label="' + esc(name) + ' 프로필 보기"';
  }

  function postCardHtml(post) {
    var isEvent = post.category === '이벤트런';
    var snippet = String(post.body || '').replace(/\s+/g, ' ').trim();
    if (snippet.length > 140) snippet = snippet.slice(0, 140) + '…';
    return '<article class="post-card' + (post.isPinned ? ' is-pinned' : '') + '" data-post-id="' + esc(post.id) + '" data-action="post-open" tabindex="0" role="button" aria-label="' + esc(post.title) + ' 자세히 보기">' +
        '<div class="post-card-top">' +
          '<button type="button" class="post-author-btn"' + authorOpenAttrs(post) + '>' +
            avatarHtml(post.authorPhoto, post.authorUnit, 34, 'post-avatar') +
            '<span class="post-card-author">' +
              '<span class="post-card-name-row"><span class="post-author-name">' + adminDisplayNameHtml(post.authorNickname, L.isAdminAuthor(post)) + '</span>' +
                (post.isPinned ? '<span class="post-pin-badge">' + esc(L.POST_PIN_BADGE) + '</span>' : '') + '</span>' +
              '<span class="post-card-sub"><span class="post-cat ' + categoryClass(post.category) + '">' + esc(post.category) + '</span>' +
                '<span class="post-time">' + esc(L.relativeTime(post.createdAt)) + '</span>' +
                (post.editedAt ? '<span class="post-edited-badge" title="' + esc(L.formatDateTime(post.editedAt) + '에 수정') + '">' + esc(L.POST_EDITED_BADGE) + '</span>' : '') +
              '</span></span>' +
            '</span>' +
          '</button>' +
          postReportBtnHtml(post, 'post-card-report') +
        '</div>' +
        '<h3 class="post-title">' + esc(post.title) + '</h3>' +
        (snippet ? '<p class="post-snippet">' + esc(snippet) + '</p>' : '') +
        (post.imageData ? '<div class="post-card-image"><img class="post-image-thumb" src="' + esc(post.imageData) + '" alt="" loading="lazy" decoding="async"></div>' : '') +
        (post.attachedRecord ? '<div class="post-card-attached">' + attachedRecordMiniHtml(post.attachedRecord) + '</div>' : '') +
        (isEvent && post.eventRun ? eventRunBoxHtml(post.eventRun) : '') +
        patternBoxHtml(post, true) +
        '<div class="post-card-foot">' +
          '<span class="post-stat" aria-label="좋아요 ' + post.likeCount + '">❤️ <b>' + post.likeCount + '</b></span>' +
          '<span class="post-stat" aria-label="댓글 ' + post.commentCount + '">💬 <b>' + post.commentCount + '</b></span>' +
        '</div>' +
      '</article>';
  }

  function refreshCommunityList() {
    var listEl = $('communityPostList');
    if (listEl) listEl.innerHTML = communityListInner();
    var chipsEl = $('communityChips');
    if (chipsEl) {
      var sl = chipsEl.scrollLeft;
      chipsEl.innerHTML = communityChipsHtml();
      chipsEl.scrollLeft = sl;
    }
    var noticeEl = $('noticeBannerSlot');
    if (noticeEl) noticeEl.innerHTML = noticeBannerHtml();
    var refreshBtn = document.querySelector('.community-refresh-btn');
    if (refreshBtn) refreshBtn.disabled = !!ui.community.loading;
  }

  function refreshPostCardInList(post) {
    var listEl = $('communityPostList');
    if (!listEl || !post) return;
    var cards = listEl.querySelectorAll('.post-card');
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].dataset.postId === post.id) {
        cards[i].outerHTML = postCardHtml(post);
        return;
      }
    }
  }

  function ensureCommunityPosts(force) {
    if (!cloudAvailable()) {
      ui.community.loading = false;
      ui.community.loaded = true;
      ui.community.error = '이 브라우저에서는 커뮤니티 기능을 사용할 수 없어요.';
      if (ui.tab === 'community') refreshCommunityList();
      return;
    }
    if (ui.community.loading) return;
    if (ui.community.loaded && !force) return;
    ui.community.loading = true;
    ui.community.error = '';
    if (ui.tab === 'community') refreshCommunityList();
    window.SekaiCloud.fetchPosts().then(function (posts) {
      ui.community.loading = false;
      ui.community.loaded = true;
      ui.community.posts = posts || [];
      if (ui.tab === 'community') refreshCommunityList();
      rebuildNotifications();
      refreshNotifyBell();
    }, function (err) {
      ui.community.loading = false;
      ui.community.error = cloudFriendly(err);
      if (ui.tab === 'community') refreshCommunityList();
    });
  }

  function findCommunityPost(postId) {
    for (var i = 0; i < ui.community.posts.length; i++) {
      if (ui.community.posts[i].id === postId) return ui.community.posts[i];
    }
    return null;
  }

  function openPostDetail(post) {
    if (!post) return;
    if (!cloudAvailable()) { showToast('이 브라우저에서는 커뮤니티 기능을 사용할 수 없어요.'); return; }
    var state = {
      post: Object.assign({}, post),
      comments: [],
      commentsLoading: true,
      commentsError: '',
      liked: false,
      likeLoading: true,
      busy: false,
      message: '',
      messageError: false
    };
    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('post-modal-card');
    var entry = { el: layer, type: 'modal' };

    function myUid() {
      var u = currentAuthUser();
      return (u && u.uid) || '';
    }
    function isMine() {
      var uid = myUid();
      return !!uid && uid === state.post.authorUid;
    }
    function isAdminNow() {
      return authUserIsAdmin();
    }

    function detailInner() {
      var p = state.post;
      var mine = isMine();
      var liked = state.liked;
      var commentsHtml;
      if (state.commentsLoading) {
        commentsHtml = '<div class="comment-state"><div class="spinner" aria-hidden="true"></div><span class="hint">댓글을 불러오는 중이에요…</span></div>';
      } else if (state.commentsError) {
        commentsHtml = '<div class="friend-message is-error" role="alert">' + esc(state.commentsError) + '</div>';
      } else if (!state.comments.length) {
        commentsHtml = '<p class="hint">아직 댓글이 없어요. 첫 댓글을 남겨 보세요!</p>';
      } else {
        commentsHtml = L.sortCommentsWithPinned(state.comments, p.pinnedCommentId).map(function (c) { return commentHtml(c, myUid(), isAdminNow(), p); }).join('');
      }
      var ev = p.category === '이벤트런' && p.eventRun ? p.eventRun : null;
      return '<div class="modal-head post-detail-head">' +
          '<div class="post-card-top">' +
            '<button type="button" class="post-author-btn"' + authorOpenAttrs(p) + '>' +
              avatarHtml(p.authorPhoto, p.authorUnit, 38, 'post-avatar') +
              '<span class="post-card-author">' +
                '<span class="post-card-name-row"><span class="post-author-name">' + adminDisplayNameHtml(p.authorNickname, L.isAdminAuthor(p)) + '</span></span>' +
                '<span class="post-card-sub"><span class="post-cat ' + categoryClass(p.category) + '">' + esc(p.category) + '</span>' +
                  '<span class="post-time">' + esc(L.relativeTime(p.createdAt)) + '</span>' +
                  (p.editedAt ? '<span class="post-edited-badge" title="' + esc(L.formatDateTime(p.editedAt) + '에 수정') + '">' + esc(L.POST_EDITED_BADGE) + '</span>' : '') +
                '</span></span>' +
              '</span>' +
            '</button>' +
            // v1.1.2 게시글 고정 버튼 — 관리자에게만 보인다 (일반 유저는 절대 보이지 않음)
            (isAdminNow() ? '<button type="button" class="btn-outline btn-sm post-pin-btn' + (p.isPinned ? ' is-pinned' : '') + '" data-action="post-pin" aria-pressed="' + (p.isPinned ? 'true' : 'false') + '"' + (state.busy ? ' disabled' : '') + '>' + (p.isPinned ? '고정 해제' : '고정') + '</button>' : '') +
            postReportBtnHtml(p, 'post-detail-report') +
            '<button type="button" class="icon-btn post-close" data-action="post-close" aria-label="닫기">' + icon('close', 18) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="modal-scroll post-detail-scroll">' +
          '<h2 class="post-detail-title">' + esc(p.title) + '</h2>' +
          '<div class="post-detail-body">' + esc(p.body) + '</div>' +
          (p.imageData ? '<button type="button" class="post-detail-image-btn" data-action="post-image-open" aria-label="게시글 사진 크게 보기"><img class="post-detail-image" src="' + esc(p.imageData) + '" alt="게시글 사진"></button>' : '') +
          (p.attachedRecord ? attachedRecordDetailHtml(p.attachedRecord) : '') +
          patternBoxHtml(p, false) +
          (ev ? eventRunBoxHtml(ev) +
            (mine ? '<button type="button" class="btn-outline btn-sm eventrun-toggle" data-action="post-event-toggle"' + (state.busy ? ' disabled' : '') + '>' + (ev.isOpen !== false ? '모집 마감하기' : '다시 열기') + '</button>' : '') : '') +
          '<div class="post-detail-actions">' +
            '<button type="button" class="like-btn' + (liked ? ' is-liked' : '') + '" data-action="post-like" aria-pressed="' + liked + '"' + (state.busy || state.likeLoading ? ' disabled' : '') + '>' +
              icon(liked ? 'heartFilled' : 'heart', 16) + ' 좋아요 <b>' + p.likeCount + '</b></button>' +
            // v1.1.3 게시글 수정 버튼 — 글쓴이 본인 또는 관리자에게만 보인다 (삭제 버튼 옆)
            ((mine || isAdminNow()) ? '<button type="button" class="btn-outline btn-sm post-edit-btn" data-action="post-edit"' + (state.busy ? ' disabled' : '') + '>' + esc(L.POST_EDIT_BUTTON_LABEL) + '</button>' : '') +
            (mine ? '<button type="button" class="btn-outline btn-sm post-delete-btn" data-action="post-delete"' + (state.busy ? ' disabled' : '') + '>글 삭제</button>' :
              (isAdminNow() ? '<button type="button" class="btn-outline btn-sm post-delete-btn admin-delete-btn" data-action="post-admin-delete"' + (state.busy ? ' disabled' : '') + '>관리자 삭제</button>' : '')) +
          '</div>' +
          (state.message ? '<div class="friend-message' + (state.messageError ? ' is-error' : '') + '" role="alert">' + esc(state.message) + '</div>' : '') +
          '<div class="section-label comment-heading">댓글 <span class="friend-count">' + p.commentCount + '</span></div>' +
          '<div class="comment-list" id="postCommentList">' + commentsHtml + '</div>' +
        '</div>' +
        '<div class="modal-actions comment-bar">' +
          '<input class="input comment-input" id="postCommentInput" type="text" maxlength="' + L.MAX_POST_COMMENT + '" autocomplete="off" placeholder="' + (myUid() ? '댓글을 입력하세요' : '댓글을 쓰려면 로그인해 주세요') + '" aria-label="댓글 입력">' +
          '<button type="button" class="btn-primary btn-sm comment-submit" data-action="comment-submit"' + (state.busy ? ' disabled' : '') + '>' + (state.busy ? '…' : '등록') + '</button>' +
        '</div>';
    }

    function refresh() {
      var prevInput = card.querySelector('#postCommentInput');
      var draft = prevInput ? prevInput.value : '';
      var prevScroll = card.querySelector('.post-detail-scroll');
      var keep = prevScroll ? prevScroll.scrollTop : 0;
      card.innerHTML = detailInner();
      var sc = card.querySelector('.post-detail-scroll');
      if (sc) sc.scrollTop = keep;
      var inp = card.querySelector('#postCommentInput');
      if (inp && draft) inp.value = draft;
    }

    function syncListPost() {
      for (var i = 0; i < ui.community.posts.length; i++) {
        if (ui.community.posts[i].id === state.post.id) {
          ui.community.posts[i] = Object.assign({}, state.post);
          break;
        }
      }
      refreshPostCardInList(state.post);
    }

    function toggleLike() {
      if (state.busy) return;
      // v1.1.6: 커뮤니티 이용 정지 중이면 좋아요 불가
      if (blockIfBanned()) return;
      if (!currentAuthUser()) {
        state.message = '좋아요를 누르려면 @아이디로 로그인해 주세요.\n설정 탭의 계정 카드에서 로그인할 수 있어요.';
        state.messageError = true;
        refresh();
        return;
      }
      state.busy = true;
      state.message = '';
      refresh();
      window.SekaiCloud.togglePostLike(state.post.id, state.liked).then(function (res) {
        state.busy = false;
        state.liked = !!res.liked;
        var delta = typeof res.delta === 'number' ? res.delta : (state.liked ? 1 : -1);
        state.post.likeCount = Math.max(0, (state.post.likeCount || 0) + delta);
        syncListPost();
        refresh();
      }, function (err) {
        state.busy = false;
        state.message = cloudFriendly(err);
        state.messageError = true;
        refresh();
      });
    }

    function submitComment() {
      if (state.busy) return;
      // v1.1.6: 커뮤니티 이용 정지 중이면 댓글 작성 불가
      if (blockIfBanned()) return;
      var input = card.querySelector('#postCommentInput');
      var body = input ? input.value : '';
      var user = currentAuthUser();
      if (!user) {
        state.message = '댓글을 쓰려면 먼저 @아이디로 로그인해 주세요.';
        state.messageError = true;
        refresh();
        return;
      }
      var built = L.buildCommentDoc(body, {
        uid: user.uid,
        username: user.username,
        nickname: data.profile.nickname,
        unit: data.profile.favoriteUnit,
        photoData: data.profile.photoData,
        isAdmin: authUserIsAdmin()
      }, new Date().toISOString());
      if (!built.ok) {
        state.message = built.error;
        state.messageError = true;
        refresh();
        return;
      }
      state.busy = true;
      state.message = '';
      refresh();
      window.SekaiCloud.addComment(state.post.id, built.doc).then(function (saved) {
        state.busy = false;
        var parsed = L.parseComment(saved, saved && saved.id);
        if (parsed) state.comments.push(parsed);
        state.post.commentCount = (state.post.commentCount || 0) + 1;
        state.message = '';
        state.messageError = false;
        syncListPost();
        refresh();
        var inp = card.querySelector('#postCommentInput');
        if (inp) inp.value = '';
      }, function (err) {
        state.busy = false;
        state.message = cloudFriendly(err);
        state.messageError = true;
        refresh();
      });
    }

    function deleteComment(commentId) {
      if (state.busy || !commentId || !currentAuthUser()) return;
      state.busy = true;
      state.message = '';
      refresh();
      window.SekaiCloud.deleteComment(state.post.id, commentId).then(function () {
        state.busy = false;
        var wasPinned = state.post.pinnedCommentId === commentId;
        state.comments = state.comments.filter(function (c) { return c.id !== commentId; });
        state.post.commentCount = Math.max(0, (state.post.commentCount || 0) - 1);
        // v1.1.2 고정했던 댓글을 지우면 글 작성자 · 관리자에 한해 고정 표시도 지운다 (best-effort)
        if (wasPinned && (isAdminNow() || isMine())) {
          window.SekaiCloud.updatePost(state.post.id, { pinnedCommentId: '' }).then(function () {
            state.post.pinnedCommentId = '';
            syncListPost();
            refresh();
          }, function () {});
        }
        syncListPost();
        refresh();
        showToast('댓글을 삭제했어요.');
      }, function (err) {
        state.busy = false;
        state.message = cloudFriendly(err);
        state.messageError = true;
        refresh();
      });
    }

    /** 댓글 삭제 버튼: 내 댓글은 바로, 관리자가 남의 댓글을 지울 때는 확인을 받는다 */
    function requestDeleteComment(commentId, adminOnOther) {
      if (state.busy || !commentId || !currentAuthUser()) return;
      if (!adminOnOther) { deleteComment(commentId); return; }
      if (!isAdminNow()) return;
      confirmDialog({
        title: '관리자 권한으로 이 댓글을 삭제할까요?',
        message: '다른 사람이 쓴 댓글이에요. 되돌릴 수 없어요.',
        confirmLabel: '삭제',
        dismissLabel: '취소',
        danger: true,
        onConfirm: function () { deleteComment(commentId); }
      });
    }

    function toggleEvent() {
      if (state.busy || !isMine() || !state.post.eventRun) return;
      var nextOpen = state.post.eventRun.isOpen === false;
      var nextEv = L.withEventRunOpen(state.post.eventRun, nextOpen);
      state.busy = true;
      state.message = '';
      refresh();
      window.SekaiCloud.updatePost(state.post.id, { eventRun: nextEv, updatedAt: new Date().toISOString() }).then(function () {
        state.busy = false;
        state.post.eventRun = nextEv;
        syncListPost();
        refresh();
        showToast(nextOpen ? '모집을 다시 열었어요.' : '모집을 마감했어요.');
      }, function (err) {
        state.busy = false;
        state.message = cloudFriendly(err);
        state.messageError = true;
        refresh();
      });
    }

    /** v1.1.2 게시글 고정/해제 — 관리자만. posts/{postId} 의 isPinned · pinnedAt PATCH */
    function togglePostPin() {
      if (state.busy) return;
      var next = !state.post.isPinned;
      var built = L.buildPostPinPatch(next, new Date().toISOString(), { isAdmin: isAdminNow() });
      if (!built.ok) { showToast(built.error); return; }
      state.busy = true;
      state.message = '';
      refresh();
      window.SekaiCloud.updatePost(state.post.id, built.patch).then(function () {
        state.busy = false;
        state.post.isPinned = built.patch.isPinned;
        state.post.pinnedAt = built.patch.pinnedAt;
        syncListPost();
        refresh();
        // 고정된 글은 목록 맨 위로 올라가므로 목록 전체를 다시 그린다
        if (ui.tab === 'community') refreshCommunityList();
        showToast(next ? '게시글을 고정했어요.' : '게시글 고정을 해제했어요.');
      }, function (err) {
        state.busy = false;
        state.message = pinErrorMessage(err);
        state.messageError = true;
        refresh();
        showToast(state.message);
      });
    }

    /** v1.1.2 댓글 고정/해제 — 글 작성자 본인 또는 관리자만. posts/{postId} 의 pinnedCommentId PATCH (1개만 고정 · 자동 교체) */
    function toggleCommentPin(commentId) {
      if (state.busy || !commentId) return;
      // v1.1.6: 커뮤니티 이용 정지 중이면 댓글 고정 불가
      if (blockIfBanned()) return;
      var pinId = state.post.pinnedCommentId || '';
      var unpin = pinId === commentId;
      var built = L.buildCommentPinPatch(unpin ? '' : commentId, { post: state.post, myUid: myUid(), isAdmin: isAdminNow() });
      if (!built.ok) { showToast(built.error); return; }
      var replace = !unpin && !!pinId && pinId !== commentId;
      state.busy = true;
      state.message = '';
      refresh();
      window.SekaiCloud.updatePost(state.post.id, built.patch).then(function () {
        state.busy = false;
        state.post.pinnedCommentId = built.patch.pinnedCommentId;
        syncListPost();
        refresh();
        showToast(unpin ? '댓글 고정을 해제했어요.' : (replace ? '댓글을 고정했어요. (이전에 고정한 댓글은 자동으로 해제돼요)' : '댓글을 고정했어요.'));
      }, function (err) {
        state.busy = false;
        state.message = pinErrorMessage(err);
        state.messageError = true;
        refresh();
        showToast(state.message);
      });
    }

    /** v1.1.3 게시글 수정 — 글쓴이 본인 또는 관리자만. 글쓰기 모달을 수정 모드로 열고 저장하면 상세 · 목록을 즉시 갱신한다. */
    function startPostEdit() {
      if (state.busy) return;
      if (!L.canEditPost(state.post, myUid(), isAdminNow())) { showToast(L.POST_EDIT_FORBIDDEN_MESSAGE); return; }
      openPostCompose('', state.post, function (updated) {
        if (!updated) return;
        state.post = updated;
        state.message = '';
        syncListPost();
        refresh();
        if (ui.tab === 'community') refreshCommunityList();
      });
    }

    function confirmDeletePost(asAdmin) {
      var own = isMine();
      if (state.busy || (asAdmin ? !isAdminNow() : !own)) return;
      confirmDialog({
        title: asAdmin ? '관리자 권한으로 글을 삭제할까요?' : '글을 삭제할까요?',
        message: asAdmin ? '다른 사람이 쓴 글이에요. 글과 댓글 · 좋아요가 사라져요. 되돌릴 수 없어요.' : '이 글과 댓글 · 좋아요가 사라져요. 되돌릴 수 없어요.',
        confirmLabel: asAdmin ? '관리자 삭제' : '삭제',
        dismissLabel: '취소',
        danger: true,
        onConfirm: function () {
          state.busy = true;
          state.message = '';
          refresh();
          window.SekaiCloud.deletePost(state.post.id).then(function () {
            state.busy = false;
            ui.community.posts = ui.community.posts.filter(function (p) { return p.id !== state.post.id; });
            closeModal(entry);
            refreshCommunityList();
            showToast(asAdmin ? '관리자 권한으로 글을 삭제했어요.' : '글을 삭제했어요.');
          }, function (err) {
            state.busy = false;
            state.message = cloudFriendly(err);
            state.messageError = true;
            refresh();
          });
        }
      });
    }

    card.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-action]') : null;
      if (!a) return;
      var action = a.dataset.action;
      if (action === 'post-close') { closeModal(entry); return; }
      if (action === 'author-open') { openAuthorProfileFromEl(a); return; }
      if (action === 'post-report') { openReportModal({ targetType: L.REPORT_TARGET_POST, post: state.post }); return; }
      if (action === 'post-image-open') { openImageLightbox(state.post.imageData); return; }
      if (action === 'chart-link') { return; }
      if (action === 'post-like') { toggleLike(); return; }
      if (action === 'post-delete') { confirmDeletePost(false); return; }
      if (action === 'post-admin-delete') { confirmDeletePost(true); return; }
      if (action === 'post-event-toggle') { toggleEvent(); return; }
      if (action === 'post-pin') { togglePostPin(); return; }
      if (action === 'post-edit') { startPostEdit(); return; }
      if (action === 'comment-submit') { submitComment(); return; }
      if (action === 'comment-pin') { toggleCommentPin(a.dataset.commentId); return; }
      if (action === 'comment-delete') { requestDeleteComment(a.dataset.commentId, a.dataset.own === '0'); return; }
    });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target && e.target.id === 'postCommentInput') {
        e.preventDefault();
        submitComment();
      }
    });

    refresh();
    addModal(entry);

    window.SekaiCloud.fetchComments(state.post.id).then(function (list) {
      state.comments = list || [];
      state.commentsLoading = false;
      state.commentsError = '';
      refresh();
    }, function (err) {
      state.commentsLoading = false;
      state.commentsError = cloudFriendly(err);
      refresh();
    });
    if (currentAuthUser()) {
      window.SekaiCloud.fetchMyLike(state.post.id).then(function (liked) {
        state.liked = !!liked;
        state.likeLoading = false;
        refresh();
      }, function () {
        state.likeLoading = false;
        refresh();
      });
    } else {
      state.likeLoading = false;
      refresh();
    }
    return entry;
  }

  // ------------------------------------------------ v1.1 게시물 · 프로필 신고 (reports/{reportId})

  /** v1.1.2 고정 실패 안내 — 규칙 미게시(permission-denied) 등 친절한 토스트 문구 */
  function pinErrorMessage(err) {
    var code = err && err.code ? String(err.code) : '';
    if (code === 'permission-denied' || code === 'firestore/permission-denied') {
      return '고정 권한이 없어요. Firestore 규칙이 아직 게시되지 않았을 수 있어요.';
    }
    if (code === 'unavailable' || code === 'firestore/unavailable') {
      return '지금은 고정할 수 없어요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.';
    }
    return '고정하지 못했어요. 잠시 뒤 다시 시도해 주세요.';
  }

  function reportErrorMessage(err) {
    var code = err && err.code ? String(err.code) : '';
    if (code === 'permission-denied' || code === 'firestore/permission-denied') {
      return '신고를 접수하지 못했어요.\n' + cloudFriendly(err);
    }
    if (code === 'unavailable' || code === 'firestore/unavailable') {
      return '지금은 신고를 접수할 수 없어요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.';
    }
    return '신고를 접수하지 못했어요.\n잠시 뒤 다시 시도해 주세요.';
  }

  function reportTargetSummaryHtml(opts) {
    if (opts.targetType === L.REPORT_TARGET_PROFILE) {
      var p = opts.profile || {};
      return '<div class="report-target-card">' +
          '<div class="report-target-label">신고 대상 · 프로필</div>' +
          '<div class="report-target-title">' + adminDisplayNameHtml(p.nickname || '이름 없는 친구', L.isAdminProfile(p)) + '</div>' +
          '<div class="report-target-sub">공개 프로필</div>' +
        '</div>';
    }
    var post = opts.post || {};
    return '<div class="report-target-card">' +
        '<div class="report-target-label">신고 대상 · 게시물</div>' +
        '<div class="report-target-title"><span class="post-cat ' + categoryClass(post.category) + '">' + esc(post.category || '') + '</span> ' + esc(post.title || '') + '</div>' +
        '<div class="report-target-sub">' + adminDisplayNameHtml(post.authorNickname || '이름 없는 유저', L.isAdminAuthor(post)) + '</div>' +
      '</div>';
  }

  /**
   * v1.1 신고 모달 (게시물 · 프로필 공용): 한국 주요 커뮤 표준 체크박스 7종 + 상세 내용(기재·최대 500자).
   * 비회원도 열 수 있고, 제출하면 reports/{reportId} 문서를 만든다.
   */
  function openReportModal(opts) {
    opts = opts || {};
    var targetType = opts.targetType === L.REPORT_TARGET_PROFILE ? L.REPORT_TARGET_PROFILE : L.REPORT_TARGET_POST;
    if (targetType === L.REPORT_TARGET_PROFILE ? !opts.profile : !opts.post) return null;
    if (!cloudAvailable()) { showToast('이 브라우저에서는 신고 기능을 사용할 수 없어요.'); return null; }
    var reasonsDef = L.reportReasonsFor(targetType);
    var selected = [];
    var state = { busy: false, message: '', detail: '' };
    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('form-card', 'report-form-card');
    var entry = { el: layer, type: 'modal' };

    function reasonsHtml() {
      return reasonsDef.map(function (r, idx) {
        var on = selected.indexOf(r.label) >= 0;
        return '<label class="report-reason' + (on ? ' selected' : '') + '" data-reason-label="' + esc(r.label) + '">' +
            '<input type="checkbox" class="report-reason-check" data-reason-index="' + idx + '" value="' + esc(r.label) + '"' + (on ? ' checked' : '') + (state.busy ? ' disabled' : '') + '>' +
            '<span class="report-reason-text"><span class="report-reason-label">' + esc(r.label) + '</span><span class="report-reason-desc">' + esc(r.desc) + '</span></span>' +
          '</label>';
      }).join('');
    }

    function inner() {
      return '<div class="modal-head report-form-head">' +
          '<div class="report-form-head-text"><h2 class="form-title">신고하기</h2><p class="report-form-sub">신고 사유를 1개 이상 선택해 주세요</p></div>' +
          '<button type="button" class="icon-btn report-form-close" data-action="report-close" aria-label="닫기">' + icon('close', 18) + '</button>' +
        '</div>' +
        '<div class="modal-scroll form-body report-form-body">' +
          reportTargetSummaryHtml(opts) +
          '<div class="report-reasons" id="reportReasons" role="group" aria-label="신고 사유 선택">' + reasonsHtml() + '</div>' +
          '<label class="field-label inquiry-label" for="reportDetailInput">상세 내용 <span class="field-optional">(선택 · 최대 ' + L.REPORT_DETAIL_MAX + '자)</span><span class="char-count" id="reportDetailCount">' + state.detail.length + '/' + L.REPORT_DETAIL_MAX + '</span></label>' +
          '<textarea class="textarea report-detail-input" id="reportDetailInput" rows="4" maxlength="' + L.REPORT_DETAIL_MAX + '" placeholder="어떤 점이 문제인지 자세히 적어 주세요. (기타 사유는 직접 적어 주세요)" aria-label="신고 상세 내용"' + (state.busy ? ' disabled' : '') + '>' + esc(state.detail) + '</textarea>' +
          '<div class="caption report-form-caption">비회원도 신고할 수 있고, 신고 내용은 관리자만 확인해요.</div>' +
          '<div class="friend-message report-form-message" id="reportFormMessage" role="status"' + (state.message ? '' : ' hidden') + '>' + esc(state.message) + '</div>' +
        '</div>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn-outline" data-action="report-close">취소</button>' +
          '<button type="button" class="btn-primary" id="reportSubmitBtn" data-action="report-submit"' + (state.busy ? ' disabled' : '') + '>' + icon('flag', 15) + '<span>' + (state.busy ? '접수 중…' : '신고 접수') + '</span></button>' +
        '</div>';
    }

    function refresh() {
      var prevScroll = card.querySelector('.report-form-body');
      var keep = prevScroll ? prevScroll.scrollTop : 0;
      card.innerHTML = inner();
      var sc = card.querySelector('.report-form-body');
      if (sc) sc.scrollTop = keep;
    }

    function setMessage(text, isError) {
      state.message = text || '';
      var el = card.querySelector('#reportFormMessage');
      if (!el) return;
      el.hidden = !state.message;
      el.className = 'friend-message report-form-message' + (state.message ? (isError ? ' is-error' : '') : '');
      el.textContent = state.message;
      el.setAttribute('role', isError ? 'alert' : 'status');
    }

    function submit() {
      if (state.busy) return;
      var ta = card.querySelector('#reportDetailInput');
      if (ta) state.detail = ta.value;
      var user = currentAuthUser();
      var fields = { targetType: targetType, reasons: selected.slice(), detail: state.detail };
      if (targetType === L.REPORT_TARGET_PROFILE) fields.profile = opts.profile;
      else fields.post = opts.post;
      var built = L.buildReportDoc(fields, user ? { uid: user.uid, nickname: data.profile.nickname, isAdmin: user.isAdmin === true } : {}, new Date().toISOString());
      if (!built.ok) {
        setMessage(built.error, true);
        return;
      }
      state.busy = true;
      state.message = '';
      refresh();
      window.SekaiCloud.createReport(built.doc).then(function () {
        state.busy = false;
        closeModal(entry);
        showToast('신고가 접수됐어요. 관리자가 확인할게요.');
      }, function (err) {
        state.busy = false;
        refresh();
        setMessage(reportErrorMessage(err), true);
      });
    }

    card.addEventListener('change', function (e) {
      var t = e.target;
      if (!t || !t.classList || !t.classList.contains('report-reason-check')) return;
      var label = t.value;
      if (t.checked) { if (selected.indexOf(label) < 0) selected.push(label); }
      else selected = selected.filter(function (x) { return x !== label; });
      var row = t.closest ? t.closest('.report-reason') : null;
      if (row) row.classList.toggle('selected', t.checked);
      if (state.message) setMessage('', false);
    });
    card.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'reportDetailInput') {
        state.detail = e.target.value;
        var cnt = card.querySelector('#reportDetailCount');
        if (cnt) cnt.textContent = state.detail.length + '/' + L.REPORT_DETAIL_MAX;
        if (state.message) setMessage('', false);
      }
    });
    card.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-action]') : null;
      if (!a) return;
      if (a.dataset.action === 'report-close') { closeModal(entry); return; }
      if (a.dataset.action === 'report-submit') { submit(); return; }
    });

    refresh();
    addModal(entry);
    return entry;
  }

  /** v1.1 게시글 사진 크게 보기 (라이트박스) — 누르면 닫힌다. */
  function openImageLightbox(src) {
    if (!src) return null;
    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('image-lightbox-card');
    card.innerHTML = '<button type="button" class="image-lightbox-close" data-action="lightbox-close" aria-label="사진 닫기">' + icon('close', 20) + '</button>' +
      '<img class="image-lightbox-img" src="' + esc(src) + '" alt="게시글 사진 크게 보기">';
    var entry = { el: layer, type: 'modal' };
    card.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-action]') : null;
      if (a && a.dataset.action === 'lightbox-close') { closeModal(entry); return; }
      if (e.target === card || (e.target && e.target.classList && e.target.classList.contains('image-lightbox-img'))) closeModal(entry);
    });
    addModal(entry);
    return entry;
  }

  /**
   * v1.1.3 움직이는 GIF: 캔버스로 그리면 첫 프레임으로 굳으므로 압축하지 않고
   * FileReader.readAsDataURL 원본 그대로 읽는다. data URL <= 600,000자 (원본 약 450KB 이하).
   */
  function readGifDataUrl(file) {
    return new Promise(function (resolve, reject) {
      if (file.size > 2 * 1024 * 1024) { reject(new Error(L.POST_GIF_TOO_LARGE_MESSAGE)); return; }
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('GIF 파일을 읽지 못했어요. 다른 GIF를 선택해 주세요.')); };
      reader.onload = function () {
        var raw = String(reader.result || '');
        var comma = raw.indexOf(',');
        var payload = comma >= 0 ? raw.slice(comma + 1) : '';
        var out = payload ? ('data:image/gif;base64,' + payload) : '';
        if (out.length > L.MAX_POST_GIF_DATA_LENGTH) { reject(new Error(L.POST_GIF_TOO_LARGE_MESSAGE)); return; }
        if (!L.isGifPostImageData(out)) { reject(new Error('GIF 파일을 읽지 못했어요. 다른 GIF를 선택해 주세요.')); return; }
        resolve(out);
      };
      reader.readAsDataURL(file);
    });
  }

  /**
   * v1.1 게시물 사진 1장: 긴 변 최대 720px 로 줄이고 JPEG(0.78 → 0.65 → 0.5) 로 압축한다.
   * 최종 문자열이 280,000자를 넘으면 안내 오류로 거부한다.
   * v1.1.3: GIF(file.type === 'image/gif' 또는 .gif)는 캔버스를 거치지 않고 원본 그대로 readGifDataUrl 로 읽는다.
   */
  function resizePostImageFile(file) {
    return new Promise(function (resolve, reject) {
      var gif = L.isGifFile(file);
      if (!gif && !(file && /^image\//.test(String(file.type || '')))) {
        reject(new Error('이미지 파일만 첨부할 수 있어요.'));
        return;
      }
      if (gif) { readGifDataUrl(file).then(resolve, reject); return; }
      if (file.size > 15 * 1024 * 1024) {
        reject(new Error('사진 파일이 너무 커요. 15MB 이하의 사진을 선택해 주세요.'));
        return;
      }
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('사진 파일을 읽지 못했어요.')); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error('사진을 불러오지 못했어요. 다른 이미지 파일을 선택해 주세요.')); };
        img.onload = function () {
          try {
            var size = L.postImageTargetSize(img.naturalWidth || img.width, img.naturalHeight || img.height);
            if (!size) { reject(new Error('사진을 처리하지 못했어요. 다른 사진을 선택해 주세요.')); return; }
            var canvas = document.createElement('canvas');
            canvas.width = size.width;
            canvas.height = size.height;
            var ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('canvas');
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, size.width, size.height);
            ctx.drawImage(img, 0, 0, size.width, size.height);
            var qualities = L.POST_IMAGE_JPEG_QUALITIES;
            var out = '';
            for (var i = 0; i < qualities.length; i++) {
              out = String(canvas.toDataURL('image/jpeg', qualities[i]) || '');
              if (out.length <= L.MAX_POST_IMAGE_CHARS && L.hasPostImageData(out)) break;
              out = '';
            }
            if (!out) { reject(new Error('사진 용량이 너무 커요. 다른 사진을 선택해 주세요.')); return; }
            resolve(out);
          } catch (e) {
            reject(new Error('사진을 처리하지 못했어요. 다른 사진을 선택해 주세요.'));
          }
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  }

  /** 알림 · 신고에서 원본 게시글을 커뮤니티(공지/게시판) 상세 모달로 연다. */
  function openCommunityPostById(postId) {
    var id = String(postId == null ? '' : postId);
    if (!id) return;
    ui.community.category = null;
    var known = findCommunityPost(id);
    if (known) { showCommunityPostDetail(known); return; }
    ui.community.segment = 'board';
    if (ui.tab !== 'community') switchTab('community');
    else renderCommunityScreen();
    if (!cloudAvailable()) { showToast('원본 글을 찾을 수 없어요. 이미 삭제됐을 수 있어요.'); return; }
    window.SekaiCloud.fetchPosts().then(function (posts) {
      ui.community.posts = posts || [];
      ui.community.loaded = true;
      var found = findCommunityPost(id);
      if (found) { showCommunityPostDetail(found); return; }
      refreshCommunityList();
      showToast('원본 글을 찾을 수 없어요. 이미 삭제됐을 수 있어요.');
    }, function (err) {
      showToast(cloudFriendly(err));
    });
  }

  /** v1.1.1 게시글 상세를 여시오 그 뒤 탭을 맞춘다 — 공지 글은 `공지` 탭, 일반 글은 `게시판` 탭. */
  function showCommunityPostDetail(post) {
    if (!post) return;
    var seg = post.category === L.NOTICE_CATEGORY ? 'notice' : 'board';
    ui.community.segment = seg;
    if (ui.tab !== 'community') switchTab('community');
    else renderCommunityScreen();
    openPostDetail(post);
  }

  /** v1.1.1 작성자 아바타/이름 클릭 → 그 사람의 공개 프로필 상세 모달.
   *  · friends.list 에 이미 있으면 바로 열고, 없으면 fetchPublicProfile(uid) 로 공개 프로필만 조회한다.
   *  · 비공개 · 미업로드 · 본인 비공개 → 토스트 안내. 본인 공개 프로필이면 그대로 열고, 관리자 계정은 공개일 때만 연다. */
  var authorProfilePendingUid = '';

  function authorProfileMissingToast(authorUid, isAdminAuthor) {
    var uid = String(authorUid == null ? '' : authorUid);
    var me = currentAuthUser();
    if (uid && me && me.uid && me.uid === uid) {
      showToast("내 프로필은 '프로필' 탭에서 확인할 수 있어요.\n공개로 설정하면 다른 사람에게도 보여요.");
      return;
    }
    if (isAdminAuthor) {
      showToast('관리자는 공개 프로필을 켰을 때만 볼 수 있어요.');
      return;
    }
    showToast('아직 공개 프로필을 올리지 않은 유저예요.');
  }

  function openAuthorProfile(authorUid, isAdminAuthor) {
    var uid = String(authorUid == null ? '' : authorUid).trim();
    if (!uid) {
      showToast('아직 공개 프로필을 올리지 않은 유저예요.');
      return;
    }
    // 1) 이미 불러 둔 공개 프로필 목록에서 먼저 찾는다
    for (var i = 0; i < (ui.friends.list || []).length; i++) {
      if (ui.friends.list[i] && ui.friends.list[i].uid === uid) { openFriendProfile(ui.friends.list[i]); return; }
    }
    if (!cloudAvailable()) { showToast('이 브라우저에서는 공개 프로필을 볼 수 없어요.'); return; }
    if (authorProfilePendingUid === uid) return;
    authorProfilePendingUid = uid;
    window.SekaiCloud.fetchPublicProfile(uid).then(function (profile) {
      authorProfilePendingUid = '';
      if (profile) { openFriendProfile(profile); return; }
      authorProfileMissingToast(uid, isAdminAuthor);
    }, function (err) {
      authorProfilePendingUid = '';
      var code = err && err.code ? String(err.code) : '';
      if (code.indexOf('permission-denied') >= 0) { authorProfileMissingToast(uid, isAdminAuthor); return; }
      showToast(cloudFriendly(err));
    });
  }

  function openAuthorProfileFromEl(el) {
    if (!el || !el.dataset) return;
    openAuthorProfile(el.dataset.authorUid || '', el.dataset.authorAdmin === '1');
  }

  /** 신고 · 알림에서 프로필을 커뮤니티 공개 프로필 상세 모달로 연다. */
  function openCommunityProfileByUid(uid) {
    var id = String(uid == null ? '' : uid);
    if (!id) return;
    ui.community.segment = 'profiles';
    if (ui.tab !== 'community') switchTab('community');
    else renderCommunityScreen();
    var p = null;
    for (var i = 0; i < (ui.friends.list || []).length; i++) {
      if (ui.friends.list[i] && ui.friends.list[i].uid === id) { p = ui.friends.list[i]; break; }
    }
    if (p) { openFriendProfile(p); return; }
    if (!cloudAvailable()) { showToast('프로필을 찾을 수 없어요. 이미 삭제됐을 수 있어요.'); return; }
    window.SekaiCloud.fetchPublicProfiles().then(function (list) {
      ui.friends.list = (list || []).slice(0, 30);
      ui.friends.listLoaded = true;
      refreshPublicList();
      var found = null;
      for (var k = 0; k < ui.friends.list.length; k++) if (ui.friends.list[k].uid === id) { found = ui.friends.list[k]; break; }
      if (found) openFriendProfile(found);
      else showToast('프로필을 찾을 수 없어요. 이미 삭제됐을 수 있어요.');
    }, function (err) {
      showToast(cloudFriendly(err));
    });
  }

  function openPostCompose(defaultCategory, editingPost, onEdited) {
    if (!cloudAvailable()) { showToast('이 브라우저에서는 커뮤니티 기능을 사용할 수 없어요.'); return; }
    // v1.1.5: 커뮤니티 이용 정지 중인 계정은 글쓰기 · 수정 불가
    if (blockIfBanned()) return;
    var user = currentAuthUser();
    var editing = (editingPost && editingPost.id) ? editingPost : null;
    if (editing) {
      // v1.1.3 수정 권한: 글쓴이 본인 또는 관리자만 (남의 글 수정 차단)
      if (!user || !L.canEditPost(editing, user.uid, authUserIsAdmin())) {
        showToast(L.POST_EDIT_FORBIDDEN_MESSAGE);
        return;
      }
    } else if (!user) {
      noticeDialog('로그인이 필요해요', '커뮤니티에 글을 쓰려면 먼저 @아이디로 로그인해 주세요.\n설정 탭의 계정 카드에서 로그인하거나 회원가입할 수 있어요.');
      return;
    }
    var form = { category: '잡담', title: '', body: '', targetTime: '', slots: '', contact: '', chartLevel: '', chartUrl: '', attachedRecord: null, imageData: '', photoBusy: false, busy: false, message: '' };
    // v1.1.1: `공지` 탭의 공지 쓰기 버튼은 관리자에게 공지 카테고리를 미리 골라 둔다
    if (!editing && defaultCategory === L.NOTICE_CATEGORY && authUserIsAdmin()) form.category = L.NOTICE_CATEGORY;
    // v1.1.3 수정 모드: 기존 글의 카테고리 · 제목 · 본문 · 첨부 기록 · 이벤트런 정보 · 사진/GIF 를 그대로 채운다
    if (editing) {
      form.category = editing.category || '잡담';
      form.title = editing.title || '';
      form.body = editing.body || '';
      form.attachedRecord = editing.attachedRecord || null;
      form.imageData = editing.imageData || '';
      // v1.2.0 자작패턴 선택 필드
      form.chartLevel = editing.chartLevel || '';
      form.chartUrl = editing.chartUrl || '';
      var ev0 = editing.eventRun || {};
      form.targetTime = ev0.targetTime || '';
      form.slots = ev0.slots || '';
      form.contact = ev0.contact || '';
    }
    // 수정 시 이벤트런 모집중/마감 상태는 그대로 유지한다
    var editingEventOpen = !(editing && editing.eventRun && editing.eventRun.isOpen === false);
    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('form-card');
    card.classList.add('compose-card');
    var entry = { el: layer, type: 'modal' };

    function composeInner() {
      var adminNow = authUserIsAdmin();
      // v1.5.3: 공지 칩은 관리자일 때만 맨 앞에 보인다 (비관리자에겐 절대 노출하지 않음)
      var cats = L.postCategoryChoices(adminNow).map(function (c) {
        var sel = form.category === c;
        return '<button type="button" class="choice-chip' + (sel ? ' selected' : '') + (c === L.NOTICE_CATEGORY ? ' notice-choice' : '') + '" data-action="compose-category" data-category="' + esc(c) + '" aria-pressed="' + sel + '">' + esc(c) + '</button>';
      }).join('');
      var isEvent = form.category === '이벤트런';
      var isPattern = form.category === L.PATTERN_CATEGORY;
      var isNotice = form.category === L.NOTICE_CATEGORY && adminNow;
      // v1.1.1 본문 제한: 공지 1,000자 · 일반 게시물 500자 (카테고리를 바꾸면 카운터·안내·maxlength 가 바로 바뀐다)
      var bodyLimit = L.postBodyMaxLength(isNotice ? L.NOTICE_CATEGORY : form.category);
      var bodyLimitLabel = bodyLimit === L.NOTICE_BODY_MAX_LENGTH ? '1,000' : String(bodyLimit);
      var bodyLen = String(form.body || '').length;
      var rec = form.attachedRecord;
      return '<div class="modal-scroll form-body compose-scroll">' +
          '<h2 class="form-title">' + (editing ? '게시글 수정' : '커뮤니티 글쓰기') + '</h2>' +
          (editing
            ? '<div class="caption compose-edit-caption">수정해도 글쓴이 · 좋아요 · 댓글 · 고정 설정은 그대로 유지돼요. 저장하면 <b>' + esc(L.POST_EDITED_BADGE) + '</b> 표시가 붙어요.</div>'
            : '<div class="caption">' + (adminNow ? L.ADMIN_DISPLAY_NAME + '로 올라가요.' : esc(data.profile.nickname || '이치카 팬') + ' 닉네임으로 올라가요.') + '</div>') +
          '<div class="field-label">카테고리</div>' +
          '<div class="chip-row wrap" id="composeCategories">' + cats + '</div>' +
          (isNotice ? '<div class="notice-compose-hint">📢 공지 글은 공지 탭과 게시판 위 공지 배너에 가장 최근 글로 표시돼요.</div>' : '') +
          '<label class="field-label" for="postTitleInput">제목 (필수 · ' + L.MAX_POST_TITLE + '자 이하)</label>' +
          '<input class="input" id="postTitleInput" type="text" maxlength="' + L.MAX_POST_TITLE + '" autocomplete="off" placeholder="예: MASTER 로키 AP 찍었어요!" value="' + esc(form.title) + '">' +
          '<label class="field-label compose-body-label" for="postBodyInput">내용 (필수 · ' + bodyLimitLabel + '자 이하)<span class="char-count' + (bodyLen > bodyLimit ? ' is-over' : '') + '" id="postBodyCount">' + bodyLen + ' / ' + bodyLimit + '</span></label>' +
          '<textarea class="textarea" id="postBodyInput" rows="5" maxlength="' + bodyLimit + '" placeholder="자유롭게 적어 주세요">' + esc(form.body) + '</textarea>' +
          (isEvent ?
            '<div class="eventrun-form">' +
              '<div class="field-label">이벤트런 모집 정보</div>' +
              '<label class="field-label" for="postTargetInput">모집 시간 (예: 오늘 밤 9시~)</label>' +
              '<input class="input" id="postTargetInput" type="text" maxlength="' + L.MAX_EVENT_TARGET + '" autocomplete="off" placeholder="오늘 밤 9시~" value="' + esc(form.targetTime) + '">' +
              '<label class="field-label" for="postSlotsInput">모집 인원 (예: 3/5명 · 3명 모집)</label>' +
              '<input class="input" id="postSlotsInput" type="text" maxlength="' + L.MAX_EVENT_SLOTS + '" autocomplete="off" placeholder="3/5명" value="' + esc(form.slots) + '">' +
              '<label class="field-label" for="postContactInput">연락 방법 (예: 방 코드 12345 / 디코 @abc)</label>' +
              '<input class="input" id="postContactInput" type="text" maxlength="' + L.MAX_EVENT_CONTACT + '" autocomplete="off" placeholder="방 코드 12345" value="' + esc(form.contact) + '">' +
            '</div>' : '') +
          (isPattern ?
            '<div class="eventrun-form pattern-form" id="composePatternFields">' +
              '<div class="field-label">자작패턴 정보 (선택)</div>' +
              '<label class="field-label" for="postChartLevel">난이도 (선택 · 예: 32)</label>' +
              '<input class="input" id="postChartLevel" type="text" maxlength="' + L.MAX_CHART_LEVEL_LEN + '" autocomplete="off" spellcheck="false" placeholder="예: 32 · 32+ · 31~33" value="' + esc(form.chartLevel) + '">' +
              '<label class="field-label" for="postChartUrl">채보/영상 링크 (선택 · https:// 만 허용)</label>' +
              '<input class="input" id="postChartUrl" type="text" inputmode="url" maxlength="' + L.MAX_CHART_URL_LEN + '" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://sonolus.app/... · https://youtu.be/..." value="' + esc(form.chartUrl) + '">' +
              '<div class="caption">Sonolus · Chart Cyanvas · YouTube 등 https:// (또는 http://) 주소만 열려요. javascript: 같은 위험한 주소는 차단돼요.</div>' +
            '</div>' : '') +
          '<div class="field-label">채보 자랑 첨부 (선택 · 내 기록 1곡)</div>' +
          '<button type="button" class="btn-outline btn-sm compose-record-btn" data-action="compose-pick-record">' + (rec ? '다른 곡 고르기' : '기록에서 곡 고르기') + '</button>' +
          '<div id="composeRecordPreview" class="compose-record-preview">' + (rec ? attachedRecordDetailHtml(rec) : '<span class="hint">첨부 안 함</span>') + '</div>' +
          '<div class="field-label">사진 · GIF 첨부 (선택 · 1장)</div>' +
          '<input type="file" id="composePhotoInput" class="compose-photo-input" accept="image/*" aria-label="게시글 사진 또는 GIF 선택"' + (form.busy ? ' disabled' : '') + '>' +
          (form.imageData
            ? '<div class="compose-photo-preview" id="composePhotoPreview">' +
                '<img class="compose-photo-img" src="' + esc(form.imageData) + '" alt="' + (L.isGifPostImageData(form.imageData) ? '첨부한 GIF 미리보기' : '첨부한 사진 미리보기') + '">' +
                (L.isGifPostImageData(form.imageData) ? '<span class="compose-photo-kind">움짤 GIF · 원본 그대로</span>' : '') +
                '<button type="button" class="btn-outline btn-sm compose-photo-remove" data-action="compose-remove-photo" aria-label="첨부한 사진 삭제"' + (form.busy ? ' disabled' : '') + '>' + icon('close', 14) + '<span>사진 삭제</span></button>' +
              '</div>'
            : '<div class="compose-photo-empty hint" id="composePhotoPreview">첨부된 사진이 없어요. (사진(자동 압축) 또는 GIF(450KB 이하))</div>') +
          '<button type="button" class="btn-outline btn-sm compose-photo-btn" data-action="compose-pick-photo"' + (form.busy || form.photoBusy ? ' disabled' : '') + '>' + icon('image', 15) + '<span>' + (form.imageData ? '다른 사진으로 바꾸기' : '사진 첨부') + '</span></button>' +
          '<div class="form-message" id="composeMessage" role="alert"' + (form.message ? '' : ' hidden') + '>' + esc(form.message) + '</div>' +
        '</div>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn-outline" data-action="compose-cancel">취소</button>' +
          '<button type="button" class="btn-primary" data-action="compose-submit"' + (form.busy ? ' disabled' : '') + '>' + (form.busy ? (editing ? '수정 중…' : '올리는 중…') : (editing ? '수정 완료' : '올리기')) + '</button>' +
        '</div>';
    }

    function syncFormFromDom() {
      var t = card.querySelector('#postTitleInput'); if (t) form.title = t.value;
      var b = card.querySelector('#postBodyInput'); if (b) form.body = b.value;
      var tt = card.querySelector('#postTargetInput'); if (tt) form.targetTime = tt.value;
      var sl = card.querySelector('#postSlotsInput'); if (sl) form.slots = sl.value;
      var ct = card.querySelector('#postContactInput'); if (ct) form.contact = ct.value;
      var cl = card.querySelector('#postChartLevel'); if (cl) form.chartLevel = cl.value;
      var cu = card.querySelector('#postChartUrl'); if (cu) form.chartUrl = cu.value;
    }

    function refreshCompose() {
      var prevScroll = card.querySelector('.compose-scroll');
      var keep = prevScroll ? prevScroll.scrollTop : 0;
      card.innerHTML = composeInner();
      var sc = card.querySelector('.compose-scroll');
      if (sc) sc.scrollTop = keep;
    }

    /** v1.1.1 본문 글자 수 카운터 — 현재 카테고리 상한(공지 1,000 · 일반 500) 기준으로 바로 갱신 */
    function updateBodyCount() {
      var b = card.querySelector('#postBodyInput');
      var cnt = card.querySelector('#postBodyCount');
      if (!cnt) return;
      var adminNow = authUserIsAdmin();
      var isNoticeNow = form.category === L.NOTICE_CATEGORY && adminNow;
      var limit = L.postBodyMaxLength(isNoticeNow ? L.NOTICE_CATEGORY : form.category);
      var len = b ? b.value.length : String(form.body || '').length;
      cnt.textContent = len + ' / ' + limit;
      cnt.classList.toggle('is-over', len > limit);
    }

    function pickRecord() {
      syncFormFromDom();
      var rows = L.attachableRecords(data, 80);
      if (!rows.length) {
        showToast('첨부할 기록이 없어요. 곡 기록 탭에서 채보 기록을 먼저 남겨 주세요.');
        return;
      }
      var options = [{ value: '', label: '첨부 안 함' }].concat(rows.map(function (r, idx) {
        var label = L.attachedRecordLabel(r);
        return { value: String(idx), label: r.songTitle + (label ? ' · ' + label : '') };
      }));
      openOptionSheet({
        title: '자랑할 채보 기록 고르기',
        options: options,
        selected: '',
        onPick: function (val) {
          if (val == null || val === '') form.attachedRecord = null;
          else form.attachedRecord = rows[Number(val)] || null;
          var prev = card.querySelector('#composeRecordPreview');
          if (prev) prev.innerHTML = form.attachedRecord ? attachedRecordDetailHtml(form.attachedRecord) : '<span class="hint">첨부 안 함</span>';
          var btn = card.querySelector('[data-action="compose-pick-record"]');
          if (btn) btn.textContent = form.attachedRecord ? '다른 곡 고르기' : '기록에서 곡 고르기';
        }
      });
    }

    function handleComposePhoto(file) {
      if (!file || form.photoBusy) return;
      syncFormFromDom();
      form.photoBusy = true;
      form.message = '사진을 처리하는 중이에요…';
      refreshCompose();
      resizePostImageFile(file).then(function (dataUrl) {
        form.photoBusy = false;
        form.imageData = dataUrl;
        form.message = '';
        refreshCompose();
        showToast(L.isGifPostImageData(dataUrl) ? 'GIF를 첨부했어요.' : '사진을 첨부했어요.');
      }, function (err) {
        form.photoBusy = false;
        form.message = (err && err.message) || '사진을 처리하지 못했어요. 다른 사진을 선택해 주세요.';
        refreshCompose();
      });
    }

    function submitCompose() {
      if (form.busy || form.photoBusy) return;
      syncFormFromDom();
      var adminNow = authUserIsAdmin();
      // 비관리자는 저장 로직에서도 공지를 차단한다 (규칙 isAdmin() 과 같은 경계)
      if (!adminNow && form.category === L.NOTICE_CATEGORY) {
        form.category = '잡담';
        form.message = '공지 카테고리는 관리자만 쓸 수 있어요.';
        refreshCompose();
        return;
      }
      var built = L.buildPostDoc({
        category: form.category,
        title: form.title,
        body: form.body,
        imageData: form.imageData,
        attachedRecord: form.attachedRecord,
        chartLevel: form.chartLevel,
        chartUrl: form.chartUrl,
        eventRun: { isOpen: true, targetTime: form.targetTime, slots: form.slots, contact: form.contact }
      }, {
        uid: user.uid,
        username: user.username,
        nickname: data.profile.nickname,
        unit: data.profile.favoriteUnit,
        photoData: data.profile.photoData,
        isAdmin: adminNow
      }, new Date().toISOString(), { isAdmin: adminNow });
      // v1.1.3 수정 모드: 허용된 필드만 PATCH (authorUid · likeCount · commentCount · isPinned · pinnedAt · pinnedCommentId · createdAt 불변)
      if (editing) {
        var edited = L.buildPostEditPatch({
          category: form.category,
          title: form.title,
          body: form.body,
          imageData: form.imageData,
          attachedRecord: form.attachedRecord,
          chartLevel: form.chartLevel,
          chartUrl: form.chartUrl,
          eventRun: { isOpen: editingEventOpen, targetTime: form.targetTime, slots: form.slots, contact: form.contact }
        }, {
          post: editing,
          myUid: user.uid,
          isAdmin: adminNow,
          nowIso: new Date().toISOString()
        });
        if (!edited.ok) {
          form.message = edited.error;
          refreshCompose();
          return;
        }
        form.busy = true;
        form.message = '';
        refreshCompose();
        window.SekaiCloud.updatePost(editing.id, edited.patch).then(function () {
          form.busy = false;
          var updated = L.applyPostEditPatch(editing, edited.patch);
          closeModal(entry);
          if (updated && typeof onEdited === 'function') onEdited(updated);
          if (ui.tab === 'community') refreshCommunityList();
          showToast('게시글을 수정했어요.');
        }, function (err) {
          form.busy = false;
          form.message = cloudFriendly(err);
          refreshCompose();
        });
        return;
      }
      if (!built.ok) {
        form.message = built.error;
        refreshCompose();
        return;
      }
      form.busy = true;
      form.message = '';
      refreshCompose();
      window.SekaiCloud.createPost(built.doc).then(function (saved) {
        form.busy = false;
        var parsed = L.parsePost(saved, saved && saved.id);
        if (parsed) ui.community.posts.unshift(parsed);
        ui.community.category = null;
        closeModal(entry);
        refreshCommunityList();
        showToast('글을 올렸어요!');
      }, function (err) {
        form.busy = false;
        form.message = cloudFriendly(err);
        refreshCompose();
      });
    }

    card.addEventListener('input', function (e) {
      if (form.message && e.target && e.target.id) { form.message = ''; }
      syncFormFromDom();
      updateBodyCount();
      if (form.message === '') {
        var msgEl = card.querySelector('#composeMessage');
        if (msgEl) { msgEl.hidden = true; msgEl.textContent = ''; }
      }
    });
    card.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-action]') : null;
      if (!a) return;
      var action = a.dataset.action;
      if (action === 'compose-cancel') { closeModal(entry); return; }
      if (action === 'compose-category') {
        syncFormFromDom();
        var picked = a.dataset.category || '';
        if (picked === L.NOTICE_CATEGORY && !authUserIsAdmin()) return;
        form.category = picked;
        form.message = '';
        refreshCompose();
        return;
      }
      if (action === 'compose-pick-record') { pickRecord(); return; }
      if (action === 'compose-pick-photo') {
        var photoInput = card.querySelector('#composePhotoInput');
        if (photoInput) photoInput.click();
        return;
      }
      if (action === 'compose-remove-photo') {
        syncFormFromDom();
        form.imageData = '';
        form.message = '';
        refreshCompose();
        return;
      }
      if (action === 'compose-submit') { submitCompose(); return; }
    });
    card.addEventListener('change', function (e) {
      var t = e.target;
      if (!t || t.id !== 'composePhotoInput') return;
      var file = t.files && t.files[0];
      try { t.value = ''; } catch (err) { /* 무시 */ }
      handleComposePhoto(file);
    });

    refreshCompose();
    addModal(entry);
    return entry;
  }


  /** 앱을 다시 열었을 때 실제 로그인 세션을 확인해서 로그인 상태를 맞춘다. */
  function refreshAuthFromCloud() {
    if (!cloudAvailable() || typeof window.SekaiCloud.refreshAuthState !== 'function') return;
    var meta = cloudMeta();
    if (!meta.uid && !meta.username) return;
    window.SekaiCloud.refreshAuthState().then(function () {
      onAuthChanged();
      if (ui.tab === 'settings') refreshMyShareCard();
    }, function () {});
  }

  function ensurePublicList(force) {
    if (!cloudAvailable()) {
      ui.friends.listError = '이 브라우저에서는 친구 공유 기능을 사용할 수 없어요.';
      refreshPublicList();
      return;
    }
    if (ui.friends.listLoading) return;
    if (ui.friends.listLoaded && !force) return;
    ui.friends.listLoading = true;
    ui.friends.listError = '';
    if (isCommunityProfiles()) refreshPublicList();
    window.SekaiCloud.fetchPublicList().then(function (list) {
      ui.friends.listLoading = false;
      ui.friends.listLoaded = true;
      ui.friends.list = list || [];
      if (isCommunityProfiles()) refreshPublicList();
    }, function (err) {
      ui.friends.listLoading = false;
      ui.friends.listError = cloudFriendly(err);
      if (isCommunityProfiles()) refreshPublicList();
    });
  }

  // ------------------------------------------------ 내 공유 카드 동작

  /** 아이디 / 비밀번호 찾기 모달 (v1.5.0 · v1.1.7 이메일 또는 식별코드 · v1.1.8 식별코드 → 가입 이메일로 재설정 메일 자동 발송 · 404면 관리자 재설정 요청 폴백) */
  function findAccountInner() {
    var help = L.FIND_USERNAME_HELP || '';
    return '<div class="modal-head find-account-head">' +
        '<h2 class="form-title">아이디 / 비밀번호 찾기</h2>' +
        '<button type="button" class="icon-btn find-close" data-action="find-close" aria-label="닫기">' + icon('close', 18) + '</button>' +
      '</div>' +
      '<div class="modal-scroll form-body find-account-body">' +
        '<div class="find-section">' +
          '<div class="section-label find-section-title">비밀번호 재설정</div>' +
          '<div class="caption find-caption">가입한 이메일 또는 식별코드(SR-XXXX-XXXX)를 넣으면 가입 이메일로 비밀번호 재설정 메일을 보내 드려요.</div>' +
          '<label class="field-label" for="findAccountInput">' + esc(L.RESET_INPUT_LABEL) + '</label>' +
          '<input class="input" id="findAccountInput" type="text" maxlength="254" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="' + esc(L.RESET_INPUT_PLACEHOLDER) + '" aria-label="' + esc(L.RESET_INPUT_LABEL) + '">' +
          '<button type="button" class="btn-primary btn-block find-reset-btn" id="findResetBtn" data-action="find-reset-submit">' + icon('mail', 16) + '<span>재설정 메일 보내기</span></button>' +
          '<div class="find-code-box" id="findCodeBox" hidden>' +
            '<div class="find-code-notice" id="findCodeNotice">' + esc(L.PASSWORD_RESET_CODE_NOTICE) + '</div>' +
            '<button type="button" class="btn-primary btn-block find-code-btn" id="findCodeRequestBtn" data-action="find-code-request">' + icon('mail', 16) + '<span>' + esc(L.PASSWORD_RESET_CODE_BUTTON_LABEL) + '</span></button>' +
          '</div>' +
          '<div class="friend-message find-account-message" id="findAccountMessage" role="status" hidden></div>' +
        '</div>' +
        '<div class="find-section">' +
          '<div class="section-label find-section-title">아이디 찾기</div>' +
          '<p class="find-help">' + esc(help) + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="modal-actions"><button type="button" class="btn-outline" data-action="find-close">닫기</button></div>';
  }

  function openFindAccountModal() {
    if (!cloudAvailable()) { showToast('이 브라우저에서는 아이디 / 비밀번호 찾기를 사용할 수 없어요.'); return null; }
    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('form-card', 'find-account-card');
    card.innerHTML = findAccountInner();
    var entry = { el: layer, type: 'modal' };
    var busy = false;

    function setFindMessage(text, kind) {
      var el = card.querySelector('#findAccountMessage');
      if (!el) return;
      el.hidden = !text;
      el.className = 'friend-message find-account-message' + (text ? (kind === 'error' ? ' is-error' : (kind === 'ok' ? ' is-ok' : ' is-notice')) : '');
      el.textContent = text || '';
      el.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    }
    function setBusy(next) {
      busy = next;
      var btn = card.querySelector('#findResetBtn');
      var inp = card.querySelector('#findAccountInput');
      if (btn) {
        btn.disabled = busy;
        var label = btn.querySelector('span');
        if (label) label.textContent = busy ? '보내는 중…' : '재설정 메일 보내기';
      }
      if (inp) inp.disabled = busy;
    }
    /** v1.1.8: 식별코드가 아직 인덱스에 없을 때(404) 보여 주는 폴백 — 안내 문구 + `관리자에게 재설정 요청 보내기` 버튼 */
    function showCodeFallback(text) {
      var box = card.querySelector('#findCodeBox');
      var notice = card.querySelector('#findCodeNotice');
      if (notice) notice.textContent = text || L.PASSWORD_RESET_CODE_NOTICE || '';
      if (box) box.hidden = false;
      setFindMessage('', '');
    }
    function clearFindState() {
      setFindMessage('', '');
      var box = card.querySelector('#findCodeBox');
      if (box) box.hidden = true;
    }
    function submitReset() {
      if (busy) return;
      var input = card.querySelector('#findAccountInput');
      var value = input ? input.value : '';
      var problem = L.resetIdentifierError(value);
      if (problem) {
        setFindMessage(problem, 'error');
        if (input) { try { input.focus(); } catch (e) { /* 무시 */ } }
        return;
      }
      // v1.1.8: 이메일 · 식별코드 모두 `재설정 메일 보내기` 버튼(Enter 포함)으로 바로 발송한다
      setBusy(true);
      clearFindState();
      window.SekaiCloud.requestPasswordReset(value).then(function (res) {
        setBusy(false);
        var msg = (res && res.message) || '';
        if (res && res.sent) setFindMessage(msg, 'ok');
        else if (res && res.code && !res.sent) showCodeFallback(msg);
        else if (res && res.legacy) setFindMessage(msg, 'notice');
        else setFindMessage(msg || '재설정 메일을 보내지 못했어요.', 'error');
      }, function (err) {
        setBusy(false);
        setFindMessage(cloudFriendly(err), 'error');
      });
    }
    /** v1.1.7: 식별코드 → 문의하기 모달을 `계정 · 비밀번호 찾기` 제목 · 재설정 요청 본문 템플릿으로 미리 채워 연다 */
    function requestResetByCode() {
      var input = card.querySelector('#findAccountInput');
      var code = L.normalizeUserCode(input ? input.value : '');
      if (!code) return;
      closeModal(entry);
      openInquiryModal({ title: L.PASSWORD_RESET_INQUIRY_TITLE, body: L.passwordResetInquiryBody(code) });
    }

    card.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'findAccountInput') clearFindState();
    });
    card.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-action]') : null;
      if (!a) return;
      if (a.dataset.action === 'find-close') { closeModal(entry); return; }
      if (a.dataset.action === 'find-reset-submit') { submitReset(); return; }
      if (a.dataset.action === 'find-code-request') { requestResetByCode(); return; }
    });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target && e.target.id === 'findAccountInput') {
        e.preventDefault();
        submitReset();
      }
    });
    addModal(entry);
    var first = card.querySelector('#findAccountInput');
    if (first) { try { first.focus(); } catch (e) { /* 무시 */ } }
    return entry;
  }

  function switchAuthMode(mode) {
    var next = mode === 'signup' ? 'signup' : 'signin';
    if (ui.friends.authMode === next) return;
    ui.friends.authMode = next;
    ui.friends.authMessage = '';
    ui.friends.authError = false;
    if (ui.tab === 'settings') refreshMyShareCard();
  }

  function submitAuth() {
    if (ui.friends.authBusy) return;
    if (!cloudAvailable()) { ui.friends.authMessage = '이 브라우저에서는 로그인 기능을 사용할 수 없어요.'; ui.friends.authError = true; refreshMyShareCard(); return; }
    var isSignup = ui.friends.authMode === 'signup';
    var usernameEl = $('authUsernameInput');
    var emailEl = $('authEmailInput');
    var passwordEl = $('authPasswordInput');
    var password2El = $('authPassword2Input');
    var identifierRaw = usernameEl ? usernameEl.value : '';
    var password = passwordEl ? passwordEl.value : '';
    var password2 = password2El ? password2El.value : '';
    // v1.5.4: 로그인 상태 유지 체크박스 (기본 체크) — 화면의 체크 상태를 그대로 읽는다
    var keepEl = $('authKeepLoggedIn');
    var keepLoggedIn = keepEl ? !!keepEl.checked : (ui.friends.keepLoggedIn !== false);
    ui.friends.keepLoggedIn = keepLoggedIn;
    var fail = function (text) {
      ui.friends.authBusy = false;
      ui.friends.authMessage = text;
      ui.friends.authError = true;
      if (ui.tab === 'settings') refreshMyShareCard();
    };
    var call;
    if (isSignup) {
      var username = L.normalizeUsername(identifierRaw);
      var email = L.normalizeEmail(emailEl ? emailEl.value : '');
      ui.friends.authUsername = username;
      ui.friends.authEmail = email;
      var usernameProblem = L.usernameError(username);
      if (usernameProblem) { fail(usernameProblem); return; }
      var emailProblem = L.emailError(email);
      if (emailProblem) { fail(emailProblem); return; }
      if (!L.isValidPassword(password)) { fail('비밀번호는 6자 이상으로 입력해 주세요.'); return; }
      if (password !== password2) { fail('비밀번호가 서로 달라요. 비밀번호 확인을 다시 입력해 주세요.'); return; }
      // v1.1.6: 전화번호 없이 이메일 · 아이디 · 닉네임 · 비밀번호만으로 가입
      call = window.SekaiCloud.signUp(username, email, password, keepLoggedIn);
    } else {
      var identifier = String(identifierRaw == null ? '' : identifierRaw).trim();
      ui.friends.authUsername = L.parseLoginIdentifier(identifier).value;
      var idProblem = L.loginIdentifierError(identifier);
      if (idProblem) { fail(idProblem); return; }
      if (!L.isValidPassword(password)) { fail('비밀번호는 6자 이상으로 입력해 주세요.'); return; }
      call = window.SekaiCloud.signIn(identifier, password, keepLoggedIn);
    }
    ui.friends.authBusy = true;
    ui.friends.authMessage = '';
    ui.friends.authError = false;
    if (ui.tab === 'settings') refreshMyShareCard();
    call.then(function (res) {
      // v1.5.3 관리자(pjs_0616)는 Firebase 비밀번호 인증 직후, 로그인 완료 전에 2차 비밀번호 모달을 띄운다.
      if (!isSignup && res && res.pendingAdminPasskey) {
        ui.friends.authBusy = false;
        ui.friends.authMessage = '';
        ui.friends.authError = false;
        ui.friends.authUsername = '';
        if (ui.tab === 'settings') refreshMyShareCard();
        onAuthChanged();
        openAdminPasskeyModal(res);
        return;
      }
      ui.friends.authBusy = false;
      ui.friends.authUsername = '';
      ui.friends.authEmail = '';
      ui.friends.authMessage = '';
      ui.friends.authError = false;
      ui.friends.cardMessage = isSignup
        ? ((res && res.indexWarning) || '계정을 만들었어요. 이제 "내 기록 올리기 (동기화)"로 기록을 올려 보세요.')
        : '로그인했어요.';
      ui.friends.cardError = false;
      if (ui.tab === 'settings') refreshMyShareCard();
      onAuthChanged();
    }, function (err) {
      fail(cloudFriendly(err));
    });
  }

  // v1.1.4: 점검 화면 `관리자 로그인` 으로 2차 비밀번호 모달에 들어온 경우 통과 직후 한 번 부를 훅 (평소엔 null)
  var adminPasskeySuccessHook = null;

  /**
   * v1.5.3 관리자 2차 비밀번호(패스키) 모달 — 관리자 비밀번호 인증 직후 로그인 완료 전에 띄운다.
   *   · 확인 → 서버(로컬 판정) 검증 일치 시에만 로그인 완료 · 관리자 세션(isAdmin) 활성화
   *   · 불일치 → "2차 비밀번호가 올바르지 않아요." · 다시 입력 가능 (5회 연속 실패 시 자동 로그아웃)
   *   · 취소 · 배경 클릭 · Esc → 즉시 Firebase signOut() 으로 로그인 취소
   * 2차 비밀번호 평문은 코드 · 저장소 어디에도 남기지 않는다 (logic.js 의 솔트 + SHA-256 해시 상수만 사용).
   */
  function openAdminPasskeyModal(pending) {
    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('form-card', 'admin-passkey-card');
    var busy = false;
    var done = false;
    var message = '';
    var messageError = false;
    var entry = { el: layer, type: 'modal' };

    function inner() {
      return '<div class="modal-head admin-passkey-head">' +
          '<h2 class="form-title">관리자 2차 비밀번호</h2>' +
          '<div class="admin-passkey-sub">관리자 계정이에요. 로그인을 마치려면 2차 비밀번호를 한 번 더 입력해 주세요.</div>' +
        '</div>' +
        '<div class="modal-scroll form-body admin-passkey-body">' +
          '<label class="field-label" for="adminPasskeyInput">2차 비밀번호</label>' +
          '<div class="password-field">' +
            '<input class="input password-input" id="adminPasskeyInput" type="password" maxlength="72" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="2차 비밀번호" aria-label="2차 비밀번호"' + (busy ? ' disabled' : '') + '>' +
            '<button type="button" class="password-toggle" data-action="toggle-password" data-target="adminPasskeyInput" aria-label="비밀번호 보기" aria-pressed="false" title="비밀번호 보기">' + icon('eye', 18) + '</button>' +
          '</div>' +
          '<div class="friend-message admin-passkey-message" id="adminPasskeyMessage" role="alert"' + (message ? '' : ' hidden') + '>' + esc(message) + '</div>' +
        '</div>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn-outline" data-action="admin-passkey-cancel"' + (busy ? ' disabled' : '') + '>취소</button>' +
          '<button type="button" class="btn-primary" data-action="admin-passkey-confirm"' + (busy ? ' disabled' : '') + '>' + (busy ? '확인 중…' : '확인') + '</button>' +
        '</div>';
    }

    function refresh() {
      var prev = card.querySelector('#adminPasskeyInput');
      var draft = prev ? prev.value : '';
      card.innerHTML = inner();
      var inp = card.querySelector('#adminPasskeyInput');
      if (inp) { inp.value = draft; try { inp.focus(); } catch (e) { /* 무시 */ } }
    }

    function applyAuthDone(text, isError) {
      ui.friends.authBusy = false;
      ui.friends.authUsername = '';
      ui.friends.authEmail = '';
      ui.friends.authMessage = text || '';
      ui.friends.authError = !!isError;
      if (ui.tab === 'settings') refreshMyShareCard();
      onAuthChanged();
    }

    function finishSuccess(res) {
      if (done) return;
      done = true;
      closeModal(entry);
      ui.friends.cardMessage = '관리자로 로그인했어요.';
      ui.friends.cardError = false;
      applyAuthDone('', false);
      // v1.1.4: 점검 화면의 `관리자 로그인` 으로 들어온 경우 — 잠금이 풀린 직후 안내 토스트(openMaintenanceAdminLogin 이 잠깐 걸어 둔 훅)
      var hook = adminPasskeySuccessHook;
      adminPasskeySuccessHook = null;
      if (typeof hook === 'function') { try { hook(res); } catch (e) { /* 무시 */ } }
    }

    function confirmPasskey() {
      if (busy || done) return;
      var inp = card.querySelector('#adminPasskeyInput');
      var value = inp ? inp.value : '';
      busy = true;
      message = '';
      messageError = false;
      refresh();
      window.SekaiCloud.completeAdminPasskey(value).then(function (res) {
        busy = false;
        finishSuccess(res);
      }, function (err) {
        busy = false;
        if (err && err.code === 'admin-passkey-locked') {
          done = true;
          closeModal(entry);
          applyAuthDone((err && err.message) || '2차 비밀번호를 5회 연속으로 잘못 입력했어요.\n자동으로 로그아웃했어요. 다시 로그인해 주세요.', true);
          return;
        }
        message = (err && err.code === 'admin-passkey-invalid') ? L.ADMIN_PASSKEY_ERROR : cloudFriendly(err);
        messageError = true;
        refresh();
        var inp2 = card.querySelector('#adminPasskeyInput');
        if (inp2) { inp2.value = ''; try { inp2.focus(); } catch (e) { /* 무시 */ } }
      });
    }

    function cancelPasskey() {
      if (done) return;
      done = true;
      adminPasskeySuccessHook = null;
      closeModal(entry);
      ui.friends.authBusy = false;
      if (window.SekaiCloud && typeof window.SekaiCloud.cancelAdminSignIn === 'function') {
        window.SekaiCloud.cancelAdminSignIn();
      }
      applyAuthDone('관리자 로그인을 취소했어요.', false);
    }

    // 모달을 어떤 방식으로 닫든(취소 · 배경 · Esc · 뒤로가기) 로그인은 취소된다.
    entry.onClose = function () { if (!done) cancelPasskey(); };

    card.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-action]') : null;
      if (!a) return;
      var action = a.dataset.action;
      if (action === 'toggle-password') { togglePasswordVisibility(a); return; }
      if (action === 'admin-passkey-cancel') { cancelPasskey(); return; }
      if (action === 'admin-passkey-confirm') { confirmPasskey(); return; }
    });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target && e.target.id === 'adminPasskeyInput') {
        e.preventDefault();
        confirmPasskey();
      }
    });

    refresh();
    addModal(entry);
    return entry;
  }

  function signOutAccount() {
    if (ui.friends.busy) return;
    if (!cloudAvailable()) return;
    ui.friends.busy = true;
    ui.friends.cardMessage = '';
    ui.friends.cardError = false;
    ui.friends.authMessage = '';
    ui.friends.authError = false;
    if (ui.tab === 'settings') refreshMyShareCard();
    window.SekaiCloud.signOut().then(function () {
      ui.friends.busy = false;
      ui.friends.authMode = 'signin';
      ui.friends.authUsername = '';
      ui.friends.authEmail = '';
      ui.friends.authMessage = L.LOGOUT_MESSAGE;
      ui.friends.authError = false;
      if (ui.tab === 'settings') refreshMyShareCard();
      onAuthChanged();
    }, function (err) {
      ui.friends.busy = false;
      ui.friends.cardMessage = cloudFriendly(err);
      ui.friends.cardError = true;
      if (ui.tab === 'settings') refreshMyShareCard();
    });
  }

  /** v1.1.6 레거시 전화번호 해시 기록 삭제 모달 — v1.1.5 에서 전화번호로 가입한 기존 유저 전용(선택)
   *   · 입력한 전화번호 원문은 입력칸에만 잠시 있다가 해시를 만든 직후 지운다 (ui 상태 · localStorage · 서버에 절대 저장하지 않음)
   *   · phoneHash = SHA-256('sekai-record-phone-v1:' + 숫자만) → DELETE phoneIndex/{phoneHash} (본인 확인은 Firestore 규칙이 서버에서)
   *   · 응답별 안내: 성공 · 404(없음) · 403(다른 계정 소유) */
  function openLegacyPhoneDeleteModal() {
    if (!cloudAvailable()) { showToast('이 브라우저에서는 사용할 수 없어요.'); return null; }
    var user = currentAuthUser();
    if (!user || !user.uid) { showToast(L.LEGACY_PHONE_DELETE_LOGIN_REQUIRED); return null; }
    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('form-card', 'legacy-phone-modal-card');
    var entry = { el: layer, type: 'modal' };
    card.innerHTML = '<div class="modal-head legacy-phone-modal-head">' +
        '<h2 class="form-title">' + esc(L.LEGACY_PHONE_DELETE_TITLE) + '</h2>' +
      '</div>' +
      '<div class="modal-scroll form-body legacy-phone-modal-body">' +
        '<div class="legacy-phone-notice">' + esc(L.LEGACY_PHONE_DELETE_NOTICE) + '</div>' +
        '<label class="field-label" for="legacyPhoneInput">' + esc(L.LEGACY_PHONE_DELETE_FIELD_LABEL) + '</label>' +
        '<input class="input" id="legacyPhoneInput" type="tel" inputmode="numeric" maxlength="13" autocomplete="off" placeholder="' + esc(L.LEGACY_PHONE_DELETE_PLACEHOLDER) + '" aria-label="' + esc(L.LEGACY_PHONE_DELETE_FIELD_LABEL) + '">' +
        '<div class="caption legacy-phone-caption">입력한 번호는 해시로 바꿔 삭제 확인에만 쓰고, 어디에도 저장하지 않아요.</div>' +
        '<div class="friend-message" id="legacyPhoneMessage" role="status" hidden></div>' +
      '</div>' +
      '<div class="modal-actions legacy-phone-actions">' +
        '<button type="button" class="btn-danger legacy-phone-delete-btn" data-action="legacy-phone-delete">' + esc(L.LEGACY_PHONE_DELETE_BUTTON) + '</button>' +
        '<button type="button" class="btn-outline legacy-phone-close-btn" data-action="legacy-phone-close">닫기</button>' +
      '</div>';
    var busy = false;

    function setBusy(next) {
      busy = next;
      var btn = card.querySelector('.legacy-phone-delete-btn');
      var closeBtn = card.querySelector('.legacy-phone-close-btn');
      var inp = card.querySelector('#legacyPhoneInput');
      if (btn) { btn.disabled = next; btn.textContent = next ? '삭제 중…' : L.LEGACY_PHONE_DELETE_BUTTON; }
      if (closeBtn) closeBtn.disabled = next;
      if (inp) inp.disabled = next;
    }

    function setMessage(text, isError) {
      var m = card.querySelector('#legacyPhoneMessage');
      if (!m) return;
      m.textContent = text || '';
      m.className = 'friend-message' + (isError ? ' is-error' : '');
      m.setAttribute('role', isError ? 'alert' : 'status');
      m.hidden = !text;
    }

    function submit() {
      if (busy) return;
      var inp = card.querySelector('#legacyPhoneInput');
      var raw = inp ? inp.value : '';
      var problem = L.phoneError(raw);
      if (problem) { setMessage(problem, true); return; }
      var hash = L.phoneHash(raw);
      if (!hash) { setMessage(L.PHONE_ERROR, true); return; }
      // 원문은 해시를 만든 직후 입력칸에서 즉시 지운다
      if (inp) inp.value = '';
      setBusy(true);
      setMessage('', false);
      window.SekaiCloud.deleteLegacyPhoneIndex(hash).then(function (res) {
        setBusy(false);
        var result = res && res.result;
        if (result === 'deleted') {
          setMessage(L.LEGACY_PHONE_DELETE_SUCCESS, false);
          showToast(L.LEGACY_PHONE_DELETE_SUCCESS);
        } else if (result === 'not-found') {
          setMessage(L.LEGACY_PHONE_DELETE_NOT_FOUND, false);
        } else if (result === 'forbidden') {
          setMessage(L.LEGACY_PHONE_DELETE_FORBIDDEN, true);
        } else {
          setMessage(L.LEGACY_PHONE_DELETE_ERROR + (res && res.status ? ' (' + res.status + ')' : ''), true);
        }
      }, function (err) {
        setBusy(false);
        setMessage(cloudFriendly(err), true);
      });
    }

    card.addEventListener('input', function (e) {
      // v1.1.6 레거시 전화번호 기록 삭제 모달 입력란 자동 하이픈 (010-1234-5678 · 원문은 ui 상태에 저장하지 않는다)
      if (e.target && e.target.id === 'legacyPhoneInput') {
        var formattedPhone = L.formatPhoneInput(e.target.value);
        if (formattedPhone !== e.target.value) e.target.value = formattedPhone;
      }
    });
    card.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-action]') : null;
      if (!a) return;
      if (a.dataset.action === 'legacy-phone-close') { if (!busy) closeModal(entry); return; }
      if (a.dataset.action === 'legacy-phone-delete') { submit(); return; }
    });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target && e.target.id === 'legacyPhoneInput') { e.preventDefault(); submit(); }
    });
    addModal(entry);
    return entry;
  }

  function syncMyShare() {
    if (ui.friends.busy) return;
    if (!cloudAvailable()) { ui.friends.cardMessage = '이 브라우저에서는 친구 공유 기능을 사용할 수 없어요.'; ui.friends.cardError = true; refreshMyShareCard(); return; }
    if (!currentAuthUser()) { ui.friends.cardMessage = '먼저 로그인해 주세요.'; ui.friends.cardError = true; if (ui.tab === 'settings') refreshMyShareCard(); return; }
    // v1.1.6: 커뮤니티 이용 정지 중이면 공개 프로필 업로드(동기화) 불가
    if (blockIfBanned()) return;
    var meta = cloudMeta();
    var firstTime = !meta.shared;
    ui.friends.busy = true;
    ui.friends.cardMessage = '';
    if (ui.tab === 'settings') refreshMyShareCard();
    var doPublish = function () {
      window.SekaiCloud.publish(data, { isPublic: meta.shared ? meta.isPublic : true, shareCode: meta.shareCode }).then(function (res) {
        ui.friends.busy = false;
        ui.friends.cardMessage = firstTime
          ? '내 기록을 올렸어요! 친구 코드 ' + res.meta.shareCode + ' 를 친구에게 알려 주세요.'
          : '최신 기록을 클라우드에 올렸어요.';
        ui.friends.cardError = false;
        if (ui.tab === 'settings') refreshMyShareCard();
        ui.friends.listLoaded = false;
        ensurePublicList(true);
      }, function (err) {
        ui.friends.busy = false;
        ui.friends.cardMessage = cloudFriendly(err);
        ui.friends.cardError = true;
        if (ui.tab === 'settings') refreshMyShareCard();
      });
    };
    if (!firstTime) { doPublish(); return; }
    // 새 기기(로컬에 공유 정보 없음)에서 서버에 이미 올린 기록을 빈 기록으로 덮어쓰지 않도록 먼저 확인한다.
    window.SekaiCloud.fetchMyProfile().then(function (existing) {
      if (existing && (existing.shareCode || existing.records.length > 0)) {
        window.SekaiCloud.patchMeta({
          shareCode: existing.shareCode || '',
          shared: true,
          isPublic: existing.isPublic,
          lastSyncedAt: existing.updatedAt || Date.now(),
          uid: existing.uid || (currentAuthUser() || {}).uid || ''
        });
        ui.friends.busy = false;
        ui.friends.cardMessage = '서버에 이미 올린 기록이 있어요.\n먼저 "서버 기록 불러오기"로 이 기기로 가져온 뒤 다시 올려 주세요. (서버 기록 덮어쓰기 방지)';
        ui.friends.cardError = false;
        if (ui.tab === 'settings') refreshMyShareCard();
        return;
      }
      doPublish();
    }, function () { doPublish(); });
  }

  /** 서버(profiles/{uid})에 저장된 내 프로필·기록을 이 기기로 가져와 병합한다. */
  function pullMyShare() {
    if (ui.friends.busy) return;
    if (!cloudAvailable()) { ui.friends.cardMessage = '이 브라우저에서는 친구 공유 기능을 사용할 수 없어요.'; ui.friends.cardError = true; refreshMyShareCard(); return; }
    var user = currentAuthUser();
    if (!user) { ui.friends.cardMessage = '먼저 로그인해 주세요.'; ui.friends.cardError = true; if (ui.tab === 'settings') refreshMyShareCard(); return; }
    ui.friends.busy = true;
    ui.friends.cardMessage = '';
    if (ui.tab === 'settings') refreshMyShareCard();
    window.SekaiCloud.fetchMyProfile().then(function (profile) {
      if (!profile) {
        ui.friends.busy = false;
        ui.friends.cardMessage = '서버에 저장된 기록이 아직 없어요. "내 기록 올리기 (동기화)"로 먼저 올려 보세요.';
        ui.friends.cardError = false;
        if (ui.tab === 'settings') refreshMyShareCard();
        return;
      }
      var imported = L.importSharedProfile(data, profile);
      commit(imported.data);
      refreshPhotoEditors();
      var meta = cloudMeta();
      window.SekaiCloud.patchMeta({
        shareCode: profile.shareCode || meta.shareCode,
        shared: true,
        isPublic: profile.isPublic,
        lastSyncedAt: profile.updatedAt || Date.now(),
        uid: profile.uid || (user && user.uid) || meta.uid
      });
      // v1.1.9: 수동으로 불러온 뒤에는 이 계정 슬롯이 서버와 같은 시점이라고 기록한다 (다음 자동 확인에서 오래된 서버 기록으로 덮어쓰지 않게)
      L.writeOwnerSyncTime(window.localStorage, storageOwner, profile.updatedAt || Date.now());
      ui.friends.busy = false;
      ui.friends.cardMessage = '서버 기록을 불러왔어요. 채보 ' + imported.applied + '개 반영 (새 기록 ' + imported.added + ' · 갱신 ' + imported.updated + ')\n프로필도 서버 값으로 맞췄어요.';
      ui.friends.cardError = false;
      if (ui.tab === 'settings') refreshMyShareCard();
      ui.friends.listLoaded = false;
      ensurePublicList(true);
    }, function (err) {
      ui.friends.busy = false;
      ui.friends.cardMessage = cloudFriendly(err);
      ui.friends.cardError = true;
      if (ui.tab === 'settings') refreshMyShareCard();
    });
  }

  function toggleMyPublic() {
    if (ui.friends.busy) return;
    if (!cloudAvailable()) return;
    // v1.1.6: 커뮤니티 이용 정지 중이면 전체 공개 표시(isPublic) 변경 불가
    if (blockIfBanned()) return;
    var meta = cloudMeta();
    if (!meta.shared) return;
    var next = !meta.isPublic;
    ui.friends.busy = true;
    ui.friends.cardMessage = '';
    if (ui.tab === 'settings') refreshMyShareCard();
    window.SekaiCloud.setPublic(data, next).then(function () {
      ui.friends.busy = false;
      ui.friends.cardMessage = next
        ? '전체 공개 목록에 표시했어요. 이제 친구 코드로 누구나 찾을 수 있어요.'
        : '공개를 껐어요. 이제 내 기록은 나만 볼 수 있어요.';
      ui.friends.cardError = false;
      if (ui.tab === 'settings') refreshMyShareCard();
      ui.friends.listLoaded = false;
      ensurePublicList(true);
    }, function (err) {
      ui.friends.busy = false;
      ui.friends.cardMessage = cloudFriendly(err);
      ui.friends.cardError = true;
      if (ui.tab === 'settings') refreshMyShareCard();
    });
  }

  function deleteMyShare() {
    if (ui.friends.busy) return;
    if (!cloudAvailable()) return;
    confirmDialog({
      title: '내 공유 데이터를 삭제할까요?',
      message: '클라우드에 올린 프로필과 채보 기록, 친구 코드가 모두 삭제돼요.\n이 기기의 기록은 그대로 남아 있어요.',
      confirmLabel: '삭제',
      dismissLabel: '취소',
      danger: true,
      onConfirm: function () {
        ui.friends.busy = true;
        ui.friends.cardMessage = '';
        if (ui.tab === 'settings') refreshMyShareCard();
        window.SekaiCloud.deleteMyShare().then(function () {
          ui.friends.busy = false;
          ui.friends.cardMessage = '클라우드에 올린 공유 데이터를 삭제했어요. 이 기기의 기록은 그대로 있어요.';
          ui.friends.cardError = false;
          if (ui.tab === 'settings') refreshMyShareCard();
          ui.friends.listLoaded = false;
          ensurePublicList(true);
        }, function (err) {
          ui.friends.busy = false;
          ui.friends.cardMessage = cloudFriendly(err);
          ui.friends.cardError = true;
          if (ui.tab === 'settings') refreshMyShareCard();
        });
      }
    });
  }

  function copyTextWithToast(text, okMessage, failMessage) {
    var ok = function () { showToast(okMessage); };
    var fail = function () {
      if (legacyCopy(text)) ok();
      else showToast(failMessage || '클립보드에 복사하지 못했어요.');
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(ok, fail);
    } else {
      fail();
    }
  }

  /** v1.1.6 식별코드 복사 — 클립보드 + 토스트 */
  function copyUserCode(code) {
    var text = String(code == null ? '' : code).trim();
    if (!text) return;
    copyTextWithToast(text, L.USER_CODE_COPIED_TOAST_PREFIX + text);
  }

  function shareLinkFor(code) {
    var base = String(window.location.href).split('#')[0].split('?')[0];
    return base + '?friend=' + encodeURIComponent(code);
  }

  function shareMyCode() {
    var meta = cloudMeta();
    if (!meta.shareCode) return;
    copyTextWithToast(meta.shareCode, '친구 코드를 복사했어요: ' + meta.shareCode);
  }

  function shareMyLink() {
    var meta = cloudMeta();
    if (!meta.shareCode) return;
    var url = shareLinkFor(meta.shareCode);
    if (navigator.share) {
      try {
        navigator.share({ title: '세카이 레코드', text: '내 세카이 레코드 채보 기록을 구경해 보세요! 친구 코드: ' + meta.shareCode, url: url }).catch(function () {});
        return;
      } catch (e) { /* 공유 시트를 못 쓰면 링크 복사로 대체 */ }
    }
    copyTextWithToast(url, '공유 링크를 복사했어요.', '링크를 복사하지 못했어요.');
  }

  // ------------------------------------------------ 친구 코드로 찾기 · 프로필 모달

  function searchFriendByCode() {
    if (ui.friends.searchBusy) return;
    if (friendCodeTimer) { clearTimeout(friendCodeTimer); friendCodeTimer = null; }
    var input = $('friendCodeInput');
    var raw = input ? input.value : ui.friends.searchCode;
    var code = L.normalizeShareCode(raw);
    ui.friends.searchCode = code;
    if (input) input.value = code;
    var clear = $('friendCodeClear');
    if (clear) clear.hidden = !code;
    ui.friends.searchError = '';
    ui.friends.searchInfo = '';
    if (!code) {
      ui.friends.searchError = '친구 코드를 입력해 주세요.';
      updateFriendSearchMessage();
      return;
    }
    if (!L.isValidShareCode(code)) {
      ui.friends.searchError = '친구 코드는 6자리 영문 대문자 · 숫자예요. (0 · O · 1 · I 는 쓰지 않아요)';
      updateFriendSearchMessage();
      return;
    }
    if (!cloudAvailable()) {
      ui.friends.searchError = '이 브라우저에서는 친구 공유 기능을 사용할 수 없어요.';
      updateFriendSearchMessage();
      return;
    }
    ui.friends.searchBusy = true;
    refreshFriendSearchButton();
    ui.friends.searchInfo = '친구 코드 ' + code + ' 의 프로필을 찾는 중이에요…';
    updateFriendSearchMessage();
    window.SekaiCloud.fetchByCode(code).then(function (profile) {
      ui.friends.searchBusy = false;
      refreshFriendSearchButton();
      if (!profile) {
        ui.friends.searchInfo = '';
        ui.friends.searchError = '코드 ' + code + ' 에 해당하는 공개 프로필을 찾지 못했어요.\n친구가 "전체 공개 목록에 표시"를 켰는지, 코드가 맞는지 확인해 주세요.';
        if (isCommunityProfiles()) updateFriendSearchMessage();
        return;
      }
      ui.friends.searchInfo = '';
      ui.friends.searchError = '';
      if (isCommunityProfiles()) updateFriendSearchMessage();
      openFriendProfile(profile);
    }, function (err) {
      ui.friends.searchBusy = false;
      refreshFriendSearchButton();
      ui.friends.searchInfo = '';
      ui.friends.searchError = cloudFriendly(err);
      if (isCommunityProfiles()) updateFriendSearchMessage();
    });
  }

  function friendDiffChipsHtml(selected) {
    var html = '<button type="button" class="chip' + (selected == null ? ' selected' : '') + '" data-action="friend-pick-diff" data-diff="">난이도 전체</button>';
    L.DIFFICULTIES.forEach(function (d) {
      var sel = selected === d.name;
      html += '<button type="button" class="chip' + (sel ? ' selected' : '') + '" data-action="friend-pick-diff" data-diff="' + d.name + '">' + esc(d.label) + '</button>';
    });
    return html;
  }

  function friendStatusChipsHtml(selected) {
    var html = '<button type="button" class="chip' + (selected == null ? ' selected' : '') + '" data-action="friend-pick-status" data-status="">상태 전체</button>';
    L.STATUSES.forEach(function (s) {
      var sel = selected === s.name;
      html += '<button type="button" class="chip' + (sel ? ' selected' : '') + '" data-action="friend-pick-status" data-status="' + s.name + '">' + esc(s.label) + '</button>';
    });
    return html;
  }

  function friendRecentRowHtml(r) {
    var d = L.DIFFICULTY_BY_NAME[r.difficulty];
    var parts = [];
    if (r.level > 0) parts.push('Lv ' + r.level);
    if (r.score != null) parts.push('스코어 ' + L.formatNumber(r.score));
    if (r.accuracy != null) parts.push('정확도 ' + L.formatAccuracy(r.accuracy));
    if (r.playedAt) {
      var t = Date.parse(r.playedAt);
      if (t > 0) parts.push(L.relativeTime(t));
    }
    return '<div class="friend-recent">' +
      '<div class="tl-top"><span class="diff-badge diff-' + d.name + '">' + d.label + '</span>' +
        '<span class="tl-title">' + esc(r.songTitle) + '</span>' +
        statusPillHtml(r.status, 'sm') + '</div>' +
      (r.altTitle ? '<div class="tl-parts">' + esc(r.altTitle) + '</div>' : '') +
      (parts.length ? '<div class="tl-parts">' + esc(parts.join(' · ')) + '</div>' : '') +
    '</div>';
  }

  function friendRecordRowHtml(r) {
    var d = L.DIFFICULTY_BY_NAME[r.difficulty];
    var u = L.unitOf(r.unit);
    var meta = [];
    if (r.score != null) meta.push('스코어 ' + L.formatNumber(r.score));
    if (r.accuracy != null) meta.push('정확도 ' + L.formatAccuracy(r.accuracy));
    var lvTxt = r.level > 0 ? L.levelLabel(r.level, r.songId, r.difficulty) : '';
    return '<div class="friend-record">' +
      '<div class="friend-record-title-row"><span class="friend-record-title">' + esc(r.title) + '</span>' +
        (r.altTitle ? '<span class="friend-record-alt">' + esc(r.altTitle) + '</span>' : '') + '</div>' +
      '<div class="friend-record-meta">' +
        '<span class="diff-badge diff-' + d.name + '">' + d.label + '</span>' +
        '<span class="friend-record-level">' + (r.level > 0 ? 'Lv ' + esc(lvTxt) : 'Lv -') + '</span>' +
        statusPillHtml(r.status, 'sm') +
        '<span class="unit-dot" style="background:' + u.color + '"></span>' +
        (meta.length ? '<span class="friend-record-parts">' + esc(meta.join(' · ')) + '</span>' : '') +
      '</div>' +
      (r.memo ? '<div class="friend-record-memo">' + esc(r.memo) + '</div>' : '') +
    '</div>';
  }

  function filterFriendRecords(records, view) {
    var q = String(view.query || '').trim().toLowerCase();
    return (records || []).filter(function (r) {
      if (view.difficulty && r.difficulty !== view.difficulty) return false;
      if (view.status && r.status !== view.status) return false;
      if (q) {
        var hay = (String(r.title || '') + ' ' + String(r.altTitle || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function friendProfileModalInner(p, view) {
    var theme = L.themeFor(p.favoriteUnit);
    var u = L.unitOf(p.favoriteUnit);
    var s = p.stats;
    var filtered = filterFriendRecords(p.records, view);
    var recents = p.recentPlays.length
      ? p.recentPlays.map(friendRecentRowHtml).join('')
      : '<p class="hint">아직 최근 플레이 기록이 없어요.</p>';
    var recordsHtml = filtered.length
      ? filtered.map(friendRecordRowHtml).join('')
      : '<p class="hint">조건에 맞는 기록이 없어요.</p>';
    var me = currentAuthUser();
    var canAdminDelete = authUserIsAdmin() && !!p.uid && (!me || me.uid !== p.uid);
    // v1.1.5: 관리자 — 상대가 본인 · 관리자가 아닐 때만 계정 정지 UI
    var canAdminBan = authUserIsAdmin() && !!p.uid && (!me || me.uid !== p.uid) && !L.isAdminProfile(p);
    // v1.1.7: 공개 프로필에는 식별코드(SR-XXXX-XXXX)를 표시하지 않는다 (본인 계정 카드 · 관리자 화면에만)
    return '<div class="friend-hero" style="background:linear-gradient(135deg, ' + theme.gradient[0] + ', ' + theme.gradient[1] + ' 55%, ' + theme.gradient[2] + ')">' +
        '<div class="hero-content">' +
          avatarHtml(p.photoData, p.favoriteUnit, 50, 'friend-avatar') +
          '<div class="hero-text">' +
            '<div class="hero-name friend-hero-name">' + adminDisplayNameHtml(p.nickname, L.isAdminProfile(p)) + '</div>' +
            '<div class="hero-line">Lv. ' + p.rank + ' · ' + esc(u.label) + '</div>' +
            (p.favoriteCharacter ? '<div class="hero-line dim">최애: ' + esc(p.favoriteCharacter) + '</div>' : '') +
            (p.bio ? '<div class="hero-bio">' + esc(p.bio) + '</div>' : '') +
          '</div>' +
          profileReportBtnHtml(p, 'friend-report-btn') +
          '<button type="button" class="icon-btn friend-close" data-action="friend-close" aria-label="닫기">' + icon('close', 20) + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="modal-scroll friend-modal-scroll">' +
        '<div class="stat-tiles">' +
          '<div class="stat-tile"><b>' + s.apCount + '</b><span>AP</span></div>' +
          '<div class="stat-tile"><b>' + s.fcCount + '</b><span>FC</span></div>' +
          '<div class="stat-tile"><b>' + s.clearCount + '</b><span>클리어</span></div>' +
          '<div class="stat-tile"><b>' + s.recordedCharts + '</b><span>기록된 채보</span></div>' +
        '</div>' +
        '<div class="rating-badges friend-rating-badges">' +
          '<span class="rating-badge geo"><span class="rating-badge-label">거병 점수</span><strong>' + L.formatNumber(profileRating(p).geo) + '</strong></span>' +
          '<span class="rating-badge muneo"><span class="rating-badge-label">문어 점수</span><strong>' + L.formatNumber(profileRating(p).muneo) + '</strong></span>' +
        '</div>' +
        (s.ratingFromRecords ? '<div class="caption friend-rating-note">예전에 올린 프로필이라 기록으로 계산한 점수예요.</div>' : '') +
        '<div class="caption friend-modal-caption">친구 코드 ' + esc(p.shareCode || '-') + (p.updatedAt ? ' · ' + esc(L.relativeTime(p.updatedAt)) + ' 동기화' : '') + '</div>' +
        '<div class="section-label" style="margin-top:8px">최근 플레이</div>' +
        recents +
        '<div class="section-label" style="margin-top:10px">기록한 곡 <span class="friend-count">' + filtered.length + ' / ' + p.records.length + '</span></div>' +
        '<div class="search-box friend-record-search">' + icon('search', 16) +
          '<input id="friendRecordSearch" type="search" placeholder="곡명 · 원제 검색" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="친구 기록에서 곡 검색" value="' + esc(view.query) + '">' +
        '</div>' +
        '<div class="chip-row" id="friendDiffChips">' + friendDiffChipsHtml(view.difficulty) + '</div>' +
        '<div class="chip-row" id="friendStatusChips">' + friendStatusChipsHtml(view.status) + '</div>' +
        '<div id="friendRecordList" class="friend-record-list">' + recordsHtml + '</div>' +
        (canAdminBan ? '<div id="friendBanBox" class="friend-ban-box">' + targetBanHtml(p.uid) + '</div>' : '') +
      '</div>' +
      '<div class="modal-actions">' +
        (canAdminDelete ? '<button type="button" class="btn-danger admin-profile-delete" data-action="friend-admin-delete">관리자: 프로필 삭제</button>' : '') +
        '<button type="button" class="btn-primary" data-action="friend-close">닫기</button>' +
      '</div>';
  }

  function openFriendProfile(profile) {
    if (!profile) return;
    var view = { query: '', difficulty: null, status: null };
    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('friend-modal-card');
    var entry = { el: layer, type: 'modal' };

    function refreshRecords() {
      var list = card.querySelector('#friendRecordList');
      if (!list) return;
      var filtered = filterFriendRecords(profile.records, view);
      list.innerHTML = filtered.length ? filtered.map(friendRecordRowHtml).join('') : '<p class="hint">조건에 맞는 기록이 없어요.</p>';
      var cnt = card.querySelector('.friend-count');
      if (cnt) cnt.textContent = filtered.length + ' / ' + profile.records.length;
      var dc = card.querySelector('#friendDiffChips');
      if (dc) dc.innerHTML = friendDiffChipsHtml(view.difficulty);
      var sc = card.querySelector('#friendStatusChips');
      if (sc) sc.innerHTML = friendStatusChipsHtml(view.status);
    }

    card.innerHTML = friendProfileModalInner(profile, view);
    // v1.1.5: 관리자로 열면 상대의 정지 상태(accountBans/{uid})를 읽어 정지 배지 · 버튼을 맞춘다
    var meNow = currentAuthUser();
    if (authUserIsAdmin() && profile.uid && !L.isAdminProfile(profile) && (!meNow || meNow.uid !== profile.uid)) {
      loadTargetBan(profile.uid, function () {
        var box = card.querySelector('#friendBanBox');
        if (box) box.innerHTML = targetBanHtml(profile.uid);
      });
    }
    card.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-action]') : null;
      if (!a) return;
      var action = a.dataset.action;
      if (action === 'friend-close') {
        closeModal(entry);
        return;
      }
      if (action === 'friend-report') {
        openReportModal({ targetType: L.REPORT_TARGET_PROFILE, profile: profile });
        return;
      }
      if (action === 'friend-ban-open') {
        if (!authUserIsAdmin()) return;
        openAccountBanModal(profile.uid, L.adminDisplayName(profile.nickname || '이름 없는 유저', L.isAdminProfile(profile)), {
          onChanged: function (ban) {
            ui.ban.targets[profile.uid] = { loading: false, checked: true, ban: ban || null };
            var box = card.querySelector('#friendBanBox');
            if (box) box.innerHTML = targetBanHtml(profile.uid);
          }
        });
        return;
      }
      if (action === 'friend-admin-delete') {
        if (!authUserIsAdmin()) return;
        confirmDialog({
          title: '관리자 권한으로 프로필을 삭제할까요?',
          message: '「' + L.adminDisplayName(profile.nickname || '이름 없는 친구', L.isAdminProfile(profile)) + '」 님의 공개 프로필과 기록이 서버에서 삭제돼요.\n그 사람의 기기에 있는 기록은 그대로 남아요. 되돌릴 수 없어요.',
          confirmLabel: '관리자: 프로필 삭제',
          dismissLabel: '취소',
          danger: true,
          onConfirm: function () {
            window.SekaiCloud.adminDeleteProfile(profile.uid).then(function () {
              ui.friends.list = (ui.friends.list || []).filter(function (x) { return x.uid !== profile.uid; });
              closeModal(entry);
              refreshPublicList();
              showToast('관리자 권한으로 프로필을 삭제했어요.');
            }, function (err) {
              showToast(cloudFriendly(err));
            });
          }
        });
        return;
      }
      if (action === 'friend-pick-diff') {
        view.difficulty = a.dataset.diff || null;
        refreshRecords();
        return;
      }
      if (action === 'friend-pick-status') {
        view.status = a.dataset.status || null;
        refreshRecords();
        return;
      }
    });
    card.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'friendRecordSearch') {
        view.query = e.target.value.slice(0, 40);
        refreshRecords();
      }
    });
    addModal(entry);
    return entry;
  }

  // ------------------------------------------------ 자동 동기화 (기록 저장 후 잠시 뒤 한 번)

  var cloudSyncTimer = null;

  function scheduleCloudSync() {
    if (!cloudAvailable()) return;
    if (navigator.onLine === false) return;
    var meta = cloudMeta();
    if (!meta.shared || !meta.shareCode) return;
    if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(function () {
      cloudSyncTimer = null;
      autoSyncNow();
    }, 1500);
  }

  function autoSyncNow() {
    if (!cloudAvailable()) return;
    if (ui.friends.syncing) { scheduleCloudSync(); return; }
    var meta = cloudMeta();
    if (!meta.shared || !meta.shareCode) return;
    ui.friends.syncing = true;
    window.SekaiCloud.publish(data, { isPublic: meta.isPublic, shareCode: meta.shareCode }).then(function () {
      ui.friends.syncing = false;
      if (ui.tab === 'settings') refreshMyShareCard();
    }, function (err) {
      ui.friends.syncing = false;
      if (ui.tab === 'settings') {
        ui.friends.cardMessage = '자동 동기화에 실패했어요.\n' + cloudFriendly(err);
        ui.friends.cardError = true;
        refreshMyShareCard();
      }
    });
  }

  function readFriendCodeFromUrl() {
    try {
      var search = String(window.location.search || '');
      if (search.length < 2) return '';
      var parts = search.replace(/^\?/, '').split('&');
      for (var i = 0; i < parts.length; i++) {
        var kv = parts[i].split('=');
        if (decodeURIComponent(kv[0] || '') !== 'friend') continue;
        var code = L.normalizeShareCode(decodeURIComponent((kv[1] || '').replace(/\+/g, ' ')));
        return L.isValidShareCode(code) ? code : '';
      }
    } catch (e) { /* 무시 */ }
    return '';
  }

  // ------------------------------------------------ 원격 점검 모드 (v1.1.4 · siteConfig/status)

  function siteStatus() {
    return ui.maintenance.status || L.defaultSiteStatus();
  }

  function isMaintenanceOn() {
    return siteStatus().maintenance === true;
  }

  /** 지금 이 기기가 `점검 중입니다` 화면으로 잠겨야 하는지 (점검 중 + 관리자 2차 비밀번호 통과 상태 아님) */
  function isMaintenanceLockedNow() {
    return L.isMaintenanceLocked(siteStatus(), authUserIsAdmin());
  }

  function maintenanceOverlayEl() { return $('maintenanceOverlay'); }

  function maintenanceOverlayHtml() {
    var s = siteStatus();
    var busy = ui.maintenance.loading;
    var eta = s.eta
      ? '<div class="maintenance-eta" id="maintenanceEta"><span class="maintenance-eta-label">' + esc(L.MAINTENANCE_ETA_LABEL) + '</span><span class="maintenance-eta-value">' + esc(s.eta) + '</span></div>'
      : '';
    return '<div class="maintenance-card" role="dialog" aria-modal="true" aria-labelledby="maintenanceTitle">' +
        '<div class="maintenance-icon" aria-hidden="true">' + icon('wrench', 30) + '</div>' +
        '<h1 class="maintenance-title" id="maintenanceTitle">' + esc(L.MAINTENANCE_TITLE) + '</h1>' +
        '<p class="maintenance-message">' + esc(L.maintenanceMessageText(s)) + '</p>' +
        eta +
        '<button type="button" class="btn-primary maintenance-recheck-btn" data-action="maintenance-recheck"' + (busy ? ' disabled' : '') + '>' + icon('refresh', 17) + (busy ? '확인 중…' : esc(L.MAINTENANCE_RECHECK_LABEL)) + '</button>' +
        '<div class="maintenance-recheck-msg" id="maintenanceRecheckMessage" role="status"' + (ui.maintenance.recheckMessage ? '' : ' hidden') + '>' + esc(ui.maintenance.recheckMessage) + '</div>' +
        '<button type="button" class="maintenance-admin-link" data-action="maintenance-admin-login">' + esc(L.MAINTENANCE_ADMIN_LOGIN_LABEL) + '</button>' +
      '</div>';
  }

  function onMaintenanceOverlayClick(e) {
    var a = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!a) return;
    var action = a.dataset.action;
    if (action === 'maintenance-recheck') refreshSiteStatus({ manual: true });
    else if (action === 'maintenance-admin-login') openMaintenanceAdminLogin();
  }

  /** 점검 중 잠금 오버레이 — 앱 전체(탭 · 모달 뒤)를 덮는다. 관리자 로그인 모달(z 100)은 이 위에 뜬다. */
  function ensureMaintenanceOverlay() {
    var locked = isMaintenanceLockedNow();
    var el = maintenanceOverlayEl();
    if (locked) {
      if (!el) {
        // 잠금으로 바뀌는 순간: 뒤에 열려 있던 모달 · 시트를 모두 닫는다
        while (modals.length > 0) closeModal(modals[modals.length - 1]);
        el = document.createElement('div');
        el.id = 'maintenanceOverlay';
        el.className = 'maintenance-overlay';
        el.addEventListener('click', onMaintenanceOverlayClick);
        document.body.appendChild(el);
        document.body.classList.add('maintenance-locked');
      }
      el.innerHTML = maintenanceOverlayHtml();
    } else if (el) {
      if (el.parentNode) el.parentNode.removeChild(el);
      document.body.classList.remove('maintenance-locked');
      ui.maintenance.recheckMessage = '';
    }
  }

  function onMaintenanceBannerClick(e) {
    var a = e.target.closest ? e.target.closest('[data-action]') : null;
    if (a && a.dataset.action === 'maintenance-goto-admin') gotoAdminMaintenanceCard();
  }

  /** 관리자 + 점검 중일 때만 앱 맨 위에 뜨는 얇은 배너 (`점검 모드 켜짐 · 일반 이용자 접속 차단 중`) */
  function ensureMaintenanceBanner() {
    var show = isMaintenanceOn() && authUserIsAdmin();
    var el = $('maintenanceAdminBanner');
    var app = $('app');
    if (show) {
      if (!el && app) {
        el = document.createElement('div');
        el.id = 'maintenanceAdminBanner';
        el.className = 'maintenance-admin-banner';
        el.setAttribute('role', 'status');
        el.innerHTML = '<span class="maintenance-banner-text">' + esc(L.MAINTENANCE_BANNER_TEXT) + '</span>' +
          '<button type="button" class="maintenance-banner-btn" data-action="maintenance-goto-admin">' + esc(L.MAINTENANCE_BANNER_ACTION_LABEL) + '</button>';
        el.addEventListener('click', onMaintenanceBannerClick);
        if (app.firstChild) app.insertBefore(el, app.firstChild);
        else app.appendChild(el);
        app.classList.add('has-maintenance-banner');
      }
    } else if (el) {
      if (el.parentNode) el.parentNode.removeChild(el);
      if (app && app.classList) app.classList.remove('has-maintenance-banner');
    }
  }

  /** 배너의 `관리자 탭에서 끄기` — 관리자 `문의` 탭을 열고 점검 카드로 스클롤 */
  function gotoAdminMaintenanceCard() {
    if (!authUserIsAdmin()) return;
    if (ui.inboxView !== 'inquiries') ui.inboxView = 'inquiries';
    if (ui.tab !== 'inquiries') switchTab('inquiries');
    else renderTab();
    var card = $('maintenanceCard');
    if (card && card.scrollIntoView) { try { card.scrollIntoView({ block: 'start' }); } catch (e) { /* 무시 */ } }
  }

  /** 관리자 `문의` 탭 상단의 `사이트 점검 모드` 카드 내용 */
  function maintenanceCardInner() {
    var s = siteStatus();
    var on = s.maintenance === true;
    var m = ui.maintenance;
    var msg = m.draftMessage;
    var eta = m.draftEta;
    var busy = m.busy;
    var updatedLine = '';
    if (s.updatedAt) {
      var t = Date.parse(s.updatedAt);
      if (!isNaN(t)) updatedLine = '마지막 변경 ' + L.formatDateTime(t) + (s.updatedBy ? ' · ' + s.updatedBy : '');
    }
    return '<div class="maintenance-card-head">' +
        '<div class="maintenance-card-title-wrap">' +
          '<span class="maintenance-card-icon" aria-hidden="true">' + icon('wrench', 18) + '</span>' +
          '<h2 class="maintenance-card-title">' + esc(L.MAINTENANCE_CARD_TITLE) + '</h2>' +
        '</div>' +
        '<span class="maintenance-status-badge ' + (on ? 'is-on' : 'is-off') + '" id="maintenanceStatusBadge">' + esc(L.siteStatusBadgeLabel(on)) + '</span>' +
      '</div>' +
      '<p class="caption maintenance-card-caption">점검 모드를 켜면 관리자(2차 비밀번호 통과)를 제외한 모든 이용자가 &quot;점검 중입니다&quot; 화면으로 잠겨요. 끄면 즉시 풀려요.</p>' +
      '<label class="field-label" for="maintenanceMessageInput">점검 안내 문구</label>' +
      '<textarea class="input textarea maintenance-message-input" id="maintenanceMessageInput" maxlength="' + L.MAINTENANCE_MESSAGE_MAX + '" rows="3" placeholder="버그 수정 및 기능 업데이트 중이에요." aria-label="점검 안내 문구"' + (busy ? ' disabled' : '') + '>' + esc(msg) + '</textarea>' +
      '<div class="maintenance-count-row"><span class="caption">비워 두면 기본 문구가 표시돼요.</span><span class="maintenance-char-count" id="maintenanceMessageCount">' + msg.length + ' / ' + L.MAINTENANCE_MESSAGE_MAX + '</span></div>' +
      '<label class="field-label" for="maintenanceEtaInput">예상 완료 시간 <span class="field-optional">(선택)</span></label>' +
      '<input class="input" id="maintenanceEtaInput" type="text" maxlength="' + L.MAINTENANCE_ETA_MAX + '" placeholder="오늘 밤 11시 30분" aria-label="예상 완료 시간" value="' + esc(eta) + '"' + (busy ? ' disabled' : '') + '>' +
      '<div class="maintenance-count-row"><span class="caption">점검 화면에 함께 표시돼요.</span><span class="maintenance-char-count" id="maintenanceEtaCount">' + eta.length + ' / ' + L.MAINTENANCE_ETA_MAX + '</span></div>' +
      (m.cardMessage
        ? '<div class="friend-message maintenance-card-message' + (m.cardError ? ' is-error' : '') + '" id="maintenanceCardMessage" role="' + (m.cardError ? 'alert' : 'status') + '">' + esc(m.cardMessage) + '</div>'
        : '<div id="maintenanceCardMessage"></div>') +
      '<button type="button" class="' + (on ? 'btn-primary' : 'btn-danger') + ' btn-block maintenance-toggle-btn" id="maintenanceToggleBtn" data-action="maintenance-toggle" data-next="' + (on ? 'off' : 'on') + '"' + (busy ? ' disabled' : '') + '>' + (busy ? '처리 중…' : esc(L.siteStatusToggleLabel(on))) + '</button>' +
      (updatedLine ? '<div class="caption maintenance-updated">' + esc(updatedLine) + '</div>' : '');
  }

  function refreshMaintenanceCard() {
    var card = $('maintenanceCard');
    if (!card) return;
    card.innerHTML = maintenanceCardInner();
  }

  /** 점검 잠금 오버레이 · 관리자 배너 · `문의` 탭 점검 카드를 현재 상태에 맞춘다. */
  function syncMaintenanceUi() {
    if (typeof document === 'undefined' || !document || !document.body) return;
    ensureMaintenanceOverlay();
    ensureMaintenanceBanner();
    refreshMaintenanceCard();
  }

  /** 서버에서 읽거나 저장한 점검 상태를 반영한다. */
  function applySiteStatus(status, opts) {
    var s = L.parseSiteStatus(status);
    ui.maintenance.status = s;
    ui.maintenance.checked = true;
    var keepDraft = !!(opts && opts.keepDraft);
    if (!keepDraft || !ui.maintenance.draftDirty) {
      ui.maintenance.draftMessage = s.message;
      ui.maintenance.draftEta = s.eta;
      ui.maintenance.draftDirty = false;
    }
    syncMaintenanceUi();
  }

  /**
   * siteConfig/status 를 다시 읽는다 — 앱 시작 · 포그라운드 복귀(visibilitychange) · `다시 확인` 버튼 · 관리자 로그인 직후.
   * 읽기가 실패하면 SekaiCloud.fetchSiteStatus 가 maintenance:false 로 폴백하므로 사이트가 막히지 않는다.
   */
  function refreshSiteStatus(opts) {
    var manual = !!(opts && opts.manual);
    var m = ui.maintenance;
    if (m.loading) return;
    if (!cloudAvailable() || typeof window.SekaiCloud.fetchSiteStatus !== 'function') {
      if (manual) {
        m.recheckMessage = '지금은 점검 상태를 확인할 수 없어요. 잠시 후 다시 확인해 주세요.';
        syncMaintenanceUi();
      }
      return;
    }
    m.loading = true;
    if (manual) m.recheckMessage = '';
    syncMaintenanceUi();
    window.SekaiCloud.fetchSiteStatus().then(function (status) {
      m.loading = false;
      applySiteStatus(status, { keepDraft: true });
      if (manual && isMaintenanceLockedNow()) {
        m.recheckMessage = '아직 점검 중이에요. 잠시 후 다시 확인해 주세요.';
        syncMaintenanceUi();
      }
    }, function () {
      m.loading = false;
      if (manual) {
        m.recheckMessage = '지금은 점검 상태를 확인할 수 없어요. 잠시 후 다시 확인해 주세요.';
        syncMaintenanceUi();
      }
    });
  }

  /**
   * 점검 화면 맨 아래 `관리자 로그인` — 아이디 + 비밀번호 로그인 모달.
   *   · 관리자(pjs_0616): 기존 `관리자 2차 비밀번호` 모달을 이어서 열고, 통과하면 즉시 잠금 해제
   *   · 일반 계정: 점검 화면 유지 + `현재 점검 중이에요. 관리자 계정만 이용할 수 있어요.`
   */
  function openMaintenanceAdminLogin() {
    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('form-card', 'maintenance-login-card');
    var busy = false;
    var done = false;
    var message = '';
    var messageError = false;
    var entry = { el: layer, type: 'modal' };

    function inner() {
      return '<div class="modal-head maintenance-login-head">' +
          '<h2 class="form-title">관리자 로그인</h2>' +
          '<div class="maintenance-login-sub">점검 중에는 관리자 계정만 이용할 수 있어요.</div>' +
        '</div>' +
        '<div class="modal-scroll form-body maintenance-login-body">' +
          '<label class="field-label" for="maintenanceLoginId">' + esc(L.LOGIN_INPUT_LABEL) + '</label>' +
          '<input class="input" id="maintenanceLoginId" type="text" maxlength="254" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="관리자 아이디 또는 이메일" aria-label="' + esc(L.LOGIN_INPUT_LABEL) + '"' + (busy ? ' disabled' : '') + '>' +
          '<label class="field-label" for="maintenanceLoginPassword">비밀번호</label>' +
          passwordFieldHtml('maintenanceLoginPassword', 'current-password', busy, '비밀번호') +
          '<div class="friend-message maintenance-login-message" id="maintenanceLoginMessage" role="alert"' + (message ? '' : ' hidden') + '>' + esc(message) + '</div>' +
        '</div>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn-outline" data-action="maintenance-login-cancel"' + (busy ? ' disabled' : '') + '>닫기</button>' +
          '<button type="button" class="btn-primary" data-action="maintenance-login-submit"' + (busy ? ' disabled' : '') + '>' + (busy ? '로그인 중…' : '로그인') + '</button>' +
        '</div>';
    }

    function refresh() {
      var idEl = card.querySelector('#maintenanceLoginId');
      var pwEl = card.querySelector('#maintenanceLoginPassword');
      var idDraft = idEl ? idEl.value : '';
      var pwDraft = pwEl ? pwEl.value : '';
      card.innerHTML = inner();
      var id2 = card.querySelector('#maintenanceLoginId'); if (id2) id2.value = idDraft;
      var pw2 = card.querySelector('#maintenanceLoginPassword'); if (pw2) pw2.value = pwDraft;
    }

    function submitLogin() {
      if (busy || done) return;
      if (!cloudAvailable() || typeof window.SekaiCloud.signIn !== 'function') {
        message = '지금은 로그인할 수 없어요. 잠시 후 다시 시도해 주세요.';
        messageError = true;
        refresh();
        return;
      }
      var idEl = card.querySelector('#maintenanceLoginId');
      var pwEl = card.querySelector('#maintenanceLoginPassword');
      var identifier = String(idEl ? idEl.value : '').trim();
      var password = pwEl ? pwEl.value : '';
      var idProblem = L.loginIdentifierError(identifier);
      if (idProblem) { message = idProblem; messageError = true; refresh(); return; }
      if (!L.isValidPassword(password)) { message = '비밀번호는 6자 이상으로 입력해 주세요.'; messageError = true; refresh(); return; }
      busy = true;
      message = '';
      messageError = false;
      refresh();
      window.SekaiCloud.signIn(identifier, password, true).then(function (res) {
        busy = false;
        if (res && res.pendingAdminPasskey) {
          // 관리자 계정: 기존 2차 비밀번호 모달로 이어 간다 (통과하면 onAuthChanged → syncMaintenanceUi 로 잠금 해제)
          done = true;
          closeModal(entry);
          adminPasskeySuccessHook = function () {
            ui.maintenance.recheckMessage = '';
            syncMaintenanceUi();
            showToast('관리자로 로그인했어요.');
          };
          openAdminPasskeyModal(res);
          return;
        }
        if (authUserIsAdmin()) {
          done = true;
          closeModal(entry);
          ui.maintenance.recheckMessage = '';
          syncMaintenanceUi();
          showToast('관리자로 로그인했어요.');
          return;
        }
        // 일반 계정: 점검 화면은 그대로 유지
        message = L.MAINTENANCE_ADMIN_ONLY_MESSAGE;
        messageError = true;
        refresh();
      }, function (err) {
        busy = false;
        message = cloudFriendly(err);
        messageError = true;
        refresh();
      });
    }

    card.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-action]') : null;
      if (!a) return;
      var action = a.dataset.action;
      if (action === 'toggle-password') { togglePasswordVisibility(a); return; }
      if (action === 'maintenance-login-cancel') { done = true; closeModal(entry); return; }
      if (action === 'maintenance-login-submit') { submitLogin(); return; }
    });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target && (e.target.id === 'maintenanceLoginId' || e.target.id === 'maintenanceLoginPassword')) {
        e.preventDefault();
        submitLogin();
      }
    });
    entry.onClose = function () { done = true; };

    refresh();
    addModal(entry);
    var first = card.querySelector('#maintenanceLoginId');
    if (first) { try { first.focus(); } catch (e) { /* 무시 */ } }
    return entry;
  }

  /** `점검 모드 켜기 / 끄기` — 입력값 검증 → confirm 확인 → SekaiCloud.setSiteStatus */
  function openMaintenanceToggleConfirm(nextOn) {
    var m = ui.maintenance;
    if (m.busy) return;
    var msgEl = $('maintenanceMessageInput');
    var etaEl = $('maintenanceEtaInput');
    var message = msgEl ? msgEl.value : m.draftMessage;
    var eta = etaEl ? etaEl.value : m.draftEta;
    m.draftMessage = message;
    m.draftEta = eta;
    m.draftDirty = true;
    var built = L.buildSiteStatusDoc({ maintenance: !!nextOn, message: message, eta: eta }, '', '');
    if (!built.ok) {
      m.cardMessage = built.error;
      m.cardError = true;
      refreshMaintenanceCard();
      return;
    }
    m.cardMessage = '';
    m.cardError = false;
    refreshMaintenanceCard();
    confirmDialog({
      title: nextOn ? L.MAINTENANCE_ON_LABEL : L.MAINTENANCE_OFF_LABEL,
      message: nextOn
        ? '점검 모드를 켜면 일반 이용자는 모두 "점검 중입니다" 화면으로 잠겨요. 계속할까요?'
        : '점검 모드를 끄면 모든 이용자가 다시 앱을 사용할 수 있어요. 계속할까요?',
      confirmLabel: nextOn ? '켜기' : '끄기',
      danger: !!nextOn,
      onConfirm: function () { applyMaintenanceToggle(!!nextOn, message, eta); }
    });
  }

  function applyMaintenanceToggle(nextOn, message, eta) {
    var m = ui.maintenance;
    if (m.busy) return;
    if (!cloudAvailable() || typeof window.SekaiCloud.setSiteStatus !== 'function') {
      m.cardMessage = '이 브라우저에서는 점검 모드를 바꿀 수 없어요.';
      m.cardError = true;
      refreshMaintenanceCard();
      return;
    }
    var user = currentAuthUser();
    var updatedBy = (user && (user.username || user.uid)) || 'admin';
    var built = L.buildSiteStatusDoc({ maintenance: nextOn, message: message, eta: eta }, updatedBy, new Date().toISOString());
    if (!built.ok) {
      m.cardMessage = built.error;
      m.cardError = true;
      refreshMaintenanceCard();
      return;
    }
    m.busy = true;
    m.cardMessage = '';
    m.cardError = false;
    refreshMaintenanceCard();
    window.SekaiCloud.setSiteStatus(built.doc).then(function (saved) {
      m.busy = false;
      m.cardError = false;
      m.cardMessage = nextOn ? '점검 모드를 켰어요. 일반 이용자는 점검 화면으로 잠겨요.' : '점검 모드를 껐어요.';
      applySiteStatus((saved && typeof saved.maintenance === 'boolean') ? saved : built.doc, { keepDraft: false });
      showToast(nextOn ? '점검 모드를 켰어요.' : '점검 모드를 껐어요.');
    }, function (err) {
      m.busy = false;
      m.cardError = true;
      m.cardMessage = cloudFriendly(err);
      refreshMaintenanceCard();
      showToast('점검 모드를 바꾸지 못했어요.');
    });
  }

  // ------------------------------------------------ v1.1.5 계정 정지 (accountBans/{uid} · 커뮤니티 이용만 제한)

  function currentBan() { return ui.ban.status || null; }

  /** 지금 이 계정이 커뮤니티 이용 정지 상태인지 (활성 정지 + 관리자 아님) */
  function isBannedNow() {
    if (authUserIsAdmin()) return false;
    return L.isBanActive(currentBan(), Date.now());
  }

  /** 정지 차단 안내 문구 — 기간(해제 예정 · 영구) · 사유 · (곡 기록·통계는 계속 이용할 수 있어요.) */
  function banNoticeNow() {
    var b = currentBan();
    if (!b) return L.BAN_BLOCKED_MESSAGE_PREFIX + ' ' + L.BAN_NOTICE_TAIL;
    return L.banNoticeMessage(b, Date.now());
  }

  /** 정지 중이면 토스트로 안내하고 true — 커뮤니티 쓰기 · 공개 활동 입구에서 호출 */
  function blockIfBanned() {
    if (!isBannedNow()) return false;
    showToast(banNoticeNow());
    return true;
  }

  function banBannerEl() { return $('banBanner'); }

  function banBannerHtml() {
    var b = currentBan() || {};
    var until = L.banUntilSentence(b);
    var remaining = L.banRemainingText(b, Date.now());
    var reason = String(b.reason == null ? '' : b.reason).trim();
    var meta = until + (remaining ? ' · ' + remaining : '') + (reason ? ' · 사유: ' + reason : '') + ' · ' + L.BAN_SONGS_ALLOWED_LABEL;
    return '<span class="ban-banner-icon" aria-hidden="true">' + icon('ban', 16) + '</span>' +
      '<span class="ban-banner-text">' +
        '<strong class="ban-banner-title">' + esc(L.BAN_BANNER_TITLE) + '</strong>' +
        '<span class="ban-banner-meta" id="banBannerMeta">' + esc(meta) + '</span>' +
      '</span>' +
      '<button type="button" class="ban-banner-btn" data-action="ban-recheck"' + (ui.ban.loading ? ' disabled' : '') + '>' + (ui.ban.loading ? '확인 중…' : esc(L.BAN_RECHECK_LABEL)) + '</button>' +
      (ui.ban.recheckMessage ? '<div class="ban-banner-msg" id="banRecheckMessage" role="status">' + esc(ui.ban.recheckMessage) + '</div>' : '');
  }

  function onBanBannerClick(e) {
    var a = e.target.closest ? e.target.closest('[data-action]') : null;
    if (a && a.dataset.action === 'ban-recheck') refreshAccountBan({ manual: true });
  }

  /** 정지 중인 유저에게만 앱 맨 위 얇은 안내 배너 — 커뮤니티 이용 정지 중 · 해제 예정 · 사유 · 곡 기록·통계는 이용 가능 · 다시 확인 */
  function ensureBanBanner() {
    var show = isBannedNow();
    var el = banBannerEl();
    var app = $('app');
    if (show) {
      if (!el && app) {
        el = document.createElement('div');
        el.id = 'banBanner';
        el.className = 'ban-banner';
        el.setAttribute('role', 'status');
        el.addEventListener('click', onBanBannerClick);
        if (app.firstChild) app.insertBefore(el, app.firstChild);
        else app.appendChild(el);
        app.classList.add('has-ban-banner');
      }
      if (el) el.innerHTML = banBannerHtml();
    } else if (el) {
      if (el.parentNode) el.parentNode.removeChild(el);
      if (app && app.classList) app.classList.remove('has-ban-banner');
      ui.ban.recheckMessage = '';
    }
  }

  function syncBanUi() {
    if (typeof document === 'undefined' || !document || !document.body) return;
    ensureBanBanner();
  }

  /** 서버에서 읽은 내 정지 문서를 반영한다 (없으면 null). */
  function applyAccountBan(ban) {
    ui.ban.status = ban || null;
    ui.ban.checked = true;
    syncBanUi();
  }

  /**
   * 내 accountBans/{uid} 를 다시 읽는다 — 앱 시작 · 로그인 직후 · 포그라운드 복귀(visibilitychange) · 배너의 `다시 확인`.
   * fetchAccountBan 은 실패해도 null(정지 아님)을 돌려줘 앱이 막히지 않는다.
   */
  function refreshAccountBan(opts) {
    var manual = !!(opts && opts.manual);
    var user = currentAuthUser();
    if (!user || !user.uid || authUserIsAdmin()) {
      ui.ban.loading = false;
      applyAccountBan(null);
      return;
    }
    if (ui.ban.loading) return;
    if (!cloudAvailable() || typeof window.SekaiCloud.fetchAccountBan !== 'function') {
      if (manual) {
        ui.ban.recheckMessage = '지금은 정지 상태를 확인할 수 없어요. 잠시 후 다시 확인해 주세요.';
        syncBanUi();
      }
      return;
    }
    ui.ban.loading = true;
    if (manual) ui.ban.recheckMessage = '';
    syncBanUi();
    var banUid = user.uid;
    window.SekaiCloud.fetchAccountBan(banUid).then(function (ban) {
      // v1.1.9: 계정 전환·로그아웃 뒤에 도착한 이전 계정 응답은 버린다
      var nowUser = currentAuthUser();
      if (!nowUser || nowUser.uid !== banUid) return;
      ui.ban.loading = false;
      applyAccountBan(ban);
      if (manual) {
        if (isBannedNow()) {
          ui.ban.recheckMessage = '아직 커뮤니티 이용이 정지 중이에요.';
          syncBanUi();
        } else {
          showToast('정지가 해제됐어요. 이제 커뮤니티를 이용할 수 있어요.');
        }
      }
    }, function () {
      var nowUser2 = currentAuthUser();
      if (!nowUser2 || nowUser2.uid !== banUid) return;
      ui.ban.loading = false;
      applyAccountBan(null);
      if (manual) {
        ui.ban.recheckMessage = '지금은 정지 상태를 확인할 수 없어요. 잠시 후 다시 확인해 주세요.';
        syncBanUi();
      }
    });
  }

  /** 관리자: 다른 유저의 정지 상태를 읽어 ui.ban.targets[uid] 에 캐시한다. */
  function loadTargetBan(uid, cb) {
    var id = String(uid == null ? '' : uid).trim();
    if (!id) { if (cb) cb(); return; }
    ui.ban.targets[id] = { loading: true, checked: false, ban: null };
    if (!cloudAvailable() || typeof window.SekaiCloud.fetchAccountBan !== 'function') {
      ui.ban.targets[id] = { loading: false, checked: true, ban: null };
      if (cb) cb();
      return;
    }
    window.SekaiCloud.fetchAccountBan(id).then(function (ban) {
      ui.ban.targets[id] = { loading: false, checked: true, ban: ban || null };
      if (cb) cb();
    }, function () {
      ui.ban.targets[id] = { loading: false, checked: true, ban: null };
      if (cb) cb();
    });
  }

  /** 관리자 공개 프로필 모달 안의 현재 정지 상태 배지 + `계정 정지` / `정지 해제` 버튼 */
  function targetBanHtml(uid) {
    var t = ui.ban.targets[uid];
    if (!t || t.loading) {
      return '<div class="ban-current-row"><span class="ban-current-badge is-loading" id="friendBanBadge">정지 상태 확인 중…</span></div>';
    }
    var ban = t.ban;
    var active = !!(ban && L.isBanActive(ban, Date.now()));
    if (active) {
      return '<div class="ban-current-row"><span class="ban-current-badge is-banned" id="friendBanBadge">' + esc(L.BAN_STATUS_BADGE) + '</span>' +
          '<span class="ban-current-detail">' + esc(L.banUntilSentence(ban)) + (ban.reason ? ' · 사유: ' + esc(ban.reason) : '') + '</span>' +
          '<button type="button" class="btn-primary btn-sm friend-ban-btn" data-action="friend-ban-open" data-uid="' + esc(uid) + '">' + esc(L.BAN_RELEASE_LABEL) + '</button>' +
        '</div>';
    }
    return '<div class="ban-current-row"><span class="ban-current-badge is-ok" id="friendBanBadge">' + esc(L.BAN_NOT_BANNED_LABEL) + '</span>' +
        '<button type="button" class="btn-danger btn-sm friend-ban-btn" data-action="friend-ban-open" data-uid="' + esc(uid) + '">' + esc(L.BAN_BUTTON_LABEL) + '</button>' +
      '</div>';
  }

  /** 관리자 `계정 정지` 모달 — 8종 기간 칩 + 사유(선택, <=300자) + 정지 적용 / 이미 정지 중이면 정지 해제 */
  function openAccountBanModal(targetUid, targetName, opts) {
    var uid = String(targetUid == null ? '' : targetUid).trim();
    if (!uid || !authUserIsAdmin()) return null;
    var name = String(targetName == null ? '' : targetName) || '이름 없는 유저';
    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('form-card', 'ban-modal-card');
    var entry = { el: layer, type: 'modal' };
    var state = { loading: true, busy: false, ban: null, durationKey: '', reason: '', message: '', messageError: false };
    var done = false;

    function activeBan() {
      return (state.ban && L.isBanActive(state.ban, Date.now())) ? state.ban : null;
    }

    function inner() {
      var cur = activeBan();
      var chips = L.BAN_DURATIONS.map(function (d) {
        var sel = state.durationKey === d.key;
        return '<button type="button" class="chip ban-duration-chip' + (sel ? ' selected' : '') + '" data-action="ban-pick-duration" data-key="' + esc(d.key) + '" aria-pressed="' + sel + '"' + (state.busy ? ' disabled' : '') + '>' + esc(d.label) + '</button>';
      }).join('');
      var statusHtml;
      if (state.loading) {
        statusHtml = '<div class="ban-current-row"><span class="ban-current-badge is-loading" id="banCurrentBadge">정지 상태 확인 중…</span></div>';
      } else if (cur) {
        var rem = L.banRemainingText(cur, Date.now());
        statusHtml = '<div class="ban-current-row"><span class="ban-current-badge is-banned" id="banCurrentBadge">' + esc(L.BAN_STATUS_BADGE) + '</span>' +
            '<span class="ban-current-detail">' + esc(L.banUntilSentence(cur)) + (rem ? ' · ' + esc(rem) : '') + (cur.reason ? ' · 사유: ' + esc(cur.reason) : '') + '</span></div>';
      } else {
        statusHtml = '<div class="ban-current-row"><span class="ban-current-badge is-ok" id="banCurrentBadge">' + esc(L.BAN_NOT_BANNED_LABEL) + '</span></div>';
      }
      return '<div class="modal-head ban-modal-head">' +
          '<h2 class="form-title">' + esc(L.BAN_BUTTON_LABEL) + '</h2>' +
          '<div class="ban-modal-sub">대상: ' + esc(name) + ' ' + userCodeChipHtml(uid, 'is-small ban-target-code', 'banTargetCode') + '</div>' +
        '</div>' +
        '<div class="modal-scroll form-body ban-modal-body">' +
          statusHtml +
          '<div class="section-label ban-field-title">정지 기간</div>' +
          '<div class="ban-duration-row" id="banDurationChips" role="group" aria-label="정지 기간">' + chips + '</div>' +
          '<label class="field-label" for="banReasonInput">정지 사유 <span class="field-optional">(선택 · 최대 ' + L.BAN_REASON_MAX + '자)</span></label>' +
          '<textarea class="textarea ban-reason-input" id="banReasonInput" rows="3" maxlength="' + L.BAN_REASON_MAX + '" placeholder="예: 광고 · 도배 · 욕설 등" aria-label="정지 사유"' + (state.busy ? ' disabled' : '') + '>' + esc(state.reason) + '</textarea>' +
          '<div class="ban-count-row"><span class="caption">정지된 계정은 커뮤니티 글쓰기 · 댓글 · 좋아요 · 공개 프로필 업로드만 막히고 곡 기록 · 통계는 그대로 이용해요.</span><span class="ban-char-count" id="banReasonCount">' + state.reason.length + ' / ' + L.BAN_REASON_MAX + '</span></div>' +
          '<div class="friend-message' + (state.messageError ? ' is-error' : '') + '" id="banModalMessage" role="' + (state.messageError ? 'alert' : 'status') + '"' + (state.message ? '' : ' hidden') + '>' + esc(state.message) + '</div>' +
        '</div>' +
        '<div class="modal-actions ban-modal-actions">' +
          (cur ? '<button type="button" class="btn-primary ban-release-btn" data-action="ban-release"' + (state.busy ? ' disabled' : '') + '>' + esc(L.BAN_RELEASE_LABEL) + '</button>' : '') +
          '<button type="button" class="btn-danger ban-apply-btn" data-action="ban-apply"' + (state.busy || state.loading ? ' disabled' : '') + '>' + (state.busy ? '처리 중…' : esc(L.BAN_APPLY_LABEL)) + '</button>' +
          '<button type="button" class="btn-outline" data-action="ban-close"' + (state.busy ? ' disabled' : '') + '>닫기</button>' +
        '</div>';
    }

    function refresh() { card.innerHTML = inner(); }

    function syncDraft() {
      var ta = card.querySelector('#banReasonInput');
      if (ta) state.reason = ta.value.slice(0, L.BAN_REASON_MAX);
    }

    function notifyChanged() {
      if (typeof opts === 'object' && opts && typeof opts.onChanged === 'function') {
        try { opts.onChanged(state.ban); } catch (e) { /* 무시 */ }
      }
    }

    function doApply(built) {
      state.busy = true;
      state.message = '';
      state.messageError = false;
      refresh();
      window.SekaiCloud.setAccountBan(built.doc).then(function (saved) {
        state.busy = false;
        state.ban = saved || built.doc;
        state.message = L.BAN_APPLIED_TOAST + ' (' + L.banDurationLabel(state.ban.durationKey) + ' · ' + (state.ban.permanent ? L.BAN_PERMANENT_LABEL : L.banUntilSentence(state.ban)) + ')';
        state.messageError = false;
        refresh();
        notifyChanged();
        showToast(L.BAN_APPLIED_TOAST);
      }, function (err) {
        state.busy = false;
        state.message = cloudFriendly(err);
        state.messageError = true;
        refresh();
        showToast('계정을 정지하지 못했어요.');
      });
    }

    function requestApply() {
      if (state.busy || state.loading) return;
      syncDraft();
      var user = currentAuthUser();
      var bannedBy = (user && (user.username || user.uid)) || 'admin';
      var built = L.buildAccountBanDoc({ uid: uid, durationKey: state.durationKey, reason: state.reason }, bannedBy, Date.now());
      if (!built.ok) {
        state.message = built.error;
        state.messageError = true;
        refresh();
        return;
      }
      var until = built.doc.permanent ? L.BAN_PERMANENT_LABEL : L.banUntilSentence(built.doc);
      var label = L.banDurationLabel(built.doc.durationKey);
      confirmDialog({
        title: L.BAN_BUTTON_LABEL,
        message: '「' + name + '」 님의 계정을 정지할까요?\n기간: ' + label + ' · ' + until + (built.doc.reason ? '\n사유: ' + built.doc.reason : '') + '\n정지된 계정은 커뮤니티 글쓰기 · 댓글 · 좋아요 · 공개 프로필 업로드를 할 수 없어요. (곡 기록 · 통계는 계속 이용할 수 있어요.)',
        confirmLabel: L.BAN_APPLY_LABEL,
        dismissLabel: '취소',
        danger: true,
        onConfirm: function () { doApply(built); }
      });
    }

    function doRelease() {
      state.busy = true;
      state.message = '';
      state.messageError = false;
      refresh();
      window.SekaiCloud.clearAccountBan(uid).then(function () {
        state.busy = false;
        state.ban = null;
        state.message = L.BAN_RELEASED_TOAST;
        state.messageError = false;
        refresh();
        notifyChanged();
        showToast(L.BAN_RELEASED_TOAST);
      }, function (err) {
        state.busy = false;
        state.message = cloudFriendly(err);
        state.messageError = true;
        refresh();
        showToast('정지 해제하지 못했어요.');
      });
    }

    function requestRelease() {
      if (state.busy) return;
      confirmDialog({
        title: L.BAN_RELEASE_CONFIRM_TITLE,
        message: '「' + name + '」 님의 계정 정지를 해제할까요?\n해제하면 바로 커뮤니티를 다시 이용할 수 있어요.',
        confirmLabel: L.BAN_RELEASE_LABEL,
        dismissLabel: '취소',
        danger: false,
        onConfirm: doRelease
      });
    }

    card.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-action]') : null;
      if (!a) return;
      var action = a.dataset.action;
      if (action === 'ban-pick-duration') {
        if (state.busy) return;
        syncDraft();
        state.durationKey = a.dataset.key || '';
        state.message = '';
        state.messageError = false;
        refresh();
        return;
      }
      if (action === 'ban-apply') { requestApply(); return; }
      if (action === 'ban-release') { requestRelease(); return; }
      if (action === 'ban-close') { done = true; closeModal(entry); return; }
    });
    card.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'banReasonInput') {
        state.reason = e.target.value.slice(0, L.BAN_REASON_MAX);
        var cnt = card.querySelector('#banReasonCount');
        if (cnt) cnt.textContent = state.reason.length + ' / ' + L.BAN_REASON_MAX;
      }
    });
    entry.onClose = function () { done = true; };

    refresh();
    addModal(entry);
    if (cloudAvailable() && typeof window.SekaiCloud.fetchAccountBan === 'function') {
      window.SekaiCloud.fetchAccountBan(uid).then(function (ban) {
        if (done) return;
        state.loading = false;
        state.ban = ban || null;
        if (state.ban && L.isBanActive(state.ban, Date.now())) {
          if (state.ban.durationKey) state.durationKey = state.ban.durationKey;
          if (!state.reason) state.reason = state.ban.reason || '';
        }
        refresh();
      }, function () {
        if (done) return;
        state.loading = false;
        refresh();
      });
    } else {
      state.loading = false;
      refresh();
    }
    return entry;
  }

  // ------------------------------------------------ 관리자 전용 문의 탭 (v1.5.1 · isAdmin 일 때만)

  /** 탭 막대에 관리자 전용 `문의` 탭(맨 오른쪽)을 붙이거나 뗀다. 일반 유저 · 비로그인은 기존 5탭 그대로. */
  function ensureAdminTabButton() {
    var tabbar = $('tabbar');
    if (!tabbar) return;
    var admin = authUserIsAdmin();
    var existing = tabbar.querySelector('[data-tab="inquiries"]');
    if (admin && !existing) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tab';
      btn.dataset.tab = 'inquiries';
      btn.setAttribute('aria-selected', ui.tab === 'inquiries' ? 'true' : 'false');
      btn.innerHTML = '<span class="tab-icon">' + icon('inbox', 21) + '</span><span class="tab-label">문의</span>';
      tabbar.appendChild(btn);
    } else if (!admin && existing) {
      existing.parentNode.removeChild(existing);
    }
    if (tabbar.classList) tabbar.classList.toggle('has-admin-tab', admin);
  }

  /** 로그인 · 로그아웃으로 관리자 여부가 바뀌었을 때: 탭을 숨기고, `문의` 탭에 있었으면 `곡 기록`으로 옮긴다. */
  function onAuthChanged() {
    ensureAdminTabButton();
    var admin = authUserIsAdmin();
    // v1.1.1: 커뮤니티 `공지` 탭 헤더의 `공지 쓰기` 버튼은 관리자 로그인 상태에 따라 바뀐다 (헤더 버튼만 갈아 끼운다)
    if (isCommunityNotice() && ui.renderedTab === 'community') {
      var hdrBtns = $('communityHeaderButtons');
      if (hdrBtns) hdrBtns.innerHTML = communityHeaderButtonsHtml('notice');
    }
    if (!admin && (ui.inquiries.list.length || ui.inquiries.loaded || ui.inquiries.error || ui.inquiries.filter !== 'all')) {
      // 관리자 권한이 사라지면 문의 목록 · 관리자 메모를 메모리에서도 비운다
      ui.inquiries = { loaded: false, loading: false, error: '', list: [], filter: 'all' };
    }
    if (!admin && (ui.reports.list.length || ui.reports.loaded || ui.reports.error || ui.reports.filter !== 'all')) {
      ui.reports = { loaded: false, loading: false, error: '', list: [], filter: 'all' };
      ui.inboxView = 'inquiries';
    }
    if (ui.tab === 'inquiries' && !admin) {
      ui.tab = 'songs';
      if ($('screen') && ui.renderedTab === 'inquiries') renderTab();
    } else {
      updateTabbar();
    }
    // v1.1 알림창: 로그인 · 로그아웃으로 알림 데이터가 바뀌면 다시 계산하고 배지를 맞춘다
    rebuildNotifications();
    refreshNotifyBell();
    if (isSignedInNow()) refreshNotifyData();
    // v1.1.4 점검 모드: 관리자 2차 비밀번호를 통과해 잠금이 풀리거나, 로그아웃으로 다시 잠길 때 오버레이 · 배너를 맞춘다
    syncMaintenanceUi();
    // v1.1.5 계정 정지: 로그인 · 로그아웃 · 계정 전환 시 내 accountBans/{uid} 를 다시 확인한다
    refreshAccountBan();
  }

  function inquiryChipsHtml() {
    var c = L.inquiryCounts(ui.inquiries.list);
    var f = ui.inquiries.filter || 'all';
    var defs = [
      { id: 'all', label: '전체', count: c.all },
      { id: 'open', label: '미처리', count: c.open },
      { id: 'done', label: '완료', count: c.done }
    ];
    return defs.map(function (d) {
      var on = f === d.id;
      return '<button type="button" class="chip' + (on ? ' selected' : '') + '" data-action="inquiries-filter" data-filter="' + d.id + '" aria-pressed="' + on + '">' + d.label + ' <span class="chip-count">' + d.count + '</span></button>';
    }).join('');
  }

  /** v1.1 문의 작성자 표시 이름 — 관리자 본인이 보낸 문의는 닉네임 대신 '관리자' (문의 탭은 관리자만 본다) */
  function inquiryAuthorName(it) {
    return L.adminDisplayName(it && it.authorName, inquiryAuthorIsAdminSelf(it));
  }

  /** 관리자 본인이 보낸 문의인지 — 관리자는 `관리자` 단독 표기(식별코드도 붙이지 않음) */
  function inquiryAuthorIsAdminSelf(it) {
    var u = currentAuthUser();
    return !!(it && u && u.isAdmin === true && it.authorUid && it.authorUid === u.uid);
  }

  /** v1.1.6 관리자 문의 카드 · 상세의 작성자 식별코드 (대상 uid 가 있고 관리자가 아닐 때만) */
  function inquiryUserCodeHtml(it, cls) {
    if (!it || !it.authorUid || inquiryAuthorIsAdminSelf(it)) return '';
    return userCodeChipHtml(it.authorUid, 'is-small' + (cls ? ' ' + cls : ''));
  }

  function inquiryCardHtml(it) {
    var done = it.status === L.INQUIRY_STATUS_DONE;
    var preview = String(it.body || '').replace(/\s+/g, ' ').trim();
    var iqCode = inquiryUserCodeHtml(it, 'inquiry-user-code');
    return '<button type="button" class="inquiry-card' + (done ? ' is-done' : '') + '" data-action="inquiry-card-open" data-inquiry-id="' + esc(it.id) + '" aria-label="' + esc(it.title) + ' 문의 상세 보기">' +
        '<span class="inquiry-card-top">' +
          '<span class="inquiry-card-title">' + esc(it.title) + '</span>' +
          '<span class="inquiry-badge ' + (done ? 'is-done' : 'is-open') + '">' + esc(L.inquiryStatusLabel(it.status)) + '</span>' +
        '</span>' +
        '<span class="inquiry-card-preview">' + esc(preview) + '</span>' +
        '<span class="inquiry-card-meta">' +
          '<span class="inquiry-meta-author">' + esc(inquiryAuthorName(it)) + '</span>' +
          (iqCode ? '<span class="inquiry-meta-sep">·</span>' + iqCode : '') +
          '<span class="inquiry-meta-sep">·</span>' +
          '<span class="inquiry-meta-platform">' + esc(L.inquiryPlatformLabel(it.platform)) + '</span>' +
          '<span class="inquiry-meta-sep">·</span>' +
          '<span class="inquiry-meta-date">' + esc(L.formatDate(it.createdAt)) + '</span>' +
        '</span>' +
      '</button>';
  }

  function inquiryListInner() {
    var st = ui.inquiries;
    if (st.loading && !st.list.length) {
      return '<div class="state-panel inquiry-state"><div class="spinner" aria-hidden="true"></div><span class="hint">문의를 불러오는 중이에요…</span></div>';
    }
    if (st.error && !st.list.length) {
      return '<div class="state-panel inquiry-state"><p class="hint inquiry-error-text">' + esc(st.error) + '</p>' +
        '<button type="button" class="btn-outline btn-sm" data-action="inquiries-refresh">' + icon('refresh', 15) + '다시 시도</button></div>';
    }
    var items = L.filterInquiries(st.list, st.filter);
    if (!items.length) {
      var msg = st.filter === 'open' ? '미처리 문의가 없어요.' : (st.filter === 'done' ? '완료된 문의가 없어요.' : '아직 접수된 문의가 없어요.');
      return '<div class="empty-hint inquiry-empty">' + esc(msg) + '</div>';
    }
    return items.map(inquiryCardHtml).join('');
  }

  // ------------------------------------------------ v1.1 관리자 `신고` 세그먼트

  function isInboxReportsView() {
    return ui.inboxView === 'reports';
  }

  function adminInboxSegmentHtml() {
    var view = isInboxReportsView() ? 'reports' : 'inquiries';
    var iqOpen = L.inquiryCounts(ui.inquiries.list).open;
    var rpOpen = L.reportCounts(ui.reports.list).open;
    var defs = [
      { id: 'inquiries', label: '문의', open: iqOpen },
      { id: 'reports', label: '신고', open: rpOpen }
    ];
    return defs.map(function (d) {
      var on = view === d.id;
      return '<button type="button" class="segment-btn admin-inbox-seg-btn' + (on ? ' selected' : '') + '" role="tab" aria-selected="' + on + '" data-action="admin-inbox-view" data-view="' + d.id + '">' +
          d.label + (d.open > 0 ? ' <span class="admin-seg-badge" aria-label="미처리 ' + d.open + '건">' + d.open + '</span>' : '') +
        '</button>';
    }).join('');
  }

  function reportChipsHtml() {
    var c = L.reportCounts(ui.reports.list);
    var f = ui.reports.filter || 'all';
    var defs = [
      { id: 'all', label: '전체', count: c.all },
      { id: 'open', label: '미처리', count: c.open },
      { id: 'done', label: '완료', count: c.done }
    ];
    return defs.map(function (d) {
      var on = f === d.id;
      return '<button type="button" class="chip' + (on ? ' selected' : '') + '" data-action="reports-filter" data-filter="' + d.id + '" aria-pressed="' + on + '">' + d.label + ' <span class="chip-count">' + d.count + '</span></button>';
    }).join('');
  }

  /** v1.1 신고 대상 작성자가 관리자인지 — 새 문서의 postAuthorIsAdmin, 옛 문서는 불러 둔 글 · 공개 프로필에서 찾아 판정 */
  function reportTargetAuthorIsAdmin(it) {
    if (!it) return false;
    if (it.postAuthorIsAdmin === true) return true;
    if (it.targetType === L.REPORT_TARGET_PROFILE) {
      var list = ui.friends.list || [];
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].uid === it.postAuthorUid) return L.isAdminProfile(list[i]);
      }
      return false;
    }
    return L.isAdminAuthor(findCommunityPost(it.postId));
  }

  /** v1.1 신고자가 관리자인지 — 새 문서의 reporterIsAdmin, 옛 문서는 지금 로그인한 관리자 · 불러 둔 프로필 · 글에서 판정 */
  function reportReporterIsAdmin(it) {
    if (!it) return false;
    if (it.reporterIsAdmin === true) return true;
    if (!it.reporterUid) return false;
    var u = currentAuthUser();
    if (u && u.uid === it.reporterUid) return u.isAdmin === true;
    var list = ui.friends.list || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].uid === it.reporterUid) return L.isAdminProfile(list[i]);
    }
    var posts = ui.community.posts || [];
    for (var j = 0; j < posts.length; j++) {
      if (posts[j] && posts[j].authorUid === it.reporterUid) return L.isAdminAuthor(posts[j]);
    }
    return false;
  }

  /** v1.1 신고자 표시 이름 — 관리자는 '관리자', 비회원은 '비회원' */
  function reportReporterNameHtml(it) {
    if (reportReporterIsAdmin(it)) return adminTitleBadgeHtml(true);
    return esc(it && it.reporterName ? it.reporterName : '비회원');
  }

  function reportCardHtml(it) {
    var done = it.status === L.REPORT_STATUS_DONE;
    var reasonChips = (it.reasons || []).map(function (r) { return '<span class="report-reason-chip">' + esc(r) + '</span>'; }).join('');
    // v1.1.5: 관리자 신고 카드 — 대상 작성자(authorUid)가 있고 관리자가 아닐 때 `계정 정지` 버튼
    var banUid = it.postAuthorUid ? String(it.postAuthorUid) : '';
    var banBtn = (authUserIsAdmin() && banUid && !reportTargetAuthorIsAdmin(it))
      ? '<button type="button" class="btn-danger btn-sm report-ban-btn" data-action="report-ban" data-uid="' + esc(banUid) + '" data-name="' + esc(L.adminDisplayName(it.postAuthorName || '이름 없는 유저', false)) + '">' + esc(L.BAN_BUTTON_LABEL) + '</button>'
      : '';
    return '<div class="report-card-wrap">' +
      '<button type="button" class="inquiry-card report-card is-' + esc(it.targetType) + (done ? ' is-done' : '') + '" data-action="report-card-open" data-report-id="' + esc(it.id) + '" data-target-type="' + esc(it.targetType) + '" aria-label="' + esc(it.postTitle) + ' 신고 상세 보기">' +
        '<span class="inquiry-card-top">' +
          '<span class="report-card-title-wrap">' +
            '<span class="report-target-badge is-' + esc(it.targetType) + '">' + esc(L.reportTargetLabel(it.targetType)) + '</span>' +
            '<span class="inquiry-card-title">' + esc(it.postTitle) + '</span>' +
          '</span>' +
          '<span class="inquiry-badge ' + (done ? 'is-done' : 'is-open') + '">' + esc(L.reportStatusLabel(it.status)) + '</span>' +
        '</span>' +
        (reasonChips ? '<span class="report-reason-chips">' + reasonChips + '</span>' : '') +
        (it.detail ? '<span class="inquiry-card-preview report-detail-preview">' + esc(it.detail) + '</span>' : '') +
        '<span class="report-target-line">' +
          '<span class="post-cat ' + categoryClass(it.postCategory) + '">' + esc(it.postCategory) + '</span>' +
          '<span class="report-target-author">' + adminDisplayNameHtml(it.postAuthorName, reportTargetAuthorIsAdmin(it)) + '</span>' +
          (!reportTargetAuthorIsAdmin(it) ? userCodeChipHtml(banUid, 'is-small report-user-code') : '') +
        '</span>' +
        (it.postExcerpt ? '<span class="inquiry-card-preview">' + esc(it.postExcerpt) + '</span>' : '') +
        '<span class="inquiry-card-meta">' +
          '<span class="inquiry-meta-author">' + reportReporterNameHtml(it) + '</span>' +
          '<span class="inquiry-meta-sep">·</span>' +
          '<span class="inquiry-meta-platform">' + esc(L.inquiryPlatformLabel(it.platform)) + '</span>' +
          '<span class="inquiry-meta-sep">·</span>' +
          '<span class="inquiry-meta-date">' + esc(L.formatDate(it.createdAt)) + '</span>' +
        '</span>' +
      '</button>' +
      banBtn +
    '</div>';
  }

  function reportListInner() {
    var st = ui.reports;
    if (st.loading && !st.list.length) {
      return '<div class="state-panel inquiry-state"><div class="spinner" aria-hidden="true"></div><span class="hint">신고를 불러오는 중이에요…</span></div>';
    }
    if (st.error && !st.list.length) {
      return '<div class="state-panel inquiry-state"><p class="hint inquiry-error-text">' + esc(st.error) + '</p>' +
        '<button type="button" class="btn-outline btn-sm" data-action="inquiries-refresh">' + icon('refresh', 15) + '다시 시도</button></div>';
    }
    var items = L.filterReports(st.list, st.filter);
    if (!items.length) {
      var msg = st.filter === 'open' ? '미처리 신고가 없어요.' : (st.filter === 'done' ? '완료된 신고가 없어요.' : '아직 접수된 신고가 없어요.');
      return '<div class="empty-hint inquiry-empty">' + esc(msg) + '</div>';
    }
    return items.map(reportCardHtml).join('');
  }

  function refreshInquiriesView() {
    var seg = $('adminInboxSegment');
    if (seg) seg.innerHTML = adminInboxSegmentHtml();
    var reportsView = isInboxReportsView();
    var chips = $('inquiryChips');
    if (chips) chips.innerHTML = reportsView ? reportChipsHtml() : inquiryChipsHtml();
    var list = $('inquiryList');
    if (list) list.innerHTML = reportsView ? reportListInner() : inquiryListInner();
    var st = reportsView ? ui.reports : ui.inquiries;
    var btn = $('inquiriesRefreshBtn');
    if (btn) btn.disabled = !!st.loading;
    var msg = $('inquiryMessage');
    if (msg) {
      msg.innerHTML = (st.error && st.list.length)
        ? '<div class="friend-message is-error" role="alert">' + esc(st.error) + '</div>'
        : '';
    }
  }

  function loadInquiries() {
    var st = ui.inquiries;
    if (st.loading) return;
    if (!cloudAvailable()) {
      st.error = '이 브라우저에서는 문의를 불러올 수 없어요.';
      refreshInquiriesView();
      return;
    }
    st.loading = true;
    st.error = '';
    refreshInquiriesView();
    window.SekaiCloud.fetchInquiries().then(function (list) {
      st.loading = false;
      st.loaded = true;
      st.list = list || [];
      st.error = '';
      if (ui.tab === 'inquiries') refreshInquiriesView();
      rebuildNotifications();
      refreshNotifyBell();
    }, function (err) {
      st.loading = false;
      st.error = cloudFriendly(err);
      if (ui.tab === 'inquiries') refreshInquiriesView();
    });
  }

  function loadReports() {
    var st = ui.reports;
    if (st.loading) return;
    if (!cloudAvailable()) {
      st.error = '이 브라우저에서는 신고를 불러올 수 없어요.';
      refreshInquiriesView();
      return;
    }
    st.loading = true;
    st.error = '';
    refreshInquiriesView();
    window.SekaiCloud.fetchReports().then(function (list) {
      st.loading = false;
      st.loaded = true;
      st.list = list || [];
      st.error = '';
      if (ui.tab === 'inquiries') refreshInquiriesView();
      rebuildNotifications();
      refreshNotifyBell();
    }, function (err) {
      st.loading = false;
      st.error = cloudFriendly(err);
      if (ui.tab === 'inquiries') refreshInquiriesView();
    });
  }

  function switchAdminInboxView(view) {
    var next = view === 'reports' ? 'reports' : 'inquiries';
    if (ui.inboxView === next) return;
    ui.inboxView = next;
    if (ui.tab === 'inquiries') renderInquiriesScreen();
  }

  /** 관리자 전용 `문의` 탭 화면 (v1.1 — 상단 `문의 | 신고` 세그먼트 · 필터 칩 · 최신순 카드 목록 PC 2열) */
  function renderInquiriesScreen() {
    var reportsView = isInboxReportsView();
    $('screen').innerHTML =
      '<div class="screen-col">' +
        '<header class="topbar inquiries-top">' +
          '<div class="title-row">' +
            '<div class="title-text"><h1 class="page-title">문의</h1><p class="page-sub">' + (reportsView ? '신고된 게시글 · 프로필을 확인하고 처리해요' : '사용자가 보낸 문의를 확인하고 처리해요') + '</p></div>' +
            '<button type="button" class="icon-btn inquiries-refresh-btn" id="inquiriesRefreshBtn" data-action="inquiries-refresh" aria-label="새로고침">' + icon('refresh', 19) + '</button>' +
          '</div>' +
          '<div class="segment-row compact admin-inbox-segment" id="adminInboxSegment" role="tablist" aria-label="관리자 받은함">' + adminInboxSegmentHtml() + '</div>' +
          '<div class="inquiries-toolbar"><div class="chip-row inquiries-chips" id="inquiryChips" role="group" aria-label="' + (reportsView ? '신고 상태 필터' : '문의 상태 필터') + '">' + (reportsView ? reportChipsHtml() : inquiryChipsHtml()) + '</div></div>' +
        '</header>' +
        '<div class="scroll-area" id="pageScroll"><div class="page-pad inquiries-pad">' +
          '<section class="section-card maintenance-admin-card" id="maintenanceCard" aria-label="사이트 점검 모드">' + maintenanceCardInner() + '</section>' +
          '<div id="inquiryMessage"></div>' +
          '<div id="inquiryList" class="inquiry-list">' + (reportsView ? reportListInner() : inquiryListInner()) + '</div>' +
        '</div></div>' +
      '</div>';
    refreshInquiriesView();
    ensureNotifyBell();
    loadInquiries();
    loadReports();
  }

  function findInquiry(id) {
    for (var i = 0; i < ui.inquiries.list.length; i++) if (ui.inquiries.list[i].id === id) return ui.inquiries.list[i];
    return null;
  }

  function syncInquiryInList(item) {
    for (var i = 0; i < ui.inquiries.list.length; i++) {
      if (ui.inquiries.list[i].id === item.id) { ui.inquiries.list[i] = Object.assign({}, item); return; }
    }
  }

  /** 문의 상세 모달 (v1.5.1 관리자) — 전체 내용 · 회신처 · 완료/미처리 전환 · 관리자 메모 · 삭제 */
  function openInquiryDetail(inquiryId) {
    var found = findInquiry(inquiryId);
    if (!found) return null;
    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('inquiry-detail-card');
    var entry = { el: layer, type: 'modal' };
    var state = { item: Object.assign({}, found), busy: false, message: '', messageError: false, noteDraft: found.adminNote || '' };

    function metaRow(label, valueHtml) {
      return '<div class="inquiry-meta-row"><span class="inquiry-meta-label">' + label + '</span><span class="inquiry-meta-value">' + valueHtml + '</span></div>';
    }
    function detailInner() {
      var it = state.item;
      var done = it.status === L.INQUIRY_STATUS_DONE;
      var updated = (it.updatedAt && it.updatedAt !== it.createdAt) ? L.formatDateTime(it.updatedAt) : '';
      return '<div class="modal-head inquiry-detail-head">' +
          '<div class="inquiry-detail-head-row">' +
            '<h2 class="form-title">문의 상세</h2>' +
            '<span class="inquiry-badge ' + (done ? 'is-done' : 'is-open') + '" id="inquiryDetailBadge">' + esc(L.inquiryStatusLabel(it.status)) + '</span>' +
            '<button type="button" class="icon-btn inquiry-detail-close" data-action="inquiry-detail-close" aria-label="닫기">' + icon('close', 18) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="modal-scroll inquiry-detail-scroll">' +
          '<h3 class="inquiry-detail-title">' + esc(it.title) + '</h3>' +
          '<div class="inquiry-detail-meta">' +
            metaRow('작성자', esc(inquiryAuthorName(it)) + (inquiryUserCodeHtml(it, 'inquiry-detail-user-code') ? ' ' + inquiryUserCodeHtml(it, 'inquiry-detail-user-code') : '')) +
            metaRow('회신처', esc(it.contact || '—')) +
            metaRow('플랫폼', esc(L.inquiryPlatformLabel(it.platform))) +
            metaRow('버전', esc(it.appVersion ? 'v' + it.appVersion : '—')) +
            metaRow('접수 시간', esc(L.formatDateTime(it.createdAt))) +
            (updated ? metaRow('처리 시간', esc(updated)) : '') +
          '</div>' +
          '<div class="inquiry-detail-body">' + esc(it.body) + '</div>' +
          '<div class="inquiry-note-box">' +
            '<label class="field-label inquiry-label" for="inquiryAdminNote">관리자 메모 <span class="field-optional">(선택)</span><span class="char-count" id="inquiryNoteCount">' + state.noteDraft.length + '/' + L.INQUIRY_NOTE_MAX + '</span></label>' +
            '<textarea class="textarea inquiry-note-input" id="inquiryAdminNote" rows="3" maxlength="' + L.INQUIRY_NOTE_MAX + '" placeholder="예: 다음 버전에서 고칠 예정" aria-label="관리자 메모">' + esc(state.noteDraft) + '</textarea>' +
            '<button type="button" class="btn-outline btn-sm inquiry-note-save" data-action="inquiry-note-save"' + (state.busy ? ' disabled' : '') + '>' + (state.busy ? '처리 중…' : '메모 저장') + '</button>' +
            '<div class="caption">메모는 관리자만 볼 수 있어요.</div>' +
          '</div>' +
          (state.message ? '<div class="friend-message' + (state.messageError ? ' is-error' : '') + '" role="' + (state.messageError ? 'alert' : 'status') + '">' + esc(state.message) + '</div>' : '') +
        '</div>' +
        '<div class="modal-actions inquiry-detail-actions">' +
          '<button type="button" class="btn-danger inquiry-delete-btn" data-action="inquiry-delete"' + (state.busy ? ' disabled' : '') + '>삭제</button>' +
          '<button type="button" class="btn-outline" data-action="inquiry-detail-close">닫기</button>' +
          '<button type="button" class="btn-primary inquiry-toggle-btn" data-action="inquiry-toggle-status"' + (state.busy ? ' disabled' : '') + '>' + (done ? '미처리로 되돌리기' : '완료 처리') + '</button>' +
        '</div>';
    }
    function refresh() { card.innerHTML = detailInner(); }
    function setMessage(text, isError) { state.message = text || ''; state.messageError = !!isError; }

    function toggleStatus() {
      if (state.busy) return;
      var next = state.item.status === L.INQUIRY_STATUS_DONE ? L.INQUIRY_STATUS_OPEN : L.INQUIRY_STATUS_DONE;
      state.busy = true;
      setMessage('', false);
      refresh();
      var iso = new Date().toISOString();
      window.SekaiCloud.updateInquiry(state.item.id, { status: next, updatedAt: iso }).then(function () {
        state.busy = false;
        state.item.status = next;
        state.item.updatedAt = Date.parse(iso) || Date.now();
        syncInquiryInList(state.item);
        if (ui.tab === 'inquiries') refreshInquiriesView();
        refresh();
        showToast(next === L.INQUIRY_STATUS_DONE ? '완료로 처리했어요.' : '미처리로 되돌렸어요.');
      }, function (err) {
        state.busy = false;
        setMessage(cloudFriendly(err), true);
        refresh();
      });
    }

    function saveNote() {
      if (state.busy) return;
      var ta = card.querySelector('#inquiryAdminNote');
      var note = ta ? ta.value : state.noteDraft;
      var problem = L.inquiryNoteError(note);
      if (problem) {
        setMessage(problem, true);
        refresh();
        return;
      }
      state.busy = true;
      setMessage('', false);
      refresh();
      var iso = new Date().toISOString();
      var trimmed = String(note == null ? '' : note).trim();
      window.SekaiCloud.updateInquiry(state.item.id, { adminNote: trimmed, updatedAt: iso }).then(function () {
        state.busy = false;
        state.item.adminNote = trimmed;
        state.noteDraft = trimmed;
        state.item.updatedAt = Date.parse(iso) || Date.now();
        syncInquiryInList(state.item);
        if (ui.tab === 'inquiries') refreshInquiriesView();
        refresh();
        showToast('관리자 메모를 저장했어요.');
      }, function (err) {
        state.busy = false;
        setMessage(cloudFriendly(err), true);
        refresh();
      });
    }

    function doDelete() {
      if (state.busy) return;
      state.busy = true;
      setMessage('', false);
      refresh();
      window.SekaiCloud.deleteInquiry(state.item.id).then(function () {
        state.busy = false;
        ui.inquiries.list = ui.inquiries.list.filter(function (x) { return !x || x.id !== state.item.id; });
        closeModal(entry);
        if (ui.tab === 'inquiries') refreshInquiriesView();
        showToast('문의를 삭제했어요.');
      }, function (err) {
        state.busy = false;
        setMessage(cloudFriendly(err), true);
        refresh();
      });
    }

    card.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-action]') : null;
      if (!a) return;
      var action = a.dataset.action;
      if (action === 'inquiry-detail-close') { closeModal(entry); return; }
      if (action === 'inquiry-toggle-status') { toggleStatus(); return; }
      if (action === 'inquiry-note-save') { saveNote(); return; }
      if (action === 'inquiry-delete') {
        confirmDialog({
          title: '문의를 삭제할까요?',
          message: '삭제한 문의는 되돌릴 수 없어요.',
          confirmLabel: '삭제',
          danger: true,
          onConfirm: doDelete
        });
        return;
      }
    });
    card.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'inquiryAdminNote') {
        state.noteDraft = e.target.value;
        var cnt = card.querySelector('#inquiryNoteCount');
        if (cnt) cnt.textContent = state.noteDraft.length + '/' + L.INQUIRY_NOTE_MAX;
      }
    });
    refresh();
    addModal(entry);
    return entry;
  }

  function findReport(id) {
    for (var i = 0; i < ui.reports.list.length; i++) if (ui.reports.list[i].id === id) return ui.reports.list[i];
    return null;
  }

  function syncReportInList(item) {
    for (var i = 0; i < ui.reports.list.length; i++) {
      if (ui.reports.list[i].id === item.id) { ui.reports.list[i] = Object.assign({}, item); return; }
    }
  }

  /** 신고 상세 모달 (v1.1 관리자) — 대상 정보 · 신고 사유 · 상세 · 관리자 메모 · 원본 보기 · 삭제 · 처리 완료 */
  function openReportDetail(reportId) {
    var found = findReport(reportId);
    if (!found) return null;
    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('inquiry-detail-card', 'report-detail-card');
    var entry = { el: layer, type: 'modal' };
    var state = { item: Object.assign({}, found), busy: false, message: '', messageError: false, noteDraft: found.adminNote || '' };

    function metaRow(label, valueHtml) {
      return '<div class="inquiry-meta-row"><span class="inquiry-meta-label">' + label + '</span><span class="inquiry-meta-value">' + valueHtml + '</span></div>';
    }
    function detailInner() {
      var it = state.item;
      var done = it.status === L.REPORT_STATUS_DONE;
      var isProfile = it.targetType === L.REPORT_TARGET_PROFILE;
      var updated = (it.updatedAt && it.updatedAt !== it.createdAt) ? L.formatDateTime(it.updatedAt) : '';
      var reasonChips = (it.reasons || []).map(function (r) { return '<span class="report-reason-chip">' + esc(r) + '</span>'; }).join('');
      var targetPost = isProfile ? null : findCommunityPost(it.postId);
      return '<div class="modal-head inquiry-detail-head">' +
          '<div class="inquiry-detail-head-row">' +
            '<h2 class="form-title">신고 상세</h2>' +
            '<span class="report-target-badge is-' + esc(it.targetType) + '" id="reportDetailTarget">' + esc(L.reportTargetLabel(it.targetType)) + '</span>' +
            '<span class="inquiry-badge ' + (done ? 'is-done' : 'is-open') + '" id="reportDetailBadge">' + esc(L.reportStatusLabel(it.status)) + '</span>' +
            '<button type="button" class="icon-btn inquiry-detail-close" data-action="report-detail-close" aria-label="닫기">' + icon('close', 18) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="modal-scroll inquiry-detail-scroll">' +
          '<div class="report-target-card">' +
            '<div class="report-target-label">' + (isProfile ? '신고 대상 · 프로필' : '신고 대상 · 게시물') + '</div>' +
            '<div class="report-target-title"><span class="post-cat ' + categoryClass(it.postCategory) + '">' + esc(it.postCategory) + '</span> ' + esc(it.postTitle) + '</div>' +
            '<div class="report-target-sub">' + (isProfile ? '공개 프로필' : '작성자') + ' · ' + adminDisplayNameHtml(it.postAuthorName, reportTargetAuthorIsAdmin(it)) +
              (!reportTargetAuthorIsAdmin(it) ? ' ' + userCodeChipHtml(it.postAuthorUid, 'is-small report-detail-user-code') : '') + '</div>' +
            (it.postExcerpt ? '<div class="report-target-excerpt">' + esc(it.postExcerpt) + '</div>' : '') +
            (targetPost && targetPost.imageData ? '<div class="report-target-image"><img class="post-image-thumb" src="' + esc(targetPost.imageData) + '" alt="신고 대상 게시글 사진"></div>' : '') +
          '</div>' +
          '<div class="report-reasons-title">신고 사유</div>' +
          '<div class="report-reason-chips">' + reasonChips + '</div>' +
          (it.detail ? '<div class="inquiry-detail-body report-detail-body">' + esc(it.detail) + '</div>' : '') +
          '<div class="inquiry-detail-meta">' +
            metaRow('신고자', reportReporterNameHtml(it)) +
            metaRow('플랫폼', esc(L.inquiryPlatformLabel(it.platform))) +
            metaRow('버전', esc(it.appVersion ? 'v' + it.appVersion : '—')) +
            metaRow('신고 시간', esc(L.formatDateTime(it.createdAt))) +
            (updated ? metaRow('처리 시간', esc(updated)) : '') +
          '</div>' +
          '<div class="inquiry-note-box">' +
            '<label class="field-label inquiry-label" for="reportAdminNote">관리자 메모 <span class="field-optional">(선택)</span><span class="char-count" id="reportNoteCount">' + state.noteDraft.length + '/' + L.INQUIRY_NOTE_MAX + '</span></label>' +
            '<textarea class="textarea inquiry-note-input" id="reportAdminNote" rows="3" maxlength="' + L.INQUIRY_NOTE_MAX + '" placeholder="예: 확인 후 글 삭제함" aria-label="관리자 메모">' + esc(state.noteDraft) + '</textarea>' +
            '<button type="button" class="btn-outline btn-sm inquiry-note-save" data-action="report-note-save"' + (state.busy ? ' disabled' : '') + '>' + (state.busy ? '처리 중…' : '메모 저장') + '</button>' +
            '<div class="caption">메모는 관리자만 볼 수 있어요.</div>' +
          '</div>' +
          (state.message ? '<div class="friend-message' + (state.messageError ? ' is-error' : '') + '" role="' + (state.messageError ? 'alert' : 'status') + '">' + esc(state.message) + '</div>' : '') +
        '</div>' +
        '<div class="modal-actions inquiry-detail-actions report-detail-actions">' +
          '<button type="button" class="btn-danger inquiry-delete-btn" data-action="report-delete"' + (state.busy ? ' disabled' : '') + '>신고 기록 삭제</button>' +
          (isProfile
            ? '<button type="button" class="btn-outline report-target-open" data-action="report-open-profile"' + (state.busy ? ' disabled' : '') + '>프로필 보기</button>' +
              '<button type="button" class="btn-outline report-target-delete" data-action="report-delete-profile"' + (state.busy ? ' disabled' : '') + '>프로필 삭제</button>'
            : '<button type="button" class="btn-outline report-target-open" data-action="report-open-post"' + (state.busy ? ' disabled' : '') + '>원본 글 보기</button>' +
              '<button type="button" class="btn-outline report-target-delete" data-action="report-delete-post"' + (state.busy ? ' disabled' : '') + '>글 삭제</button>') +
          '<button type="button" class="btn-outline" data-action="report-detail-close">닫기</button>' +
          '<button type="button" class="btn-primary inquiry-toggle-btn" data-action="report-toggle-status"' + (state.busy ? ' disabled' : '') + '>' + (done ? '미처리로 되돌리기' : '완료 처리') + '</button>' +
        '</div>';
    }
    function refresh() { card.innerHTML = detailInner(); }
    function setMessage(text, isError) { state.message = text || ''; state.messageError = !!isError; }

    function toggleStatus() {
      if (state.busy) return;
      var next = state.item.status === L.REPORT_STATUS_DONE ? L.REPORT_STATUS_OPEN : L.REPORT_STATUS_DONE;
      state.busy = true;
      setMessage('', false);
      refresh();
      var iso = new Date().toISOString();
      window.SekaiCloud.updateReport(state.item.id, { status: next, updatedAt: iso }).then(function () {
        state.busy = false;
        state.item.status = next;
        state.item.updatedAt = Date.parse(iso) || Date.now();
        syncReportInList(state.item);
        if (ui.tab === 'inquiries') refreshInquiriesView();
        rebuildNotifications();
        refreshNotifyBell();
        refresh();
        showToast(next === L.REPORT_STATUS_DONE ? '신고를 완료로 처리했어요.' : '신고를 미처리로 되돌렸어요.');
      }, function (err) {
        state.busy = false;
        setMessage(cloudFriendly(err), true);
        refresh();
      });
    }

    function saveNote() {
      if (state.busy) return;
      var ta = card.querySelector('#reportAdminNote');
      var note = ta ? ta.value : state.noteDraft;
      var problem = L.inquiryNoteError(note);
      if (problem) {
        setMessage(problem, true);
        refresh();
        return;
      }
      state.busy = true;
      setMessage('', false);
      refresh();
      var iso = new Date().toISOString();
      var trimmed = String(note == null ? '' : note).trim();
      window.SekaiCloud.updateReport(state.item.id, { adminNote: trimmed, updatedAt: iso }).then(function () {
        state.busy = false;
        state.item.adminNote = trimmed;
        state.noteDraft = trimmed;
        state.item.updatedAt = Date.parse(iso) || Date.now();
        syncReportInList(state.item);
        if (ui.tab === 'inquiries') refreshInquiriesView();
        refresh();
        showToast('관리자 메모를 저장했어요.');
      }, function (err) {
        state.busy = false;
        setMessage(cloudFriendly(err), true);
        refresh();
      });
    }

    function doDeleteReport() {
      if (state.busy) return;
      state.busy = true;
      setMessage('', false);
      refresh();
      window.SekaiCloud.deleteReport(state.item.id).then(function () {
        state.busy = false;
        ui.reports.list = ui.reports.list.filter(function (x) { return !x || x.id !== state.item.id; });
        closeModal(entry);
        if (ui.tab === 'inquiries') refreshInquiriesView();
        rebuildNotifications();
        refreshNotifyBell();
        showToast('신고 기록을 삭제했어요.');
      }, function (err) {
        state.busy = false;
        setMessage(cloudFriendly(err), true);
        refresh();
      });
    }

    function doDeleteTargetPost() {
      if (state.busy) return;
      var targetId = state.item.postId;
      if (!targetId) return;
      state.busy = true;
      setMessage('', false);
      refresh();
      window.SekaiCloud.deletePost(targetId).then(function () {
        state.busy = false;
        ui.community.posts = (ui.community.posts || []).filter(function (p) { return !p || p.id !== targetId; });
        if (ui.tab === 'community') refreshCommunityList();
        setMessage('신고 대상 글을 삭제했어요.', false);
        refresh();
        showToast('신고 대상 글을 삭제했어요.');
      }, function (err) {
        state.busy = false;
        setMessage(cloudFriendly(err), true);
        refresh();
      });
    }

    function doDeleteTargetProfile() {
      if (state.busy) return;
      var targetUid = state.item.postAuthorUid;
      if (!targetUid) return;
      state.busy = true;
      setMessage('', false);
      refresh();
      window.SekaiCloud.adminDeleteProfile(targetUid).then(function () {
        state.busy = false;
        ui.friends.list = (ui.friends.list || []).filter(function (p) { return !p || p.uid !== targetUid; });
        if (ui.tab === 'community' && ui.community.segment === 'profiles') refreshPublicList();
        setMessage('신고 대상 프로필을 삭제했어요.', false);
        refresh();
        showToast('신고 대상 프로필을 삭제했어요.');
      }, function (err) {
        state.busy = false;
        setMessage(cloudFriendly(err), true);
        refresh();
      });
    }

    card.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-action]') : null;
      if (!a) return;
      var action = a.dataset.action;
      if (action === 'report-detail-close') { closeModal(entry); return; }
      if (action === 'report-toggle-status') { toggleStatus(); return; }
      if (action === 'report-note-save') { saveNote(); return; }
      if (action === 'report-delete') {
        confirmDialog({
          title: '신고 기록을 삭제할까요?',
          message: '삭제한 신고 기록은 되돌릴 수 없어요.',
          confirmLabel: '삭제',
          danger: true,
          onConfirm: doDeleteReport
        });
        return;
      }
      if (action === 'report-open-post') {
        var openId = state.item.postId;
        closeModal(entry);
        openCommunityPostById(openId);
        return;
      }
      if (action === 'report-open-profile') {
        var openUid = state.item.postAuthorUid;
        closeModal(entry);
        openCommunityProfileByUid(openUid);
        return;
      }
      if (action === 'report-delete-post') {
        confirmDialog({
          title: '신고 대상 글을 삭제할까요?',
          message: '이 글과 댓글 · 좋아요가 사라져요. 되돌릴 수 없어요.',
          confirmLabel: '글 삭제',
          dismissLabel: '취소',
          danger: true,
          onConfirm: doDeleteTargetPost
        });
        return;
      }
      if (action === 'report-delete-profile') {
        confirmDialog({
          title: '신고 대상 프로필을 삭제할까요?',
          message: '「' + L.adminDisplayName(state.item.postAuthorName || '이름 없는 친구', reportTargetAuthorIsAdmin(state.item)) + '」 님의 공개 프로필과 기록이 서버에서 삭제돼요.\n그 사람의 기기에 있는 기록은 그대로 남아요. 되돌릴 수 없어요.',
          confirmLabel: '프로필 삭제',
          dismissLabel: '취소',
          danger: true,
          onConfirm: doDeleteTargetProfile
        });
        return;
      }
    });
    card.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'reportAdminNote') {
        state.noteDraft = e.target.value;
        var cnt = card.querySelector('#reportNoteCount');
        if (cnt) cnt.textContent = state.noteDraft.length + '/' + L.INQUIRY_NOTE_MAX;
      }
    });
    refresh();
    addModal(entry);
    return entry;
  }

  // ------------------------------------------------ v1.1 알림창 (기존 데이터로 생성 · 읽은 알림 ID 는 localStorage)

  var NOTIFY_READ_KEY = 'sekai_notify_read_v1';

  function loadNotifyReadIds() {
    try {
      var raw = window.localStorage.getItem(NOTIFY_READ_KEY);
      if (!raw) return [];
      return L.normalizeNotifyReadIds(JSON.parse(raw));
    } catch (e) { return []; }
  }

  function saveNotifyReadIds(ids) {
    var clean = L.normalizeNotifyReadIds(ids);
    ui.notify.readIds = clean;
    try { window.localStorage.setItem(NOTIFY_READ_KEY, JSON.stringify(clean)); } catch (e) { /* 무시 */ }
  }

  function isSignedInNow() {
    var u = currentAuthUser();
    if (u && u.uid) return true;
    var meta = cloudMeta();
    return !!(meta && meta.uid);
  }

  /** 지금 메모리에 있는 기존 데이터(게시글 · 문의 · 신고)로 알림 목록을 다시 계산한다. */
  function rebuildNotifications() {
    var user = currentAuthUser();
    var myUid = (user && user.uid) || cloudMeta().uid || '';
    var admin = authUserIsAdmin();
    var myInquiries;
    if (admin) {
      myInquiries = (ui.inquiries.list || []).filter(function (it) { return it && myUid && it.authorUid === myUid; });
    } else {
      myInquiries = ui.notify.myInquiries || [];
    }
    ui.notify.items = L.buildNotifications({
      posts: ui.community.posts || [],
      myUid: myUid,
      myInquiries: myInquiries,
      isAdmin: admin,
      adminInquiries: admin ? (ui.inquiries.list || []) : null,
      adminReports: admin ? (ui.reports.list || []) : null
    });
    return ui.notify.items;
  }

  function notifyUnreadCountNow() {
    return L.notifyUnreadCount(ui.notify.items, ui.notify.readIds);
  }

  /**
   * 알림 데이터를 Firestore 에서 다시 불러온다 (기존 읽기 권한만 사용 · 새 컬렉션 없음)
   * - 공지 · 내 글 반응: 공개 게시글 목록 / - 내 문의: where authorUid == 내 uid / - 관리자: 문의 · 신고 목록
   */
  function refreshNotifyData() {
    if (!cloudAvailable()) { rebuildNotifications(); refreshNotifyBell(); return Promise.resolve(); }
    var tasks = [];
    var user = currentAuthUser();
    var myUid = (user && user.uid) || '';
    tasks.push(window.SekaiCloud.fetchPosts().then(function (posts) {
      ui.community.posts = posts || [];
      ui.community.loaded = true;
      if (ui.tab === 'community' && normalizeCommunitySegment(ui.community.segment) !== 'profiles') refreshCommunityList();
    }, function () {}));
    if (myUid) {
      if (authUserIsAdmin()) {
        tasks.push(window.SekaiCloud.fetchInquiries().then(function (list) {
          ui.inquiries.list = list || [];
          ui.inquiries.loaded = true;
          if (ui.tab === 'inquiries' && !isInboxReportsView()) refreshInquiriesView();
        }, function () {}));
        tasks.push(window.SekaiCloud.fetchReports().then(function (list) {
          ui.reports.list = list || [];
          ui.reports.loaded = true;
          if (ui.tab === 'inquiries' && isInboxReportsView()) refreshInquiriesView();
        }, function () {}));
      } else {
        tasks.push(window.SekaiCloud.fetchMyInquiries(myUid).then(function (list) {
          // v1.1.9: 계정 전환·로그아웃 뒤에 도착한 이전 계정 응답은 버린다
          var nowUser = currentAuthUser();
          if (!nowUser || nowUser.uid !== myUid) return;
          ui.notify.myInquiries = list || [];
        }, function () {}));
      }
    }
    return Promise.all(tasks).then(function () {
      ui.notify.loaded = true;
      rebuildNotifications();
      refreshNotifyBell();
    }, function () {
      rebuildNotifications();
      refreshNotifyBell();
    });
  }

  function notifyBellHtml() {
    rebuildNotifications();
    var unread = notifyUnreadCountNow();
    var badge = unread > 0
      ? '<span class="notify-badge" aria-hidden="true">' + (unread > 99 ? '99+' : unread) + '</span>'
      : '';
    return '<button type="button" class="icon-btn notify-bell' + (unread > 0 ? ' has-unread' : '') + '" id="notifyBellBtn" data-action="notify-open" aria-label="알림' + (unread > 0 ? ' (' + unread + '개 읽지 않음)' : '') + '" title="알림">' + icon('bell', 20) + badge + '</button>';
  }

  function refreshNotifyBell() {
    // 창이 닫혔거나(테스트) 화면이 사라졌으면 아무 것도 하지 않는다
    if (typeof document === 'undefined' || !document || typeof document.querySelector !== 'function') return;
    var holder = document.querySelector('#screen .notify-bell-slot');
    if (!holder) return;
    holder.innerHTML = notifyBellHtml();
  }

  /** 상단 헤더 오른쪽 끝에 종 아이콘 버튼을 둔다 (모바일 · PC 공통 · 여러 번 불러도 하나만) */
  function ensureNotifyBell() {
    var topbar = document.querySelector('#screen .topbar');
    if (!topbar) return;
    var row = topbar.querySelector('.title-row');
    if (!row) {
      var tt = null;
      for (var i = 0; i < topbar.children.length; i++) {
        var ch = topbar.children[i];
        if (ch.classList && ch.classList.contains('title-text')) { tt = ch; break; }
      }
      if (!tt) return;
      row = document.createElement('div');
      row.className = 'title-row';
      tt.parentNode.insertBefore(row, tt);
      row.appendChild(tt);
    }
    var holder = row.querySelector('.notify-bell-slot');
    if (!holder) {
      holder = document.createElement('span');
      holder.className = 'notify-bell-slot';
      row.appendChild(holder);
    }
    holder.innerHTML = notifyBellHtml();
  }

  function markNotifyRead(id) {
    if (!id) return;
    if (ui.notify.readIds.indexOf(id) >= 0) return;
    saveNotifyReadIds(ui.notify.readIds.concat([id]));
  }

  /** 알림창 모달 — 공지 · 내 글 반응 · 내 문의 처리 · 관리자 대기. 모두 읽음 · 누르면 해당 화면으로 이동 */
  function openNotifyModal() {
    var layer = createModalLayer();
    var card = layer.querySelector('.modal-card');
    card.classList.add('notify-card');
    var entry = { el: layer, type: 'modal' };
    var state = { loading: false };

    function itemsHtml() {
      var items = rebuildNotifications();
      if (state.loading && !items.length) {
        return '<div class="state-panel notify-state"><div class="spinner" aria-hidden="true"></div><span class="hint">알림을 불러오는 중이에요…</span></div>';
      }
      if (!items.length) {
        return '<div class="empty-hint notify-empty">아직 알림이 없어요.<br>공지가 올라오거나 내 글에 반응이 생기면 여기에서 알려 드려요.</div>';
      }
      return items.map(function (n) {
        var read = ui.notify.readIds.indexOf(n.id) >= 0;
        var actionType = n.action && n.action.type ? n.action.type : '';
        var actionPostId = n.action && n.action.postId ? n.action.postId : '';
        var actionView = n.action && n.action.view ? n.action.view : '';
        return '<button type="button" class="notify-item' + (read ? ' is-read' : '') + '" data-action="notify-item" data-notify-id="' + esc(n.id) + '" data-notify-kind="' + esc(n.kind) + '" data-notify-action="' + esc(actionType) + '" data-notify-post-id="' + esc(actionPostId) + '" data-notify-view="' + esc(actionView) + '">' +
            '<span class="notify-icon" aria-hidden="true">' + esc(n.icon) + '</span>' +
            '<span class="notify-body">' +
              '<span class="notify-title">' + esc(n.title) + '</span>' +
              (n.body ? '<span class="notify-text">' + esc(n.body) + '</span>' : '') +
              '<span class="notify-time">' + esc(L.relativeTime(n.createdAt)) + '</span>' +
            '</span>' +
            (!read ? '<span class="notify-dot" aria-label="읽지 않음"></span>' : '') +
          '</button>';
      }).join('');
    }

    function inner() {
      var unread = notifyUnreadCountNow();
      return '<div class="modal-head notify-head">' +
          '<div class="notify-head-text"><h2 class="form-title">🔔 알림</h2><p class="notify-sub" id="notifyUnreadText">' + (unread > 0 ? '읽지 않은 알림 ' + unread + '개' : '모두 읽었어요') + '</p></div>' +
          '<button type="button" class="btn-outline btn-sm notify-read-all" data-action="notify-read-all"' + (unread > 0 ? '' : ' disabled') + '>모두 읽음</button>' +
          '<button type="button" class="icon-btn notify-close" data-action="notify-close" aria-label="닫기">' + icon('close', 18) + '</button>' +
        '</div>' +
        '<div class="modal-scroll notify-scroll" id="notifyList">' + itemsHtml() + '</div>';
    }

    function refresh() {
      var prev = card.querySelector('#notifyList');
      var keep = prev ? prev.scrollTop : 0;
      card.innerHTML = inner();
      var sc = card.querySelector('#notifyList');
      if (sc) sc.scrollTop = keep;
    }

    function handleItem(a) {
      markNotifyRead(a.dataset.notifyId || '');
      var type = a.dataset.notifyAction || '';
      var postId = a.dataset.notifyPostId || '';
      var view = a.dataset.notifyView || '';
      if (type === 'post' && postId) {
        closeModal(entry);
        openCommunityPostById(postId);
        return;
      }
      if (type === 'inquiries') {
        if (!authUserIsAdmin()) { refresh(); return; }
        closeModal(entry);
        ui.inboxView = view === 'reports' ? 'reports' : 'inquiries';
        if (ui.tab === 'inquiries') renderInquiriesScreen();
        else switchTab('inquiries');
        return;
      }
      refresh();
      refreshNotifyBell();
    }

    card.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-action]') : null;
      if (!a) return;
      var action = a.dataset.action;
      if (action === 'notify-close') { closeModal(entry); return; }
      if (action === 'notify-read-all') {
        var ids = rebuildNotifications().map(function (n) { return n.id; });
        saveNotifyReadIds(ui.notify.readIds.concat(ids));
        refresh();
        refreshNotifyBell();
        return;
      }
      if (action === 'notify-item') { handleItem(a); return; }
    });

    refresh();
    addModal(entry);
    if (cloudAvailable()) {
      state.loading = true;
      refresh();
      refreshNotifyData().then(function () {
        state.loading = false;
        if (card.parentNode) refresh();
      }, function () {
        state.loading = false;
        if (card.parentNode) refresh();
      });
    }
    return entry;
  }

  // ---------------------------------------------------------------- 탭 · 이벤트

  function updateTabbar() {
    var tabs = document.querySelectorAll('#tabbar [data-tab]');
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].dataset.tab === ui.tab;
      tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
  }

  function renderTab() {
    ensureAdminTabButton();
    if (ui.tab === 'inquiries' && !authUserIsAdmin()) {
      ui.inquiries = { loaded: false, loading: false, error: '', list: [], filter: 'all' };
      ui.reports = { loaded: false, loading: false, error: '', list: [], filter: 'all' };
      ui.inboxView = 'inquiries';
      ui.tab = 'songs';
    }
    disconnectObserver();
    ui.renderedTab = ui.tab;
    if (ui.tab === 'songs') renderSongsScreen();
    else if (ui.tab === 'stats') renderStatsScreen();
    else if (ui.tab === 'future') renderFutureScreen();
    else if (ui.tab === 'community') renderCommunityScreen();
    else if (ui.tab === 'settings') renderSettingsScreen();
    else if (ui.tab === 'inquiries') renderInquiriesScreen();
    else renderAccountScreen();
    ensureNotifyBell();
    updateTabbar();
    var el = document.querySelector('#screen .scroll-area');
    if (el) el.scrollTop = ui.scrollTops[ui.tab] || 0;
  }

  function switchTab(tab) {
    if (tab === 'inquiries' && !authUserIsAdmin()) return;
    if (tab !== 'songs' && tab !== 'stats' && tab !== 'future' && tab !== 'community' && tab !== 'settings' && tab !== 'account' && tab !== 'inquiries') return;
    if (tab === ui.tab) return;
    var prev = document.querySelector('#screen .scroll-area');
    if (prev) ui.scrollTops[ui.tab] = prev.scrollTop;
    ui.tab = tab;
    renderTab();
  }

  function onScreenClick(e) {
    var target = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!target) return;
    var action = target.dataset.action;
    switch (action) {
      // ---- 곡 기록
      case 'pick-server':
        ui.songs.server = L.normalizeSongServerFilter(target.dataset.server);
        applyFilterChange();
        break;
      case 'pick-unit': openUnitSheet(); break;
      case 'pick-difficulty': openDifficultySheet(); break;
      case 'pick-status': openStatusSheet(); break;
      case 'pick-sort': openSortSheet(); break;
      // ---- 통계 · 서열표 (v1.5.5) · 미래시 독립 탭 (v1.2.2)
      case 'stats-view': switchStatsView(target.dataset.view); break;
      case 'future-view': switchFutureView(target.dataset.view); break;
      case 'future-event-filter': setFutureFilter('event', target.dataset.filter); break;
      case 'future-focus-filter': setFutureFilter('focus', target.dataset.filter); break;
      case 'future-gacha-filter': setFutureFilter('gacha', target.dataset.filter); break;
      case 'future-pickup-view': setFutureFilter('pickupView', target.dataset.view); break;
      case 'future-card-open': openFutureCardLightbox(target); break;
      case 'tier-basis':
        // 서열표 레벨 기준 토글 — 곡 기록 탭 서버 필터와 같은 상태를 공유한다 (한섭 기준 = 'kr' · 일섭 기준 = 'jp')
        if (target.dataset.basis === 'kr' || target.dataset.basis === 'jp') {
          ui.songs.server = target.dataset.basis;
          refreshTierDynamic(true);
        }
        break;
      case 'future-open':
        if (target.dataset.songId) openSongDetail(target.dataset.songId);
        break;
      case 'future-retry':
        loadStaticAssets().then(function () { if (ui.tab === 'future') renderFutureScreen(); });
        break;
      case 'chart-link':
        // 자작패턴 외부 링크 — <a> 가 새 탭으로 열고, 카드 상세는 열지 않는다
        break;
      case 'tier-diff':
        if (target.dataset.diff && ui.stats.tierDiff !== target.dataset.diff) {
          ui.stats.tierDiff = target.dataset.diff;
          refreshTierDynamic(false);
        }
        break;
      case 'tier-filter':
        if (target.dataset.filter && ui.stats.tierFilter !== target.dataset.filter) {
          ui.stats.tierFilter = target.dataset.filter;
          refreshTierDynamic(true);
        }
        break;
      case 'tier-open':
        if (target.dataset.songId && target.dataset.diff) openRecordEditModal(target.dataset.songId, target.dataset.diff);
        break;
      case 'toggle-favonly': ui.songs.favoriteOnly = !ui.songs.favoriteOnly; applyFilterChange(); break;
      case 'pick-level': openLevelFilterModal(); break;
      case 'reset-filters': resetFilters(); break;
      case 'load-more': loadMore(); break;
      case 'retry-catalog': retryCatalog(); break;
      case 'toggle-fav': {
        var card = target.closest('[data-song-id]');
        if (card) toggleFavoriteSong(card.dataset.songId);
        break;
      }
      case 'open-detail': {
        var cardEl = target.closest('[data-song-id]');
        if (cardEl) openSongDetail(cardEl.dataset.songId);
        break;
      }
      // ---- 설정
      case 'settings-banner-close': setSettingsMessage(''); break;
      case 'inquiry-open': openInquiryModal(); break;
      case 'notify-open': openNotifyModal(); break;
      case 'admin-inbox-view': switchAdminInboxView(target.dataset.view); break;
      case 'inquiries-filter': ui.inquiries.filter = target.dataset.filter || 'all'; refreshInquiriesView(); break;
      case 'reports-filter': ui.reports.filter = target.dataset.filter || 'all'; refreshInquiriesView(); break;
      case 'inquiries-refresh': loadInquiries(); loadReports(); break;
      case 'maintenance-toggle': openMaintenanceToggleConfirm(target.dataset.next === 'on'); break;
      case 'inquiry-card-open': openInquiryDetail(target.dataset.inquiryId); break;
      case 'report-card-open': openReportDetail(target.dataset.reportId); break;
      case 'report-ban': {
        if (authUserIsAdmin()) openAccountBanModal(target.dataset.uid || '', target.dataset.name || '이름 없는 유저');
        break;
      }
      case 'post-report': {
        var reportPost = findCommunityPost(target.dataset.postId);
        if (reportPost) openReportModal({ targetType: L.REPORT_TARGET_POST, post: reportPost });
        break;
      }
      case 'save-profile': saveProfileFromForm(); break;
      case 'photo-remove': removeProfilePhoto(); break;
      case 'pick-fav-unit': {
        var sec = $('profileSection');
        if (sec) {
          sec.querySelectorAll('[data-action="pick-fav-unit"]').forEach(function (b) {
            var sel = b === target;
            b.classList.toggle('selected', sel);
            b.setAttribute('aria-pressed', sel ? 'true' : 'false');
          });
        }
        break;
      }
      case 'pick-theme': commit(L.setThemeUnit(data, target.dataset.unit)); applyTheme(); refreshThemeSection(); break;
      case 'pick-appearance': commit(L.setAppearance(data, target.dataset.mode)); applyTheme(); refreshThemeSection(); break;
      case 'export-json': exportBackupFile(); break;
      case 'copy-json': copyBackupJson(); break;
      case 'import-json': { var inp = $('importFile'); if (inp) inp.click(); break; }
      case 'resync-db': resyncCatalogAction(); break;
      // ---- 친구 · 계정 · 공유
      case 'auth-mode': switchAuthMode(target.dataset.mode); break;
      case 'auth-guest': showToast('비회원으로 계속 사용해요.\n기록은 이 기기에 저장되고 모든 기능을 쓸 수 있어요.'); break;
      case 'auth-submit': submitAuth(); break;
      case 'auth-signout': signOutAccount(); break;
      case 'toggle-password': togglePasswordVisibility(target); break;
      case 'auth-find-open': openFindAccountModal(); break;
      case 'share-sync': syncMyShare(); break;
      case 'share-pull': pullMyShare(); break;
      case 'share-toggle-public': toggleMyPublic(); break;
      case 'share-delete': deleteMyShare(); break;
      case 'share-copy-code': shareMyCode(); break;
      case 'share-copy-link': shareMyLink(); break;
      case 'copy-user-code':
        copyUserCode(target.dataset.code || (currentAuthUser() ? L.userCodeFromUid(currentAuthUser().uid) : ''));
        break;
      case 'legacy-phone-open': openLegacyPhoneDeleteModal(); break;
      case 'friend-search': searchFriendByCode(); break;
      case 'friend-retry-list': ensurePublicList(true); break;
      case 'friend-open': {
        var openUid = target.dataset.uid;
        var openProfile = null;
        for (var fi = 0; fi < ui.friends.list.length; fi++) {
          if (ui.friends.list[fi].uid === openUid) { openProfile = ui.friends.list[fi]; break; }
        }
        if (openProfile) openFriendProfile(openProfile);
        break;
      }
      // ---- 커뮤니티 게시판 (v1.3.0 · v1.3.2 커뮤니티 허브의 게시판 세그먼트)
      case 'community-segment': switchCommunitySegment(target.dataset.segment); break;
      case 'community-category': ui.community.category = target.dataset.category || null; refreshCommunityList(); break;
      case 'community-retry': ensureCommunityPosts(true); break;
      case 'community-refresh': ensureCommunityPosts(true); break;
      case 'post-compose': openPostCompose(target.dataset.category || ''); break;
      case 'author-open': openAuthorProfileFromEl(target); break;
      case 'post-open': {
        var postEl = target.closest('[data-post-id]');
        if (postEl) openPostDetail(findCommunityPost(postEl.dataset.postId));
        break;
      }
    }
  }

  function bindGlobalEvents() {
    $('tabbar').addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-tab]') : null;
      if (btn) switchTab(btn.dataset.tab);
    });
    $('screen').addEventListener('click', onScreenClick);

    // 프로필 사진 파일 선택 (프로필 → 프로필 사진) · v1.5.4 로그인 상태 유지 체크박스
    $('screen').addEventListener('change', function (e) {
      var t = e.target;
      if (t && t.classList && t.classList.contains('photo-file-input')) handlePhotoInput(t);
      if (t && t.id === 'authKeepLoggedIn') ui.friends.keepLoggedIn = !!t.checked;
    });

    // v1.1.4 관리자 `사이트 점검 모드` 카드 입력값을 메모리에 기억한다 (탭을 오가도 초안 유지 · 글자 수 표시)
    $('screen').addEventListener('input', function (e) {
      var t = e.target;
      if (!t) return;
      if (t.id === 'maintenanceMessageInput') {
        ui.maintenance.draftMessage = t.value;
        ui.maintenance.draftDirty = true;
        var mc = $('maintenanceMessageCount');
        if (mc) mc.textContent = t.value.length + ' / ' + L.MAINTENANCE_MESSAGE_MAX;
      } else if (t.id === 'maintenanceEtaInput') {
        ui.maintenance.draftEta = t.value;
        ui.maintenance.draftDirty = true;
        var ec = $('maintenanceEtaCount');
        if (ec) ec.textContent = t.value.length + ' / ' + L.MAINTENANCE_ETA_MAX;
      }
    });

    // 아바타 사진을 불러오지 못하면 유닛 색 + 별 엠블럼으로, 자켓을 못 불러오면 유닛 색 그라디언트로 아래 룦아 준다 (error 는 캡처 단계에서만 잡힌다)
    document.addEventListener('error', function (e) {
      var t = e.target;
      if (t && t.classList && t.classList.contains('avatar-img') && t.parentNode && t.parentNode.classList) {
        t.parentNode.classList.add('avatar-broken');
      }
      if (t && t.classList && t.classList.contains('jacket-img')) {
        t.classList.add('is-error');
        if (t.parentNode && t.parentNode.classList) t.parentNode.classList.add('is-fallback');
      }
      if (t && t.classList && t.classList.contains('future-banner-img')) {
        t.classList.add('is-error');
        if (t.parentNode && t.parentNode.classList) t.parentNode.classList.add('is-fallback');
      }
      // v1.2.4 이벤트 배경사진(screen/bg.webp) 실패 → 기존 배너(bannerUrl) → 그라디언트 폴백
      if (t && t.classList && t.classList.contains('future-bg-img')) {
        var bgFallback = t.getAttribute('data-fallback');
        if (bgFallback) {
          t.removeAttribute('data-fallback');
          t.setAttribute('src', bgFallback);
          if (t.parentNode && t.parentNode.classList) t.parentNode.classList.remove('is-fallback');
          return;
        }
        t.classList.add('is-error');
        if (t.parentNode && t.parentNode.classList) t.parentNode.classList.add('is-fallback');
      }
      // v1.2.4 카드 큰 일러스트(라이트박스) 실패 → 안내 문구 폴백
      if (t && t.classList && t.classList.contains('future-light-img')) {
        t.classList.add('is-error');
        if (t.parentNode && t.parentNode.classList) t.parentNode.classList.add('is-fallback');
      }
      if (t && t.classList && t.classList.contains('future-pickup-thumb')) {
        t.classList.add('is-error');
        if (t.parentNode && t.parentNode.classList) t.parentNode.classList.add('is-fallback');
      }
    }, true);

    // 모달 바깥(어두운 배경)을 누르면 그 모달을 닫는다
    $('modal-root').addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.hasAttribute && t.hasAttribute('data-modal-backdrop')) {
        var layer = t.parentNode;
        for (var i = modals.length - 1; i >= 0; i--) {
          if (modals[i].el === layer) { closeModal(modals[i]); break; }
        }
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modals.length > 0) {
        closeModal(modals[modals.length - 1]);
        return;
      }
      if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList && e.target.classList.contains('song-card')) {
        e.preventDefault();
        openSongDetail(e.target.dataset.songId);
      }
      if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList && e.target.classList.contains('post-card')) {
        e.preventDefault();
        openPostDetail(findCommunityPost(e.target.dataset.postId));
      }
    });

    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(prefers-color-scheme: dark)');
        var onChange = function () {
          if (data.settings.appearance === 'SYSTEM') applyTheme();
        };
        if (mq.addEventListener) mq.addEventListener('change', onChange);
        else if (mq.addListener) mq.addListener(onChange);
      } catch (e) { /* 무시 */ }
    }

  }

  // ---------------------------------------------------------------- 전곡 DB(한섭 + 일섭 추가 곡) 불러오기 · 시작

  /** 카탈로그를 메모리에 올리고 채보별 한섭/일섭 레벨표도 함께 넣는다 (v1.2.0). */
  function setCatalogInMemory(c) {
    catalog = c || [];
    L.setChartLevels(catalog);
    return catalog;
  }

  /** songs_kr.json(한섭 654곡) + songs_jp.json(일섭 추가 곡 jp_N)을 함께 읽는다. jp 파일이 없거나 실패해도 한섭 DB로 계속 동작한다. */
  function fetchCatalog() {
    var pKr = fetch(L.CATALOG_PATH).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).then(function (json) {
      var parsed = L.parseCatalog(json);
      if (parsed.length === 0 && Array.isArray(json) && json.length > 0) throw new Error('카탈로그 형식이 올바르지 않아요.');
      return parsed;
    });
    var pJp = fetch(L.JP_SONGS_PATH).then(function (res) {
      if (!res.ok) return [];
      return res.json();
    }).then(function (json) {
      return L.parseCatalog(json);
    }, function () { return []; });
    return Promise.all([pKr, pJp]).then(function (both) {
      return (both[0] || []).concat(both[1] || []);
    });
  }

  function retryCatalog() {
    booting = true;
    catalogError = false;
    renderSongList();
    updateCountRow();
    loadStaticAssets();
    fetchCatalog().then(function (c) {
      setCatalogInMemory(c);
      var res = L.syncCatalog(data, c);
      data = res.data;
      saveToStorage();
      booting = false;
      catalogError = false;
      applyTheme();
      renderTab();
    }, function () {
      booting = false;
      catalogError = true;
      renderSongList();
      updateCountRow();
    });
  }

  /** v1.4.0 정적 자산(상수 · 곡 메타 · 자켓) + v1.2.0 미래시(future_kr.json)를 불러온다. 실패해도 앱은 공식 레벨·그라디언트로 계속 동작한다. */
  function loadStaticAssets() {
    var pConst = fetchJsonAsset(L.CONSTANTS_PATH).then(function (json) { L.setRatingConstants(json); return true; }, function () { return false; });
    var pMeta = fetchJsonAsset(L.SONG_META_PATH).then(function (json) { L.setSongMeta(json); return true; }, function () { return false; });
    var pJack = fetchJsonAsset(L.JACKETS_PATH).then(function (json) { L.setJackets(json); return true; }, function () { return false; });
    var pFuture = fetchJsonAsset(L.FUTURE_PATH).then(function (json) { L.setFutureData(json); return true; }, function () { return false; });
    return Promise.all([pConst, pMeta, pJack, pFuture]).then(function (res) {
      refreshAfterAssetsLoaded(res);
      return res;
    });
  }

  /** 상수·메타·자켓·미래시를 불러온 뒤, 이미 그려 둔 화면을 최신 값으로 다시 그린다. */
  function refreshAfterAssetsLoaded(res) {
    // 창이 닫혔거나(테스트) 화면이 사라졌으면 아무 것도 하지 않는다
    if (typeof document === 'undefined' || !document || typeof document.getElementById !== 'function') return;
    if (!document.getElementById('screen')) return;
    if (booting) return; // 카탈로그 동기화가 끝나면 어차피 renderTab 이 다시 그린다
    if (ui.tab === 'songs') { recomputeFiltered(); renderSongList(); updateCountRow(); }
    else if (ui.tab === 'stats') renderStatsScreen();
    else if (ui.tab === 'future') renderFutureScreen();
    else if (ui.tab === 'settings') refreshMyShareCard();
    else if (ui.tab === 'community' && ui.community.segment === 'profiles') refreshPublicList();
    if (detailEntry && detailEntry.refresh) detailEntry.refresh();
  }

  function boot() {
    // v1.1.9: 계정별 로컬 저장소 슬롯 — owner-uid 확인 · 예전 단일 키(sekai_data)는 guest 슬롯으로 보존(마이그레이션)
    var migration = L.migrateLegacyOwner(window.localStorage);
    storageOwner = L.normalizeOwnerToken(migration.owner);
    storageReady = true;
    // 지금 로그인돼 있는(또는 곧 복원될) 계정의 슬롯을 연다.
    //   owner-uid 가 uid 슬롯을 가리키는데 로그인 세션이 없으면(로그아웃 상태) guest 슬롯으로 돌려놓는다.
    var desiredOwner = desiredOwnerAtBoot();
    if (desiredOwner !== storageOwner) {
      var slotData = L.readSlot(window.localStorage, desiredOwner);
      storageOwner = L.writeOwnerToken(window.localStorage, desiredOwner);
      data = slotData || buildEmptyAccountData();
      saveToStorage();
    } else {
      data = L.readSlot(window.localStorage, storageOwner) || L.defaultData();
    }
    applyTheme();

    // 친구 링크(?friend=CODE)로 열었으면 커뮤니티 → 공개 프로필 세그먼트를 보여 주고 그 프로필을 바로 연다.
    var pendingCode = readFriendCodeFromUrl();
    if (pendingCode) {
      ui.tab = 'community';
      ui.community.segment = 'profiles';
      ui.friends.searchCode = pendingCode;
    }

    var needsSync = data.catalogVersion < L.CATALOG_VERSION;
    booting = needsSync;
    catalogError = false;
    renderTab();
    if (pendingCode) {
      ui.friends.searchInfo = '친구 코드 ' + pendingCode + ' 의 프로필을 찾는 중이에요…';
      updateFriendSearchMessage();
      searchFriendByCode();
    }

    var assetsPromise = loadStaticAssets();
    if (needsSync) {
      assetsPromise.then(function () { return fetchCatalog(); }).then(function (c) {
        if (typeof document === 'undefined' || !document || typeof document.getElementById !== 'function') return;
        setCatalogInMemory(c);
        var res = L.syncCatalog(data, c);
        data = res.data;
        saveToStorage();
        booting = false;
        catalogError = false;
        applyTheme();
        renderTab();
      }, function () {
        if (typeof document === 'undefined' || !document || typeof document.getElementById !== 'function') return;
        booting = false;
        catalogError = true;
        renderSongList();
        updateCountRow();
      });
    } else {
      // 나중에 "다시 동기화"를 누르면 바로 쓸 수 있도록 조용히 미리 받아 둔다 (실패해도 무시)
      // v1.2.0: 채보별 한섭/일섭 레벨표도 함께 받아 두고, 받으면 현재 화면을 새 기준으로 다시 그린다
      assetsPromise.then(function () {
        if (typeof document === 'undefined' || !document || typeof document.getElementById !== 'function') return;
        fetchCatalog().then(function (c) {
          setCatalogInMemory(c);
          if (ui.tab === 'songs') { recomputeFiltered(); renderSongList(); updateCountRow(); }
          else if (ui.tab === 'stats') renderStatsScreen();
          else if (ui.tab === 'future') renderFutureScreen();
          if (detailEntry && detailEntry.refresh) detailEntry.refresh();
        }, function () {});
      });
    }
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    var host = window.location.hostname;
    var secure = window.location.protocol === 'https:' || host === 'localhost' || host === '127.0.0.1';
    if (!secure) return; // Service Worker 는 https(또는 localhost)에서만 동작한다
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(function (err) {
        if (window.console && console.warn) console.warn('Service Worker 등록 실패:', err);
      });
    });
  }

  function init() {
    registerServiceWorker();
    ui.notify.readIds = loadNotifyReadIds();
    // v1.5.1: 로그인 · 로그아웃 · 세션 변화가 생기면 관리자 `문의` 탭 노출을 즉시 맞춘다
    if (cloudAvailable() && typeof window.SekaiCloud.onAuthChange === 'function') {
      window.SekaiCloud.onAuthChange(onAuthChanged);
    }
    // v1.1.9: 계정 전환(로그인 · 가입 · 세션 복원 · 로그아웃 · 관리자 2차 비번 통과) → 로컬 데이터 슬롯 전환 · 서버 기록 자동 불러오기
    if (cloudAvailable() && typeof window.SekaiCloud.onAccountDataChange === 'function') {
      window.SekaiCloud.onAccountDataChange(handleCloudAccountChange);
    }
    bindGlobalEvents();
    boot();
    // v1.1.9: 페이지를 새로 열었을 때 로그인 세션 복원 + 서버 최신 기록 1회 백그라운드 확인 (다른 기기에서 바꾼 기록이 새로고침만으로 보이게)
    refreshAuthFromCloud();
    // v1.1.4 원격 점검 모드: 앱 시작 시 즉시 siteConfig/status 를 읽고, 포그라운드로 돌아올 때(visibilitychange)도 다시 확인한다
    if (typeof document.addEventListener === 'function') {
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) { refreshSiteStatus(); refreshAccountBan(); }
      });
    }
    refreshSiteStatus();
    // v1.1.6 계정 정지: 앱 시작 시 로그인 세션이 있으면 내 accountBans/{uid} 를 확인한다
    refreshAccountBan();
    // v1.1 알림창: 로그인/공유 중인 사용자면 기존 데이터로 알림을 미리 불러 둔다 (게스트는 열 때 불러옴)
    if (cloudAvailable() && (cloudMeta().uid || currentAuthUser())) {
      refreshNotifyData();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/*!
 * 세카이 레코드 — Firebase 실시간 공유 (프로필 · 채보 기록)
 *
 * - Firebase v10 compat SDK 를 필요할 때만 공식 gstatic CDN 에서 불러온다.
 *   (인터넷이 없거나 CDN 에 닿지 않아도 앱은 기록 저장 · 통계 · 설정이 그대로 동작한다.)
 * - 계정: 아이디 + 비밀번호 회원가입 / 로그인 (Firebase Email/Password Auth).
 *   · v1.4 이하 가입자는 `{아이디}@sekai-record.app` 합성 이메일을 쓴다 (구계정 호환, 그대로 로그인).
 *   · v1.5.0 부터 신규 가입자는 회원가입 때 적은 실제 복구용 이메일로 Firebase Auth 계정을 만든다.
 *     → 비밀번호 재설정 메일을 실제로 받을 수 있다.
 *   · accountIndex/{loginId}  { uid, loginId, email, createdAt }   아이디 → 이메일 조회용 (get 공개)
 *   · accountRecovery/{uid}   { uid, loginId, email, updatedAt }   이메일 로그인한 계정의 아이디 확인용 (본인 · 관리자)
 *   · 로그인 입력란: '@'가 있으면 이메일 그대로, 없으면 accountIndex 조회 → 없으면 구계정 합성 이메일로 로그인.
 * - v1.5.0 관리자: 이메일이 pjs_0616@sekai-record.app 인 계정 (실제 권한은 Firestore 규칙 isAdmin() 이 서버에서 막는다)
 *   · 다른 사람 글 · 댓글 · 공개 프로필 삭제 (UI 는 isAdmin 일 때만 버튼을 보여 준다)
 * - v1.5.1 앱 내 문의: inquiries/{inquiryId}
 *   { title(1~60), body(1~1000), status('open'|'done'), authorUid(비회원 'guest'), authorName, contact,
 *     platform('web'|'android'), appVersion, createdAt(ISO), adminNote?, updatedAt? }
 *   · 만들기: 누구나(비회원 포함 · status == 'open' 필수)  · 읽기: 관리자 또는 본인(authorUid == uid)
 *   · 수정 · 삭제: 관리자만
 * - Firestore 컬렉션: profiles/{uid}
 *   { uid, shareCode, nickname, rank, favoriteUnit, favoriteCharacter, bio, isPublic,
 *     stats { totalSongs, recordedCharts, clearCount, fcCount, apCount },
 *     recentPlays[10], records[<=400], schemaVersion, updatedAt(ISO) }
 * - 보안은 Firestore 보안 규칙(firestore.rules)으로 한다.
 *   · 읽기: isPublic == true 이거나 본인일 때만
 *   · 쓰기: 본인(로그인한 계정)만
 *
 * Firebase 웹 apiKey 는 서버 비밀값이 아니라 공개 클라이언트 식별자다.
 *
 * v1.3.0 커뮤니티 게시판 (Firestore · 복합 색인 불필요)
 *   - posts/{postId}                  게시글 (읽기 공개, 쓰기/삭제는 본인)
 *   - posts/{postId}/comments/{id}    댓글 (읽기 공개, 쓰기/삭제는 본인)
 *   - posts/{postId}/likes/{uid}      좋아요 (문서 id = uid, 본인만 만들기/삭제)
 *   - likeCount · commentCount 는 FieldValue.increment 로 원자적으로 올리고 내린다.
 *
 * v1.1.4 원격 점검 모드 (siteConfig/status)
 *   - siteConfig/status  { maintenance, message(<=300자), eta(<=80자), updatedAt(ISO), updatedBy }
 *   - 읽기: 누구나 (없거나 실패하면 maintenance:false 로 안전 폴백)  · 쓰기: 관리자(isAdmin())만
 *
 * v1.1.5 계정 정지 · 전화번호 중복 방지 / v1.1.6 레거시 전화번호 해시 삭제
 *   - accountBans/{uid}  { uid, permanent, bannedUntil(ISO), durationKey, reason(<=300자), bannedAt(ISO), bannedBy }
 *     · 읽기: 본인 또는 관리자  · 만들기·수정·삭제: 관리자(isAdmin())만
 *     · 정지된 계정은 커뮤니티 쓰기 · 공개 활동(글쓰기 · 수정 · 댓글 · 좋아요 · 댓글 고정 · 공개 프로필 업로드/표시)만 막힌다 (곡 기록·통계는 그대로)
 *   - phoneIndex/{phoneHash}  { uid, phoneHash, createdAt(ISO) }  (v1.1.5 레거시 — v1.1.6 회원가입에서는 쓰지 않는다)
 *     · phoneHash = SHA-256('sekai-record-phone-v1:' + 숫자만) 소문자 hex 64자 — 전화번호 원문은 절대 저장하지 않는다
 *     · v1.1.6: `기존 전화번호 기록 삭제`(DELETE phoneIndex/{phoneHash} · 본인 uid 또는 관리자만 규칙 허용) 전용
 *   - v1.1.6 고유 식별코드 SR-XXXX-XXXX 는 uid 에서 계산한다(logic.js userCodeFromUid) — DB 쓰기 없음
 *   - v1.1.7 로그인: `아이디 또는 이메일` — '@' 가 있으면 이메일로 바로 signInWithEmailAndPassword (accountIndex 조회 생략)
 *     · 비밀번호 찾기: `이메일 또는 식별코드` — 이메일이면 sendPasswordResetEmail 발송,
 *       식별코드(SR-XXXX-XXXX)이면 SDK · Firestore 조회 없이 `{ sent: false, code: true, message }` 만 돌려준다(자동 재설정 · 가입 이메일 비노출)
 *   - v1.1.8 식별코드 → 가입 이메일 인덱스 userCodeIndex/{codeHash}
 *     · codeHash = SHA-256('sekai-record-code-reset-v1:' + normalizeUserCode(code)) 소문자 hex 64자
 *     · 문서 { uid, email, updatedAt } — 가입 직후 · 로그인 · 로그인 세션 복원 때 본인 uid 로 best-effort 저장/갱신(실패해도 로그인 · 가입을 막지 않는다)
 *     · 비밀번호 찾기에서 식별코드 → doc(get) 조회 → email 이 있으면 화면에 이메일을 절대 노출하지 않고 sendPasswordResetEmail(email) 자동 발송
 *     · 문서가 없으면(404 · 아직 v1.1.8 로그인 전 기존 유저) 안내 + `관리자에게 재설정 요청 보내기`(문의하기) 폴백
 *   - v1.1.9 계정별 로컬 저장소 분리 · 자동 동기화
 *     · 로그인 · 가입 · 세션 복원 · 관리자 2차 비밀번호 통과 때 `notifyAccountDataChange(uid)` 로 app.js 에 알린다
 *       (관리자 2차 비밀번호 미통과 상태에서는 알리지 않는다 — 데이터를 건드리지 않음)
 *     · 로그아웃(signOut) · 로그인 세션 만료(no user) · 관리자 로그인 취소 → `notifyAccountDataChange('')` → 앱이 guest 슬롯으로 전환
 *     · publish 성공 · deleteMyShare 때 소유자별 마지막 동기화 시각(logic.writeOwnerSyncTime)을 기록해 서버 updatedAt 과 비교한다
 */
(function (global) {
  'use strict';

  var FIREBASE_CONFIG = {
    apiKey: 'AIzaSyAbOvFxh_F31uVJZtW7gJbSzCGw4m6VHvA',
    authDomain: 'sekai-record.firebaseapp.com',
    projectId: 'sekai-record',
    storageBucket: 'sekai-record.firebasestorage.app',
    messagingSenderId: '1087232208966',
    appId: '1:1087232208966:web:d7927fa2b9537d99f45a47'
  };

  var SDK_VERSION = '10.12.2';
  var SDK_BASE = 'https://www.gstatic.com/firebasejs/' + SDK_VERSION + '/';
  var SDK_SCRIPTS = [
    SDK_BASE + 'firebase-app-compat.js',
    SDK_BASE + 'firebase-auth-compat.js',
    SDK_BASE + 'firebase-firestore-compat.js'
  ];
  var SDK_TIMEOUT_MS = 12000;

  var META_KEY = 'sekai_share_meta_v1';
  // v1.5.4: '로그인 상태 유지' OFF(SESSION)로 로그인했을 때 이 탭에서만 쓰는 표시 (sessionStorage → 탭을 닫으면 사라짐)
  //   { uid, adminVerified: boolean } — 관리자 2차 비밀번호 평문은 절대 저장하지 않는다
  var TAB_SESSION_KEY = 'sekai_auth_tab_session_v1';
  var COLLECTION = 'profiles';
  var POSTS_COLLECTION = 'posts';
  var COMMENTS_SUB = 'comments';
  var LIKES_SUB = 'likes';
  var PUBLIC_LIST_FETCH = 50; // 공개 목록은 넉넉히 받아 클라이언트에서 최신순 정렬 (복합 색인 불필요)
  var PUBLIC_LIST_SHOW = 30;

  var EMAIL_DOMAIN = 'sekai-record.app';
  var ADMIN_EMAIL = 'pjs_0616@sekai-record.app';
  var ACCOUNT_INDEX_COLLECTION = 'accountIndex';
  var ACCOUNT_RECOVERY_COLLECTION = 'accountRecovery';
  var INQUIRIES_COLLECTION = 'inquiries';
  var INQUIRY_FETCH_LIMIT = 200;
  // v1.1 게시물·프로필 신고 (reports/{reportId}) — 만들기는 비회원 포함 누구나 · 읽기/수정/삭제는 관리자만
  var REPORTS_COLLECTION = 'reports';
  var REPORT_FETCH_LIMIT = 200;
  // v1.1.4 원격 점검 모드: siteConfig/status 단일 문서 { maintenance, message, eta, updatedAt, updatedBy }
  //   · 읽기: 누구나 (allow read: if true)  · 쓰기(create/update/delete): 관리자(isAdmin())만
  var SITE_CONFIG_COLLECTION = 'siteConfig';
  var SITE_STATUS_DOC = 'status';
  // v1.1.5 계정 정지: accountBans/{uid} — 읽기 본인/관리자 · 쓰기/삭제는 관리자만
  var ACCOUNT_BANS_COLLECTION = 'accountBans';
  // v1.1.5 레거시 phoneIndex/{phoneHash} — v1.1.6 부터 신규 회원가입에서는 쓰지 않고 기존 해시 삭제(DELETE)에만 쓴다
  var PHONE_INDEX_COLLECTION = 'phoneIndex';
  // v1.1.8 식별코드 → 이메일 인덱스 userCodeIndex/{codeHash} — get 공개 · 쓰기/삭제는 본인 uid(또는 관리자)
  var USER_CODE_INDEX_COLLECTION = 'userCodeIndex';
  var sdkPromise = null;
  var fb = null; // { app, auth, db, fv }
  var lastUserCodeIndexSyncKey = ''; // v1.1.8: 이 페이지 세션에서 마지막으로 userCodeIndex 를 저장한 uid|email
  var authChangeListeners = []; // v1.5.1: 로그인 · 로그아웃 · 세션 변화를 화면에 즉시 알린다 (관리자 문의 탭 노출용)
  var accountDataListeners = []; // v1.1.9: 계정 전환(로그인 · 로그아웃 · 세션 복원 · 관리자 통과)을 로컬 데이터 슬롯 전환(app.js)에 알린다
  // v1.5.3 관리자 2차 비밀번호(패스키) 게이트 — 세션 메모리 상태.
  // 2차 비밀번호 평문은 어디에도 저장하지 않고, 통과 여부(boolean)만 로컬 메타에 기록한다.
  var ADMIN_PASSKEY_MAX_ATTEMPTS = 5;
  var adminGate = { pending: false, verified: false, fails: 0 };

  /** 로그인 상태가 바뀔 때 부를 콜백을 등록한다. */
  function onAuthChange(cb) {
    if (typeof cb === 'function' && authChangeListeners.indexOf(cb) < 0) authChangeListeners.push(cb);
  }

  function notifyAuthChange() {
    for (var i = 0; i < authChangeListeners.length; i++) {
      try { authChangeListeners[i](); } catch (e) { /* 무시 */ }
    }
  }

  /** v1.1.9 계정이 바뀔 때(로그인 · 로그아웃 · 세션 복원 · 관리자 2차 비번 통과) 부를 콜백을 등록한다.
   *  콜백 인자: { uid } — 로그아웃 · 세션 만료 · 관리자 로그인 취소면 uid '' */
  function onAccountDataChange(cb) {
    if (typeof cb === 'function' && accountDataListeners.indexOf(cb) < 0) accountDataListeners.push(cb);
  }

  function notifyAccountDataChange(uid) {
    var info = { uid: String(uid == null ? '' : uid) };
    for (var i = 0; i < accountDataListeners.length; i++) {
      try { accountDataListeners[i](info); } catch (e) { /* 무시 */ }
    }
  }

  /** v1.1.9 계정 슬롯별 마지막 서버 동기화 시각(ms) 기록 — 로컬 데이터와 서버 updatedAt 비교용 (logic 저장소 헬퍼). */
  function rememberOwnerSyncTime(uid, ms) {
    try {
      var L = liteLogic();
      if (L && typeof L.writeOwnerSyncTime === 'function' && global.localStorage) {
        L.writeOwnerSyncTime(global.localStorage, L.ownerTokenFromUid(uid), ms);
      }
    } catch (e) { /* 무시 */ }
  }

  // ---------------------------------------------------------------- 오류

  function makeError(code, message) {
    var err = new Error(message || code);
    err.code = code;
    return err;
  }

  function normalizeError(err) {
    if (err && err.code) return err;
    if (err && typeof err === 'object') {
      var e = makeError('unknown', err.message || String(err));
      if (err.code) e.code = err.code;
      return e;
    }
    return makeError('unknown', String(err));
  }

  var MESSAGES = {
    'auth/email-already-in-use': '이미 사용 중인 아이디예요.',
    'username-taken': '이미 사용 중인 아이디예요.',
    'invalid-email': '이메일 형식이 올바르지 않아요. 예: name@example.com',
    'empty-reset': '이메일 또는 식별코드를 입력해 주세요.',
    'auth/missing-email': '이메일을 입력해 주세요.',
    'auth/invalid-credential': '아이디 또는 비밀번호가 맞지 않아요.',
    'auth/user-not-found': '아이디 또는 비밀번호가 맞지 않아요.',
    'auth/wrong-password': '아이디 또는 비밀번호가 맞지 않아요.',
    'auth/invalid-email': '아이디 또는 비밀번호가 맞지 않아요.',
    'auth/missing-password': '비밀번호를 입력해 주세요.',
    'auth/weak-password': '비밀번호는 6자 이상으로 입력해 주세요.',
    'auth/operation-not-allowed': "Firebase 콘솔에서 '이메일/비밀번호' 로그인이 아직 꺼져 있어요.\nFirebase Console → Authentication → Sign-in method 에서 '이메일/비밀번호'를 사용 설정하면 바로 로그인할 수 있어요.",
    'auth/admin-restricted-operation': "Firebase 콘솔에서 '이메일/비밀번호' 로그인이 아직 꺼져 있어요.\nFirebase Console → Authentication → Sign-in method 에서 '이메일/비밀번호'를 사용 설정하면 바로 로그인할 수 있어요.",
    'auth/not-signed-in': '먼저 로그인해 주세요.',
    'invalid-username': '아이디는 3~20자의 영문 소문자, 숫자, 밑줄(_), 점(.), 하이픈(-)만 쓸 수 있어요.',
    'weak-password': '비밀번호는 6자 이상으로 입력해 주세요.',
    'auth/network-request-failed': '인터넷에 연결되지 않았어요. 연결을 확인한 뒤 다시 시도해 주세요.\n지금도 기록 저장 · 통계는 이 기기에서 그대로 동작해요.',
    'auth/invalid-api-key': 'Firebase 설정(apiKey)이 올바르지 않아요.',
    'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'Firebase 설정(apiKey)이 올바르지 않아요.',
    'auth/too-many-requests': '요청이 너무 많아요. 잠시 뒤에 다시 시도해 주세요.',
    'auth/unknown': 'Firebase 인증 서버에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.',
    'permission-denied': 'Firestore 보안 규칙에 막혔어요.\nFirebase Console → Firestore Database → 규칙 탭에 firestore.rules 내용을 붙여넣고 게시해 주세요.',
    'firestore/permission-denied': 'Firestore 보안 규칙에 막혔어요.\nFirebase Console → Firestore Database → 규칙 탭에 firestore.rules 내용을 붙여넣고 게시해 주세요.',
    'unavailable': '지금은 서버에 연결할 수 없어요. 잠시 뒤 다시 시도해 주세요.',
    'firestore/unavailable': '지금은 서버에 연결할 수 없어요. 잠시 뒤 다시 시도해 주세요.',
    'failed-precondition': 'Firestore 설정(색인 등)이 아직 준비되지 않았어요. 잠시 뒤 다시 시도해 주세요.',
    'firestore/failed-precondition': 'Firestore 설정(색인 등)이 아직 준비되지 않았어요. 잠시 뒤 다시 시도해 주세요.',
    'resource-exhausted': '올릴 데이터가 너무 커요. 공유할 기록 수를 줄인 뒤 다시 시도해 주세요.',
    'firestore/resource-exhausted': '올릴 데이터가 너무 커요. 공유할 기록 수를 줄인 뒤 다시 시도해 주세요.',
    'invalid-argument': '데이터 형식에 문제가 있어요. 잠시 뒤 다시 시도해 주세요.',
    'firestore/invalid-argument': '데이터 형식에 문제가 있어요. 잠시 뒤 다시 시도해 주세요.',
    'sdk-load-failed': 'Firebase 를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.\n오프라인에서도 기록 저장 · 통계는 이 기기에서 그대로 동작해요.',
    'sdk-timeout': 'Firebase 를 불러오는 데 시간이 오래 걸려요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.\n오프라인에서도 기록 저장 · 통계는 이 기기에서 그대로 동작해요.',
    'invalid-code': '친구 코드는 6자리 영문 대문자 · 숫자예요. (0 · O · 1 · I 는 쓰지 않아요)',
    // v1.1.5 계정 정지 · v1.1.6 레거시 전화번호 해시 삭제
    'account-banned': '커뮤니티 이용이 정지된 계정이에요. (곡 기록·통계는 계속 이용할 수 있어요.)',
    'invalid-phone': '올바른 휴대폰 번호를 입력해 주세요. (예: 010-1234-5678)',
    'legacy-phone-login-required': '로그인한 뒤 다시 시도해 주세요.',
    'legacy-phone-delete-failed': '전화번호 기록을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.'
  };

  function friendlyError(err) {
    if (!err) return '알 수 없는 문제가 생겼어요. 잠시 뒤 다시 시도해 주세요.';
    var code = err.code || '';
    // v1.1.5: 정지 안내는 기간 · 사유가 들어간 동적 문구(err.message)를 그대로 보여 준다
    if (code === 'account-banned' && err.message) return String(err.message);
    if (code === 'invalid-phone' && err.message) return String(err.message);
    if (MESSAGES[code]) return MESSAGES[code];
    if (String(code).indexOf('auth/') === 0) {
      return '로그인하지 못했어요. (' + code + ')\n잠시 뒤 다시 시도해 주세요.';
    }
    return '공유 요청을 처리하지 못했어요. (' + (code || 'network') + ')\n잠시 뒤 다시 시도해 주세요.';
  }

  // ---------------------------------------------------------------- 로컬 공유 설정 (localStorage)

  function defaultMeta() {
    return { shareCode: '', shared: false, isPublic: false, lastSyncedAt: 0, uid: '', username: '', email: '', adminPasskeyVerified: false, keepLoggedIn: true };
  }

  // v1.5.4 이 탭 전용 로그인 표시 (sessionStorage). 탭을 닫으면 자동으로 사라진다.
  function readTabSession() {
    try {
      if (!global.sessionStorage) return null;
      var raw = global.sessionStorage.getItem(TAB_SESSION_KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
      return { uid: typeof o.uid === 'string' ? o.uid : '', adminVerified: o.adminVerified === true };
    } catch (e) {
      return null;
    }
  }

  function writeTabSession(uid, adminVerified) {
    try {
      if (!global.sessionStorage) return;
      if (!uid) { global.sessionStorage.removeItem(TAB_SESSION_KEY); return; }
      global.sessionStorage.setItem(TAB_SESSION_KEY, JSON.stringify({ uid: String(uid), adminVerified: adminVerified === true }));
    } catch (e) { /* 저장 공간을 못 쓰면 이번 탭에서만 유지 */ }
  }

  function clearTabSession() { writeTabSession('', false); }

  /** v1.5.4 관리자 2차 비밀번호 통과 표시를 keepLoggedIn 에 맞는 저장소에서 읽는다.
   *  ON(localStorage 메타) → adminPasskeyVerified / OFF(sessionStorage) → 이 탭의 adminVerified */
  function adminVerifiedFromStorage(m, uid) {
    if (!m || !uid || m.uid !== uid) return false;
    if (m.keepLoggedIn !== false) return m.adminPasskeyVerified === true;
    var tab = readTabSession();
    return !!(tab && tab.uid === uid && tab.adminVerified === true);
  }

  /** v1.5.4 로그인 전 실행: 체크 ON → Firebase Persistence.LOCAL(새로고침·탭 닫아도 유지), OFF → SESSION(탭 닫으면 자동 로그아웃) */
  function setAuthPersistence(f, keepLoggedIn) {
    if (!f || !f.auth || typeof f.auth.setPersistence !== 'function') return Promise.resolve(false);
    var g = global.firebase;
    var P = g && g.auth && g.auth.Auth && g.auth.Auth.Persistence;
    var target = P ? (keepLoggedIn ? P.LOCAL : P.SESSION) : (keepLoggedIn ? 'local' : 'session');
    try {
      return Promise.resolve(f.auth.setPersistence(target)).then(function () { return true; }, function () { return false; });
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  function readMetaRaw() {
    try {
      var raw = global.localStorage.getItem(META_KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
      return o;
    } catch (e) {
      return null;
    }
  }

  function writeMeta(meta) {
    try {
      global.localStorage.setItem(META_KEY, JSON.stringify(meta));
    } catch (e) { /* 저장 공간을 못 쓰면 이번 세션에만 유지 */ }
    return meta;
  }

  function getMeta() {
    var o = readMetaRaw() || {};
    var m = defaultMeta();
    m.shareCode = typeof o.shareCode === 'string' ? o.shareCode : '';
    m.shared = !!o.shared;
    m.isPublic = !!o.isPublic;
    m.lastSyncedAt = typeof o.lastSyncedAt === 'number' && isFinite(o.lastSyncedAt) ? o.lastSyncedAt : 0;
    m.uid = typeof o.uid === 'string' ? o.uid : '';
    m.username = typeof o.username === 'string' ? o.username : '';
    m.email = typeof o.email === 'string' ? o.email : '';
    m.adminPasskeyVerified = o.adminPasskeyVerified === true;
    m.keepLoggedIn = o.keepLoggedIn !== false;
    return m;
  }

  function patchMeta(patch) {
    var m = getMeta();
    var p = patch || {};
    if (typeof p.shareCode === 'string') m.shareCode = p.shareCode;
    if (typeof p.shared === 'boolean') m.shared = p.shared;
    if (typeof p.isPublic === 'boolean') m.isPublic = p.isPublic;
    if (typeof p.lastSyncedAt === 'number') m.lastSyncedAt = p.lastSyncedAt;
    if (typeof p.uid === 'string') m.uid = p.uid;
    if (typeof p.username === 'string') m.username = p.username;
    if (typeof p.email === 'string') m.email = p.email;
    if (typeof p.adminPasskeyVerified === 'boolean') m.adminPasskeyVerified = p.adminPasskeyVerified;
    if (typeof p.keepLoggedIn === 'boolean') m.keepLoggedIn = p.keepLoggedIn;
    return writeMeta(m);
  }

  // ---------------------------------------------------------------- Firebase SDK (지연 로드 · 오프라인 안전)

  function loadScriptOnce(url) {
    return new Promise(function (resolve, reject) {
      var doc = global.document;
      if (!doc) { reject(makeError('sdk-load-failed', 'document 없음')); return; }
      var s = doc.createElement('script');
      s.src = url;
      s.async = true;
      var done = false;
      var timer = setTimeout(function () {
        if (done) return;
        done = true;
        cleanup();
        reject(makeError('sdk-timeout', 'Firebase SDK 응답 시간 초과'));
      }, SDK_TIMEOUT_MS);
      function cleanup() {
        clearTimeout(timer);
        s.onload = null;
        s.onerror = null;
      }
      s.onload = function () {
        if (done) return;
        done = true;
        cleanup();
        resolve();
      };
      s.onerror = function () {
        if (done) return;
        done = true;
        cleanup();
        reject(makeError('sdk-load-failed', 'Firebase SDK 를 불러오지 못했어요.'));
      };
      (doc.head || doc.documentElement || doc.body).appendChild(s);
    });
  }

  function loadSdk() {
    if (fb) return Promise.resolve(fb);
    if (sdkPromise) return sdkPromise;
    sdkPromise = (function () {
      var chain = Promise.resolve();
      SDK_SCRIPTS.forEach(function (url) {
        chain = chain.then(function () {
          if (global.firebase && sdkScriptLoaded(url)) return null;
          return loadScriptOnce(url);
        });
      });
      return chain.then(function () {
        var g = global.firebase;
        if (!g || typeof g.initializeApp !== 'function' || typeof g.auth !== 'function' || typeof g.firestore !== 'function') {
          throw makeError('sdk-load-failed', 'Firebase SDK 를 초기화하지 못했어요.');
        }
        var app;
        try {
          app = (g.apps && g.apps.length) ? g.app() : g.initializeApp(FIREBASE_CONFIG);
        } catch (e) {
          app = g.app();
        }
        var auth = g.auth(app);
        try { auth.languageCode = 'ko'; } catch (e) { /* 무시 */ }
        var db = g.firestore(app);
        fb = { app: app, auth: auth, db: db, fv: g.firestore.FieldValue || null };
        try {
          if (typeof auth.onAuthStateChanged === 'function') {
            auth.onAuthStateChanged(function () { notifyAuthChange(); });
          }
        } catch (e) { /* 무시 */ }
        return fb;
      });
    })().catch(function (err) {
      sdkPromise = null;
      var n = normalizeError(err);
      if (n.code !== 'sdk-timeout') n.code = n.code || 'sdk-load-failed';
      throw n;
    });
    return sdkPromise;
  }

  /** 같은 SDK 스크립트를 두 번 넣지 않기 위한 표시 */
  function sdkScriptLoaded(url) {
    var g = global.firebase;
    if (!g) return false;
    if (url.indexOf('firebase-app-compat') >= 0) return typeof g.initializeApp === 'function';
    if (url.indexOf('firebase-auth-compat') >= 0) return typeof g.auth === 'function';
    if (url.indexOf('firebase-firestore-compat') >= 0) return typeof g.firestore === 'function';
    return false;
  }

  // ---------------------------------------------------------------- 계정 (아이디 + 비밀번호 · Firebase Email/Password)

  function liteLogic() { return global.SekaiLogic || null; }

  function normalizeUsernameInput(value) {
    var L = liteLogic();
    if (L && typeof L.normalizeUsername === 'function') return L.normalizeUsername(value);
    return String(value == null ? '' : value).trim().toLowerCase();
  }

  function isValidUsernameInput(value) {
    var L = liteLogic();
    if (L && typeof L.isValidUsername === 'function') return L.isValidUsername(value);
    return /^[a-z0-9_.-]{3,20}$/.test(String(value == null ? '' : value));
  }

  function isValidPasswordInput(value) {
    var L = liteLogic();
    if (L && typeof L.isValidPassword === 'function') return L.isValidPassword(value);
    return typeof value === 'string' && value.length >= 6 && value.length <= 72;
  }

  function usernameToEmail(username) {
    var L = liteLogic();
    if (L && typeof L.usernameToEmail === 'function') return L.usernameToEmail(username);
    return normalizeUsernameInput(username) + '@' + EMAIL_DOMAIN;
  }

  function usernameFromEmail(email) {
    var s = String(email == null ? '' : email);
    var at = s.lastIndexOf('@');
    if (at < 0) return '';
    return normalizeUsernameInput(s.slice(0, at));
  }

  function liteLogicFn(name) {
    var L = liteLogic();
    return (L && typeof L[name] === 'function') ? L[name] : null;
  }

  function normalizeEmailInput(value) {
    var fn = liteLogicFn('normalizeEmail');
    if (fn) return fn(value);
    return String(value == null ? '' : value).trim().toLowerCase();
  }

  function isLegacyEmailInput(email) {
    var fn = liteLogicFn('isLegacyEmail');
    if (fn) return fn(email);
    var e = normalizeEmailInput(email);
    return e.length > EMAIL_DOMAIN.length + 1 && e.slice(-(EMAIL_DOMAIN.length + 1)) === '@' + EMAIL_DOMAIN;
  }

  function isAdminEmailInput(email) {
    var fn = liteLogicFn('isAdminEmail');
    if (fn) return fn(email);
    return normalizeEmailInput(email) === ADMIN_EMAIL;
  }

  function isValidEmailInput(email) {
    var fn = liteLogicFn('isValidEmail');
    if (fn) return fn(email);
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmailInput(email)) && !isLegacyEmailInput(email);
  }

  function parseLoginInput(value) {
    var fn = liteLogicFn('parseLoginIdentifier');
    if (fn) return fn(value);
    var raw = String(value == null ? '' : value).trim();
    if (raw.indexOf('@') >= 0) return { kind: 'email', value: raw.toLowerCase() };
    return { kind: 'username', value: normalizeUsernameInput(raw) };
  }

  /** 합성 이메일({아이디}@sekai-record.app) 계정이면 아이디 부분을 돌려준다. 실제 이메일이면 ''. */
  function syntheticUsernameFromEmail(email) {
    return isLegacyEmailInput(email) ? usernameFromEmail(email) : '';
  }

  function legacyResetMessage() {
    var L = liteLogic();
    return (L && L.PASSWORD_RESET_LEGACY_MESSAGE) || '기존 아이디 전용 계정은 자동 재설정 메일을 보낼 수 없어요. 설정 → 문의하기로 문의해 주세요.';
  }

  /**
   * v1.5.3 관리자 2차 비밀번호(패스키)를 통과한 세션인지.
   *   · 이번 세션에서 방금 통과했으면 adminGate.verified === true
   *   · 페이지를 새로 열었으면 같은 관리자 uid 의 로컬 메타 adminPasskeyVerified === true 만 인정
   */
  function adminSessionVerified(u) {
    if (!u) return false;
    if (adminGate.verified) return true;
    var m = getMeta();
    // v1.5.4: keepLoggedIn ON → localStorage 메타, OFF → 이 탭의 sessionStorage 에서 검증 통과 여부를 읽는다
    if (isAdminEmailInput(u.email || m.email || '') && adminVerifiedFromStorage(m, u.uid)) {
      adminGate.verified = true;
      adminGate.pending = false;
      return true;
    }
    return false;
  }

  /**
   * 현재 로그인한 계정 { uid, username, email, isAdmin } 또는 null.
   * (세션 확인 전에는 로컬 메타의 마지막 로그인을 쓴다 · isAdmin 은 UI 용이고 실제 권한은 Firestore 규칙이 막는다)
   * v1.5.3: 관리자 계정은 2차 비밀번호를 통과하기 전까지 로그인 전(null · isAdmin false)으로 취급한다.
   */
  function currentUser() {
    var m = getMeta();
    if (fb && fb.auth && fb.auth.currentUser) {
      var u = fb.auth.currentUser;
      var email = normalizeEmailInput(u.email || m.email || '');
      var adminBase = isAdminEmailInput(email);
      if (adminBase && !adminSessionVerified(u)) return null;
      return {
        uid: u.uid || '',
        username: syntheticUsernameFromEmail(email) || m.username || '',
        email: email,
        isAdmin: adminBase
      };
    }
    if (m.uid && (m.username || m.email)) {
      // v1.5.4: 로그인 상태 유지 OFF(SESSION)로 로그인했으면 같은 탭에 세션 표시가 있을 때만 로그인으로 본다
      if (m.keepLoggedIn === false) {
        var tab = readTabSession();
        if (!tab || tab.uid !== m.uid) return null;
      }
      var metaAdmin = isAdminEmailInput(m.email) && adminVerifiedFromStorage(m, m.uid);
      return { uid: m.uid, username: m.username, email: m.email, isAdmin: metaAdmin };
    }
    return null;
  }

  /** 로그인 상태를 메타에 반영한다. 다른 계정으로 바뀌면 공유 메타를 비운다.
   *  opts.adminPasskeyVerified === true 는 2차 비밀번호 확인 직후(completeAdminPasskey)에만 넘긴다. */
  function applyAccountMeta(user, username, opts) {
    var m = getMeta();
    var uid = (user && user.uid) || '';
    var email = normalizeEmailInput((user && user.email) || '');
    var uname = syntheticUsernameFromEmail(email) || normalizeUsernameInput(username || '') || m.username || '';
    var adminBase = isAdminEmailInput(email);
    var keep = (opts && typeof opts.keepLoggedIn === 'boolean') ? opts.keepLoggedIn : (m.keepLoggedIn !== false);
    var verified = adminBase && (
      !!(opts && opts.adminPasskeyVerified === true)
      || (!adminGate.pending && adminVerifiedFromStorage(m, uid))
    );
    var patch = {
      uid: uid, username: uname, email: email,
      // keepLoggedIn OFF 면 localStorage 에는 통과 표시를 남기지 않는다 (이 탭의 sessionStorage 에만)
      adminPasskeyVerified: adminBase && verified && keep,
      keepLoggedIn: keep
    };
    if (m.uid && uid && m.uid !== uid) {
      patch.shareCode = '';
      patch.shared = false;
      patch.isPublic = false;
      patch.lastSyncedAt = 0;
    }
    patchMeta(patch);
    if (keep) writeTabSession('', false);
    else writeTabSession(uid, adminBase && verified);
    adminGate.verified = verified;
    if (verified) adminGate.pending = false;
    // v1.1.8: 가입 직후 · 로그인 · 세션 복원 · 관리자 2차 비밀번호 통과 직후 식별코드 → 이메일 인덱스를 백필/갱신한다 (비차단 best-effort)
    if (fb && fb.db) scheduleUserCodeIndexSync(fb, user);
    // v1.1.9: 계정이 바뀌면 app.js 가 로컬 데이터 슬롯을 전환한다 (이전 계정 기록 보존 → 새 계정 슬롯 또는 빈 카탈로그 · 서버 기록 자동 불러오기)
    //   관리자 2차 비밀번호를 아직 통과하지 못한 상태(adminBase && !verified)에서는 데이터를 건드리지 않는다
    if (!adminBase || verified) notifyAccountDataChange(uid);
    return { uid: uid, username: uname, email: email, isAdmin: adminBase && verified };
  }

  function accountIndexRef(f, loginId) {
    return f.db.collection(ACCOUNT_INDEX_COLLECTION).doc(loginId);
  }

  function accountRecoveryRef(f, uid) {
    return f.db.collection(ACCOUNT_RECOVERY_COLLECTION).doc(uid);
  }

  function userCodeIndexRef(f, codeHash) {
    return f.db.collection(USER_CODE_INDEX_COLLECTION).doc(codeHash);
  }

  /**
   * v1.1.8 지금 로그인한 계정의 식별코드 → 이메일 인덱스 userCodeIndex/{codeHash} 를 저장/갱신한다.
   *   { uid, email, updatedAt } — email 은 auth.currentUser.email(실제 Firebase Auth 이메일).
   *   best-effort — 어떤 실패 · 예외도 삼키고 false 만 돌려준다 (로그인 · 가입을 막지 않는다).
   */
  function syncUserCodeIndex(f, user) {
    try {
      var uid = (user && user.uid) || '';
      var email = normalizeEmailInput((user && user.email) || '');
      if (!f || !f.db || !uid || !email) return Promise.resolve(false);
      var fromUidFn = liteLogicFn('userCodeFromUid');
      var hashFn = liteLogicFn('userCodeResetHash');
      var code = fromUidFn ? fromUidFn(uid) : '';
      var codeHash = (hashFn && code) ? hashFn(code) : '';
      if (!codeHash || codeHash.length !== 64) return Promise.resolve(false);
      var doc = { uid: String(uid), email: email, updatedAt: new Date().toISOString() };
      return Promise.resolve(userCodeIndexRef(f, codeHash).set(doc)).then(function () { return true; }, function () { return false; });
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  /** v1.1.8 비차단 호출 — 로그인 · 가입 · 세션 복원 처리를 기다리게 하지 않는다 (결과는 무시).
   *  같은 페이지 세션에서 이미 저장한 uid|email 조합은 다시 쓰지 않는다 (탭을 열 때마다 반복되는 refreshAuthState 로 매번 쓰지 않도록). */
  function scheduleUserCodeIndexSync(f, user) {
    try {
      var key = String((user && user.uid) || '') + '|' + normalizeEmailInput((user && user.email) || '');
      if (key === '|' || key === lastUserCodeIndexSyncKey) return;
      lastUserCodeIndexSyncKey = key;
      var p = syncUserCodeIndex(f, user);
      if (p && typeof p.then === 'function') {
        p.then(function (ok) { if (!ok && lastUserCodeIndexSyncKey === key) lastUserCodeIndexSyncKey = ''; }, function () {
          if (lastUserCodeIndexSyncKey === key) lastUserCodeIndexSyncKey = '';
        });
      }
    } catch (e) { /* 무시 */ }
  }

  /** accountIndex/{loginId} 문서를 읽는다 (규칙상 누구나 get 가능). 없으면 null. */
  function lookupAccountIndex(loginId) {
    var id = normalizeUsernameInput(loginId);
    if (!isValidUsernameInput(id)) return Promise.resolve(null);
    return loadSdk().then(function (f) {
      return accountIndexRef(f, id).get().then(function (snap) {
        if (!snap || !snap.exists) return null;
        var raw = (snap.data && snap.data()) || null;
        if (!raw) return null;
        return {
          loginId: id,
          uid: String(raw.uid || ''),
          email: normalizeEmailInput(raw.email || ''),
          createdAt: raw.createdAt || ''
        };
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 실제 이메일로 로그인한 계정의 아이디를 찾는다: 입력값 힌트 → accountRecovery/{uid} → 이메일 앞부분 */
  function resolveUsernameForRealEmail(f, user, hintLoginId) {
    var uid = (user && user.uid) || '';
    var hint = normalizeUsernameInput(hintLoginId || '');
    if (hint && isValidUsernameInput(hint)) return Promise.resolve(hint);
    var email = (user && user.email) || '';
    var fallback = usernameFromEmail(email) || 'user';
    if (!uid || typeof accountRecoveryRef(f, uid).get !== 'function') return Promise.resolve(fallback);
    return accountRecoveryRef(f, uid).get().then(function (snap) {
      var raw = snap && snap.exists ? ((snap.data && snap.data()) || {}) : null;
      var found = raw ? normalizeUsernameInput(raw.loginId || '') : '';
      return (found && isValidUsernameInput(found)) ? found : fallback;
    }, function () {
      return fallback;
    });
  }

  /**
   * v1.5.0 회원가입 (v1.1.6: 전화번호 입력 · phoneIndex 중복 확인 · 저장 완전 제거 — 이메일 · 아이디 · 닉네임 · 비밀번호만)
   *   1) accountIndex/{아이디} 확인 → 이미 있으면 "이미 사용 중인 아이디예요."
   *   2) Firebase Auth createUserWithEmailAndPassword(실제 이메일, 비밀번호)
   *   3) accountIndex/{아이디} = { uid, loginId, email, createdAt }
   *   4) accountRecovery/{uid} = { uid, loginId, email, updatedAt }
   *   고유 식별코드(SR-XXXX-XXXX)는 uid 에서 계산하므로 별도 저장 · 규칙 변경이 없다.
   */
  function signUp(username, email, password, keepLoggedIn) {
    var keep = keepLoggedIn !== false;
    var uname = normalizeUsernameInput(username);
    if (!isValidUsernameInput(uname)) return Promise.reject(makeError('invalid-username', '아이디 형식이 올바르지 않아요.'));
    var realEmail = normalizeEmailInput(email);
    if (!realEmail) return Promise.reject(makeError('invalid-email', '이메일을 입력해 주세요.'));
    if (!isValidEmailInput(realEmail)) {
      var emailErrFn = liteLogicFn('emailError');
      return Promise.reject(makeError('invalid-email', (emailErrFn && emailErrFn(realEmail)) || '이메일 형식이 올바르지 않아요. 예: name@example.com'));
    }
    if (!isValidPasswordInput(password)) return Promise.reject(makeError('weak-password', '비밀번호는 6자 이상으로 입력해 주세요.'));
    return loadSdk().then(function (f) {
      // v1.5.4: 가입 직후 로그인도 체크박스에 맞는 Persistence 로 (ON LOCAL · OFF SESSION)
      return setAuthPersistence(f, keep).then(function () {
        patchMeta({ keepLoggedIn: keep });
        return accountIndexRef(f, uname).get();
      }).then(function (snap) {
        if (snap && snap.exists) throw makeError('username-taken', '이미 사용 중인 아이디예요.');
        return f.auth.createUserWithEmailAndPassword(realEmail, password);
      }).then(function (cred) {
        var user = (cred && cred.user) || f.auth.currentUser;
        var uid = (user && user.uid) || '';
        var now = new Date().toISOString();
        var indexDoc = { uid: uid, loginId: uname, email: realEmail, createdAt: now };
        var recoveryDoc = { uid: uid, loginId: uname, email: realEmail, updatedAt: now };
        return Promise.all([
          accountIndexRef(f, uname).set(indexDoc),
          accountRecoveryRef(f, uid).set(recoveryDoc)
        ]).then(function () {
          return applyAccountMeta(user, uname);
        }, function (indexErr) {
          // 인증 계정은 이미 만들어졌으므로 로그인 상태는 유지하고, 연결 정보 저장 실패를 알린다.
          var acc = applyAccountMeta(user, uname);
          acc.indexWarning = '계정은 만들어졌지만 아이디 · 이메일 연결 정보를 저장하지 못했어요.\n' + friendlyError(indexErr);
          return acc;
        }).then(function (res) { notifyAuthChange(); return res; });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /**
   * v1.5.0 로그인: 입력값에 '@'가 있으면 이메일 그대로,
   * 없으면 아이디로 보고 accountIndex/{아이디} → 이메일, 없으면 구계정 합성 이메일({아이디}@sekai-record.app)로 로그인.
   */
  function signIn(identifier, password, keepLoggedIn) {
    var keep = keepLoggedIn !== false;
    var raw = String(identifier == null ? '' : identifier).trim();
    var p = parseLoginInput(raw);
    if (p.kind === 'username' && !isValidUsernameInput(p.value)) {
      return Promise.reject(makeError('invalid-username', '아이디 형식이 올바르지 않아요.'));
    }
    if (p.kind === 'email' && !p.value) {
      return Promise.reject(makeError('invalid-username', '아이디 또는 이메일을 입력해 주세요.'));
    }
    if (!isValidPasswordInput(password)) return Promise.reject(makeError('weak-password', '비밀번호는 6자 이상으로 입력해 주세요.'));
    return loadSdk().then(function (f) {
      var emailPromise;
      if (p.kind === 'email') {
        emailPromise = Promise.resolve(p.value);
      } else {
        emailPromise = accountIndexRef(f, p.value).get().then(function (snap) {
          var rawDoc = snap && snap.exists ? ((snap.data && snap.data()) || {}) : null;
          var found = rawDoc && rawDoc.email ? normalizeEmailInput(rawDoc.email) : '';
          return found || usernameToEmail(p.value);
        }, function () {
          // 조회 실패(오프라인 · 규칙 등)에도 구계정(pjs_0616 포함) 로그인은 깨지지 않게 합성 이메일로 시도한다.
          return usernameToEmail(p.value);
        });
      }
      return emailPromise.then(function (email) {
        // v1.5.4: Firebase 로그인 직전에 체크박스에 맞는 Persistence 설정 (ON LOCAL · OFF SESSION)
        return setAuthPersistence(f, keep).then(function () {
        var targetEmailCheck = normalizeEmailInput(email);
        var adminTarget = isAdminEmailInput(targetEmailCheck);
        patchMeta({ keepLoggedIn: keep });
        if (adminTarget) {
          // v1.5.3 관리자: Firebase 비밀번호 인증은 하되, 2차 비밀번호를 통과하기 전에는 로그인 완료로 치지 않는다.
          adminGate.pending = true;
          adminGate.verified = false;
          adminGate.fails = 0;
          patchMeta({ adminPasskeyVerified: false });
          clearTabSession();
        }
        return f.auth.signInWithEmailAndPassword(email, password).then(function (cred) {
          var user = (cred && cred.user) || f.auth.currentUser;
          var targetEmail = normalizeEmailInput(email);
          var unamePromise;
          if (isLegacyEmailInput(targetEmail)) {
            unamePromise = Promise.resolve(p.kind === 'username' ? p.value : usernameFromEmail(targetEmail));
          } else {
            unamePromise = resolveUsernameForRealEmail(f, user, p.kind === 'username' ? p.value : '');
          }
          return unamePromise.then(function (uname) {
            if (adminTarget) {
              // 로그인 완료 전: 2차 비밀번호 모달로 넘긴다 (authBusy 해제용 상태 풀만 전한다)
              return { pendingAdminPasskey: true, uid: (user && user.uid) || '', username: uname, email: targetEmail, isAdmin: false };
            }
            return applyAccountMeta(user, uname);
          });
        }).then(function (res) { notifyAuthChange(); return res; });
        });
      });
    }).catch(function (err) {
      if (adminGate.pending) { adminGate.pending = false; adminGate.fails = 0; }
      throw normalizeError(err);
    });
  }

  /**
   * v1.5.3 관리자 2차 비밀번호(패스키) 확인 — 이 함수가 성공해야 비로소 관리자 로그인이 완료된다.
   *   · 일치: adminPasskeyVerified = true 저장 · 관리자 세션 활성화 · { uid, username, email, isAdmin: true }
   *   · 불일치: 'admin-passkey-invalid' 오류 (로그인 세션 활성화 안 함 · 다시 입력 가능)
   *   · 5회 연속 실패: 즉시 Firebase 로그아웃 후 'admin-passkey-locked' 오류
   */
  function completeAdminPasskey(input) {
    if (!adminGate.pending) {
      return Promise.reject(makeError('admin-passkey-idle', '관리자 로그인 대기 상태가 아니에요.'));
    }
    var L = liteLogic();
    var ok = false;
    try {
      ok = !!(L && typeof L.verifyAdminPasskey === 'function' && L.verifyAdminPasskey(String(input == null ? '' : input)));
    } catch (e) { ok = false; }
    if (!ok) {
      adminGate.fails += 1;
      if (adminGate.fails >= ADMIN_PASSKEY_MAX_ATTEMPTS) {
        return cancelAdminSignIn().then(function () {
          throw makeError('admin-passkey-locked', '2차 비밀번호를 ' + ADMIN_PASSKEY_MAX_ATTEMPTS + '회 연속으로 잘못 입력했어요.\n자동으로 로그아웃했어요. 다시 로그인해 주세요.');
        });
      }
      return Promise.reject(makeError('admin-passkey-invalid', '2차 비밀번호가 올바르지 않아요.'));
    }
    return loadSdk().then(function (f) {
      var u = f.auth.currentUser;
      if (!u || !isAdminEmailInput(u.email || '')) {
        adminGate.pending = false;
        throw makeError('admin-passkey-idle', '관리자 로그인 세션이 사라졌어요. 다시 로그인해 주세요.');
      }
      return resolveUsernameForRealEmail(f, u, '').then(function (uname) {
        adminGate.fails = 0;
        adminGate.pending = false;
        adminGate.verified = true;
        var res = applyAccountMeta(u, uname, { adminPasskeyVerified: true });
        notifyAuthChange();
        return res;
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** v1.5.3 관리자 2차 비밀번호 취소 · 5회 실패 → 즉시 Firebase 로그아웃하고 로그인 전으로 되돌린다. */
  function cancelAdminSignIn() {
    adminGate.pending = false;
    adminGate.verified = false;
    adminGate.fails = 0;
    lastUserCodeIndexSyncKey = '';
    return loadSdk().then(function (f) {
      return f.auth.signOut();
    }).catch(function () { /* 이미 로그아웃됐거나 SDK 를 못 불러도 아래 초기화는 진행 */ }).then(function () {
      patchMeta({ uid: '', username: '', email: '', shareCode: '', shared: false, isPublic: false, lastSyncedAt: 0, adminPasskeyVerified: false });
      clearTabSession();
      notifyAccountDataChange('');
      notifyAuthChange();
      return true;
    });
  }

  /**
   * v1.5.0 비밀번호 재설정 메일 요청 (v1.1.7: 이메일 또는 식별코드 · v1.1.8: 식별코드 → 가입 이메일로 자동 발송).
   * - 식별코드(SR-XXXX-XXXX, 대소문자 무시) → codeHash = userCodeResetHash(code) → GET userCodeIndex/{codeHash}
   *     · 문서에 email 이 있으면 화면에 이메일을 절대 노출하지 않고 sendPasswordResetEmail(email) 자동 발송
   *       → { sent: true, code: true, identifierCode, message: PASSWORD_RESET_CODE_SENT_MESSAGE } (email 필드 없음)
   *     · 문서가 없거나(404 · 아직 v1.1.8 로그인 전 기존 유저) 이메일이 없으면
   *       → { sent: false, code: true, notFound: true, identifierCode, message: PASSWORD_RESET_CODE_NOT_FOUND_MESSAGE } (관리자 재설정 요청 버튼 폴백)
   *     · 합성 이메일(@sekai-record.app) 계정 → { sent: false, code: true, legacy: true, identifierCode, message: legacyResetMessage() }
   * - '@' 포함 이메일 → Firebase Auth sendPasswordResetEmail 바로 발송
   * - '@' 없는 기존 아이디(호환) → accountIndex/{loginId} 조회 → email
   * - 문서가 없거나 @sekai-record.app 합성 이메일 계정 → 자동 재설정 불가 안내 (sent: false, legacy: true)
   * 결과: { sent, code?, identifierCode?, legacy?, notFound?, email?, message }
   */
  function requestPasswordReset(identifier) {
    var raw = String(identifier == null ? '' : identifier).trim();
    if (!raw) return Promise.reject(makeError('empty-reset', '이메일 또는 식별코드를 입력해 주세요.'));
    var L = liteLogic();
    var isCodeFn = liteLogicFn('isUserCode');
    var normCodeFn = liteLogicFn('normalizeUserCode');
    var codeInput = isCodeFn ? isCodeFn(raw) : /^SR-[0-9A-F]{4}-[0-9A-F]{4}$/i.test(raw);
    if (codeInput) {
      var codeNorm = normCodeFn ? normCodeFn(raw) : raw.toUpperCase();
      var hashFn = liteLogicFn('userCodeResetHash');
      var codeHash = hashFn ? hashFn(codeNorm) : '';
      var sentMessage = (L && L.PASSWORD_RESET_CODE_SENT_MESSAGE) || '식별코드에 연결된 가입 이메일로 비밀번호 재설정 메일을 보냈어요. 메일함(스팸함 포함)을 확인해 주세요.';
      var notFoundMessage = (L && L.PASSWORD_RESET_CODE_NOT_FOUND_MESSAGE) || '아직 등록되지 않은 식별코드예요. 이메일로 찾거나 아래 버튼으로 관리자에게 문의해 주세요.';
      return loadSdk().then(function (f) {
        if (!codeHash) return { sent: false, code: true, notFound: true, identifierCode: codeNorm, message: notFoundMessage };
        return userCodeIndexRef(f, codeHash).get().then(function (snap) {
          var rawDoc = snap && snap.exists ? ((snap.data && snap.data()) || {}) : null;
          var email = rawDoc && rawDoc.email ? normalizeEmailInput(rawDoc.email) : '';
          if (!email) return { sent: false, code: true, notFound: true, identifierCode: codeNorm, message: notFoundMessage };
          if (isLegacyEmailInput(email)) return { sent: false, code: true, legacy: true, identifierCode: codeNorm, message: legacyResetMessage() };
          if (!isValidEmailInput(email)) return { sent: false, code: true, notFound: true, identifierCode: codeNorm, message: notFoundMessage };
          return f.auth.sendPasswordResetEmail(email).then(function () {
            return { sent: true, code: true, identifierCode: codeNorm, message: sentMessage };
          }, function (err) {
            if (err && (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-email')) {
              return { sent: false, code: true, notFound: true, identifierCode: codeNorm, message: notFoundMessage };
            }
            throw err;
          });
        });
      }).catch(function (err) {
        throw normalizeError(err);
      });
    }
    var p = parseLoginInput(raw);
    return loadSdk().then(function (f) {
      var emailPromise;
      if (p.kind === 'email') {
        if (isLegacyEmailInput(p.value)) {
          return { sent: false, legacy: true, message: legacyResetMessage() };
        }
        if (!isValidEmailInput(p.value)) {
          throw makeError('invalid-email', '이메일 형식이 올바르지 않아요. 예: name@example.com');
        }
        emailPromise = Promise.resolve(p.value);
      } else {
        if (!isValidUsernameInput(p.value)) {
          throw makeError('invalid-username', '아이디는 3~20자의 영문 소문자, 숫자, 밑줄(_), 점(.), 하이픈(-)만 쓸 수 있어요.');
        }
        emailPromise = accountIndexRef(f, p.value).get().then(function (snap) {
          var doc = snap && snap.exists ? ((snap.data && snap.data()) || {}) : null;
          var email = doc && doc.email ? normalizeEmailInput(doc.email) : '';
          if (!email || isLegacyEmailInput(email) || !isValidEmailInput(email)) return '';
          return email;
        });
      }
      return emailPromise.then(function (email) {
        if (!email) return { sent: false, legacy: true, message: legacyResetMessage() };
        return f.auth.sendPasswordResetEmail(email).then(function () {
          return {
            sent: true,
            email: email,
            message: '비밀번호 재설정 메일을 ' + email + ' 으로 보냈어요.\n받은편지함(스팸함 포함)을 확인해 주세요.'
          };
        }, function (err) {
          if (err && err.code === 'auth/user-not-found') {
            return { sent: false, notFound: true, email: email, message: '이 이메일로 가입된 계정을 찾지 못했어요. 이메일을 확인해 주세요.' };
          }
          throw err;
        });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 로그아웃: auth.signOut(). 공유 메타 · 관리자 상태 · userCodeIndex dedupe 키를 비우고,
   *  v1.1.9: 앱이 현재 계정 기록을 slot(uid) 에 저장한 뒤 guest 슬롯(빈 카탈로그 또는 비회원 기록)으로 전환한다. */
  function signOut() {
    adminGate.pending = false;
    adminGate.verified = false;
    adminGate.fails = 0;
    lastUserCodeIndexSyncKey = '';
    return loadSdk().then(function (f) {
      return f.auth.signOut();
    }).then(function () {
      patchMeta({ uid: '', username: '', email: '', shareCode: '', shared: false, isPublic: false, lastSyncedAt: 0, adminPasskeyVerified: false });
      clearTabSession();
      notifyAccountDataChange('');
      notifyAuthChange();
      return true;
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 앱을 다시 열었을 때 실제 로그인 세션을 확인한다 (없어지면 메타 정리). */
  function refreshAuthState() {
    var m = getMeta();
    if (!m.uid && !m.username) return Promise.resolve(null);
    return loadSdk().then(function (f) {
      // v1.5.4: 새로고침 직후에는 Firebase Auth 가 저장된 세션(LOCAL · SESSION)을 복원하기 전일 수 있어서
      // authStateReady() 를 기다린 뒤 currentUser 를 읽는다 (기다리지 않으면 로그인이 풀려 버린다)
      var ready = (typeof f.auth.authStateReady === 'function') ? f.auth.authStateReady() : Promise.resolve();
      return Promise.resolve(ready).then(function () {
        var u = f.auth.currentUser;
        if (u) return applyAccountMeta(u, m.username);
        adminGate.pending = false;
        adminGate.verified = false;
        lastUserCodeIndexSyncKey = '';
        patchMeta({ uid: '', username: '', email: '', shareCode: '', shared: false, isPublic: false, lastSyncedAt: 0, adminPasskeyVerified: false });
        clearTabSession();
        // v1.1.9: 로그인 세션이 만료된 상태 — 활성 데이터를 guest 슬롯으로 되돌린다
        notifyAccountDataChange('');
        notifyAuthChange();
        return null;
      });
    }).catch(function () {
      return currentUser();
    });
  }

  /** 로그인한 계정이 있어야 진행한다 (Firestore 쓰기 · 내 기록 읽기).
   *  v1.5.3: 관리자 계정은 2차 비밀번호를 통과해야만 통과시킨다. */
  function requireUser() {
    function ensureAdminGate(u) {
      if (u && isAdminEmailInput(u.email || '') && !adminSessionVerified(u)) {
        throw makeError('auth/admin-passkey-required', '관리자 2차 비밀번호를 먼저 확인해 주세요.');
      }
      return u;
    }
    return loadSdk().then(function (f) {
      var u = f.auth.currentUser;
      if (u) return ensureAdminGate(u);
      // 페이지를 새로 열었을 때 저장된 로그인 세션이 복원될 때까지 잠깐 기다린다.
      if (typeof f.auth.authStateReady === 'function') {
        return f.auth.authStateReady().then(function () {
          var u2 = f.auth.currentUser;
          if (!u2) throw makeError('auth/not-signed-in', '로그인이 필요해요.');
          return ensureAdminGate(u2);
        });
      }
      throw makeError('auth/not-signed-in', '로그인이 필요해요.');
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  // ---------------------------------------------------------------- 친구 코드

  /** 공개 프로필 중에서 겹치지 않는 6자리 코드를 고른다 (겹칠 확률은 1/10억 수준). */
  function generateUniqueCode(f) {
    var L = global.SekaiLogic;
    var candidates = [];
    for (var i = 0; i < 5; i++) candidates.push(L.generateShareCode());
    var index = 0;
    function tryNext() {
      if (index >= candidates.length) return Promise.resolve(candidates[0]);
      var code = candidates[index++];
      return f.db.collection(COLLECTION)
        .where('isPublic', '==', true)
        .where('shareCode', '==', code)
        .limit(1)
        .get()
        .then(function (snap) {
          if (!snap || snap.empty) return code;
          return tryNext();
        }, function () {
          // 규칙상 남의 비공개 문서는 조회할 수 없다 → 겹칠 확률이 매우 낮으므로 그대로 쓴다.
          return code;
        });
    }
    return tryNext();
  }

  // ---------------------------------------------------------------- 공개 · 동기화 · 삭제

  /**
   * 내 프로필과 기록을 profiles/{uid} 에 올린다.
   * opts.isPublic : 전체 공개 목록/친구 코드 검색에 보일지 (기본값: 이미 공유 중이면 기존 값, 처음이면 true)
   * opts.shareCode: 기존 친구 코드(없으면 새로 만든다)
   */
  function publish(data, opts) {
    var L = global.SekaiLogic;
    opts = opts || {};
    if (!L) return Promise.reject(makeError('internal', 'logic missing'));
    // v1.1.5: 정지된 계정은 공개 프로필 업로드(동기화)를 할 수 없다
    return assertNotBanned().then(function () {
    return loadSdk().then(function (f) {
      return requireUser().then(function (user) {
        var uid = user.uid;
        var meta = getMeta();
        var code = L.normalizeShareCode(opts.shareCode || meta.shareCode || '');
        var isPublic = opts.isPublic == null ? (meta.shared ? meta.isPublic : true) : !!opts.isPublic;
        var codePromise = L.isValidShareCode(code) ? Promise.resolve(code) : generateUniqueCode(f);
        return codePromise.then(function (finalCode) {
          var profile = L.buildSharedProfile(data, {
            // 합성 이메일 계정이면 아이디 부분, 실제 이메일 계정이면 로그인할 때 저장한 아이디(meta.username)
            username: syntheticUsernameFromEmail(user.email) || meta.username || usernameFromEmail(user.email) || '',
            // v1.5.4: 관리자 칭호 배지용 boolean — 로그인 아이디 대신 isAdmin 만 공유 문서에 넣는다
            isAdmin: isAdminEmailInput(user.email || ''),
            shareCode: finalCode,
            isPublic: isPublic,
            updatedAt: new Date().toISOString()
          });
          profile.uid = uid;
          return f.db.collection(COLLECTION).doc(uid).set(profile).then(function () {
            var saved = patchMeta({
              shareCode: finalCode,
              shared: true,
              isPublic: isPublic,
              lastSyncedAt: Date.now(),
              uid: uid
            });
            rememberOwnerSyncTime(uid, saved.lastSyncedAt);
            return { profile: profile, meta: saved };
          });
        });
      });
    });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 공개 여부만 바꾼다. 아직 올린 적이 없으면 로컬 설정만 바꾼다. (v1.1.5: 정지된 계정은 차단) */
  function setPublic(data, isPublic) {
    return assertNotBanned().then(function () {
      return setPublicNow(data, isPublic);
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  function setPublicNow(data, isPublic) {
    var meta = getMeta();
    if (!meta.shared || !meta.shareCode) {
      return Promise.resolve({ meta: patchMeta({ isPublic: !!isPublic }), published: false });
    }
    return publish(data, { isPublic: !!isPublic, shareCode: meta.shareCode }).then(function (res) {
      return { meta: res.meta, published: true, profile: res.profile };
    });
  }

  /** 친구 코드로 공개 프로필 하나를 찾는다. 없으면 null. */
  function fetchByCode(code) {
    var L = global.SekaiLogic;
    var normalized = L ? L.normalizeShareCode(code) : String(code == null ? '' : code).toUpperCase();
    if (!L || !L.isValidShareCode(normalized)) {
      return Promise.reject(makeError('invalid-code', '잘못된 친구 코드'));
    }
    return loadSdk().then(function (f) {
      return f.db.collection(COLLECTION)
        .where('isPublic', '==', true)
        .where('shareCode', '==', normalized)
        .limit(1)
        .get()
        .then(function (snap) {
          if (!snap || snap.empty) return null;
          var doc = snap.docs[0];
          var raw = doc.data() || {};
          raw.uid = raw.uid || doc.id;
          return L.parseSharedProfile(raw);
        });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /**
   * v1.1.1 공개(isPublic == true) 프로필 하나를 uid 로 찾는다. 없음 · 비공개 · 삭제됐으면 null.
   * 비공개 문서는 규칙상 읽을 수 없어(permission-denied) 공개 목록 질의(isPublic == true)로만 찾는다.
   */
  function fetchPublicProfile(uid) {
    var L = global.SekaiLogic;
    if (!L) return Promise.reject(makeError('internal', 'logic missing'));
    var id = String(uid == null ? '' : uid).trim().slice(0, 128);
    if (!id) return Promise.resolve(null);
    return loadSdk().then(function (f) {
      return f.db.collection(COLLECTION)
        .where('isPublic', '==', true)
        .where('uid', '==', id)
        .limit(1)
        .get()
        .then(function (snap) {
          if (!snap || snap.empty) return null;
          var doc = snap.docs[0];
          var raw = doc.data() || {};
          raw.uid = raw.uid || doc.id;
          if (raw.isPublic !== true) return null;
          return L.parseSharedProfile(raw);
        });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 공개(isPublic) 프로필 전체 조회 — 최신 동기화순 (닉네임 중복 확인용 · 최대 PUBLIC_LIST_FETCH명). */
  function fetchPublicProfiles() {
    var L = global.SekaiLogic;
    if (!L) return Promise.reject(makeError('internal', 'logic missing'));
    return loadSdk().then(function (f) {
      return f.db.collection(COLLECTION)
        .where('isPublic', '==', true)
        .limit(PUBLIC_LIST_FETCH)
        .get()
        .then(function (snap) {
          var out = [];
          if (snap && !snap.empty) {
            snap.forEach(function (doc) {
              var raw = doc.data() || {};
              raw.uid = raw.uid || doc.id;
              var p = L.parseSharedProfile(raw);
              if (p) out.push(p);
            });
          }
          out.sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
          return out;
        });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 공개(isPublic) 프로필 목록: 최신 동기화순 최대 30명. */
  function fetchPublicList() {
    return fetchPublicProfiles().then(function (list) {
      return list.slice(0, PUBLIC_LIST_SHOW);
    });
  }

  /** 로그인한 내 계정의 profiles/{uid} 문서를 읽어 온다. 없으면 null. */
  function fetchMyProfile() {
    return requireUser().then(function (user) {
      return fb.db.collection(COLLECTION).doc(user.uid).get().then(function (snap) {
        if (!snap || !snap.exists) return null;
        var raw = (snap.data && snap.data()) || null;
        if (!raw) return null;
        raw.uid = raw.uid || user.uid;
        return global.SekaiLogic.parseSharedProfile(raw);
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 클라우드에 올린 내 공유 데이터(profiles/{uid})를 지운다. 이 기기의 기록은 그대로. */
  function deleteMyShare() {
    var uid = '';
    return requireUser().then(function (user) {
      uid = user.uid;
      return fb.db.collection(COLLECTION).doc(user.uid).delete();
    }).then(function () {
      rememberOwnerSyncTime(uid, 0);
      return patchMeta({ shareCode: '', shared: false, isPublic: false, lastSyncedAt: 0 });
    }).catch(function (err) {
      var n = normalizeError(err);
      if (n.code === 'not-found') {
        rememberOwnerSyncTime(uid, 0);
        return patchMeta({ shareCode: '', shared: false, isPublic: false, lastSyncedAt: 0 });
      }
      throw n;
    });
  }

  // ---------------------------------------------------------------- 커뮤니티 게시판 (posts · comments · likes)

  function postRef(f, postId) {
    return f.db.collection(POSTS_COLLECTION).doc(postId);
  }

  function incrementValue(f, delta) {
    if (f.fv && typeof f.fv.increment === 'function') return f.fv.increment(delta);
    return null;
  }

  /**
   * 좋아요·댓글 수 카운터를 delta 만큼 올리거나 내린다.
   * FieldValue.increment 가 있으면 원자적으로 update({ [field]: increment(delta) }),
   * 없으면(구형·테스트 스텁) 현재 값을 읽어 계산한 뒤 update 한다.
   */
  function bumpCounter(f, postId, field, delta) {
    var ref = postRef(f, postId);
    var inc = incrementValue(f, delta);
    var patch = {};
    if (inc != null) {
      patch[field] = inc;
      return ref.update(patch);
    }
    return ref.get().then(function (snap) {
      var raw = (snap && snap.exists && snap.data && snap.data()) || {};
      var cur = Math.max(0, Number(raw[field]) || 0);
      patch[field] = Math.max(0, cur + delta);
      return ref.update(patch);
    });
  }

  /** 커뮤니티 게시글을 최신순 최대 50개 읽는다 (카테고리 필터·정렬은 클라이언트에서). */
  function fetchPosts() {
    var L = global.SekaiLogic;
    if (!L) return Promise.reject(makeError('internal', 'logic missing'));
    return loadSdk().then(function (f) {
      return f.db.collection(POSTS_COLLECTION).limit(L.MAX_POST_FETCH).get().then(function (snap) {
        var out = [];
        if (snap && !snap.empty) {
          snap.forEach(function (doc) {
            var raw = (doc.data && doc.data()) || {};
            var p = L.parsePost(raw, doc.id);
            if (p) out.push(p);
          });
        }
        out.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
        return out;
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 새 게시글을 만든다. doc 은 logic.buildPostDoc 이 만든 문서 그대로여야 한다. (v1.1.5: 정지된 계정은 차단) */
  function createPost(doc) {
    return requireUser().then(function (user) {
      return assertNotBanned(user);
    }).then(function () {
      return fb.db.collection(POSTS_COLLECTION).add(doc).then(function (ref) {
        var id = (ref && ref.id) ? String(ref.id) : '';
        return Object.assign({}, doc, { id: id });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 게시글의 일부 필드(예: eventRun · updatedAt)를 바꾼다. 본인 글만 규칙이 허용한다. (v1.1.5: 정지된 계정은 차단) */
  function updatePost(postId, patch) {
    return requireUser().then(function (user) {
      return assertNotBanned(user);
    }).then(function () {
      return postRef(fb, postId).update(patch || {}).then(function () { return true; });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /**
   * 글의 댓글 · 좋아요 서브컬렉션을 best-effort 로 정리한다 (v1.5.0 · 관리자 삭제 포함).
   * 규칙상 삭제 권한이 없거나(남의 댓글 · 좋아요) 오류가 나도 글 삭제 자체는 성공으로 둔다.
   */
  function cleanupPostChildren(f, postId) {
    var subs = [COMMENTS_SUB, LIKES_SUB];
    var tasks = subs.map(function (sub) {
      try {
        var root = postRef(f, postId);
        if (!root || typeof root.collection !== 'function') return Promise.resolve();
        var col = root.collection(sub);
        if (!col || typeof col.limit !== 'function' || typeof col.get !== 'function') return Promise.resolve();
        return col.limit(100).get().then(function (snap) {
          var docs = [];
          if (snap && !snap.empty && typeof snap.forEach === 'function') {
            snap.forEach(function (d) { docs.push(d); });
          }
          return Promise.all(docs.map(function (d) {
            try {
              var target = root.collection(sub).doc(d.id);
              if (!target || typeof target.delete !== 'function') return Promise.resolve();
              return target.delete().then(function () {}, function () {});
            } catch (e) { return Promise.resolve(); }
          }));
        }).then(function () {}, function () {});
      } catch (e) {
        return Promise.resolve();
      }
    });
    return Promise.all(tasks).then(function () {}, function () {});
  }

  /** 게시글을 지운다 (본인 글 · 또는 관리자는 규칙이 허용 · 댓글·좋아요는 best-effort 정리). */
  function deletePost(postId) {
    return requireUser().then(function () {
      return loadSdk().then(function (f) {
        return postRef(f, postId).delete().then(function () {
          return cleanupPostChildren(f, postId);
        }).then(function () { return true; });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  // ---------------------------------------------------------------- 관리자 (v1.5.0 · 규칙 isAdmin())

  /** 현재 로그인 계정이 관리자인지 (이메일 pjs_0616@sekai-record.app). 실제 권한은 Firestore 규칙이 막는다. */
  function isAdmin() {
    return !!(currentUser() && currentUser().isAdmin);
  }

  /** 관리자: 남의 공개 프로필 profiles/{uid} 를 삭제한다 (규칙 isAdmin() 허용). */
  function adminDeleteProfile(uid) {
    var target = String(uid == null ? '' : uid);
    if (!target) return Promise.reject(makeError('invalid-argument', '삭제할 프로필이 없어요.'));
    return requireUser().then(function () {
      return loadSdk().then(function (f) {
        return f.db.collection(COLLECTION).doc(target).delete().then(function () { return true; });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  // ---------------------------------------------------------------- 앱 내 문의 (v1.5.1 · inquiries)

  /**
   * 문의를 보낸다 (비회원도 가능 — 로그인하지 않아도 create 규칙이 허용).
   * doc 은 SekaiLogic.buildInquiryDoc() 이 만든 문서 그대로다.
   */
  function createInquiry(doc) {
    return loadSdk().then(function (f) {
      return f.db.collection(INQUIRIES_COLLECTION).add(doc).then(function (ref) {
        var id = (ref && ref.id) ? String(ref.id) : '';
        return Object.assign({}, doc, { id: id });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 관리자: 문의 목록을 최신순으로 읽는다 (규칙상 isAdmin() 만 list 읽기 가능 · 색인 없이 클라이언트 정렬). */
  function fetchInquiries() {
    var L = global.SekaiLogic;
    return loadSdk().then(function (f) {
      return f.db.collection(INQUIRIES_COLLECTION).limit(INQUIRY_FETCH_LIMIT).get().then(function (snap) {
        var out = [];
        if (snap && !snap.empty) {
          snap.forEach(function (doc) {
            var raw = (doc.data && doc.data()) || {};
            var it = (L && typeof L.parseInquiry === 'function') ? L.parseInquiry(raw, doc.id) : null;
            if (it) out.push(it);
          });
        }
        out.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
        return out;
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 관리자: 문의 문서의 일부 필드(status · adminNote · updatedAt)를 바꾼다. */
  function updateInquiry(inquiryId, patch) {
    var id = String(inquiryId == null ? '' : inquiryId).trim();
    if (!id) return Promise.reject(makeError('invalid-argument', '문의를 찾지 못했어요.'));
    return requireUser().then(function () {
      return loadSdk().then(function (f) {
        return f.db.collection(INQUIRIES_COLLECTION).doc(id).update(patch || {}).then(function () { return true; });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 관리자: 문의 문서를 지운다. */
  function deleteInquiry(inquiryId) {
    var id = String(inquiryId == null ? '' : inquiryId).trim();
    if (!id) return Promise.reject(makeError('invalid-argument', '문의를 찾지 못했어요.'));
    return requireUser().then(function () {
      return loadSdk().then(function (f) {
        return f.db.collection(INQUIRIES_COLLECTION).doc(id).delete().then(function () { return true; });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /**
   * 로그인한 내가 보낸 문의만 읽는다 (v1.1 알림창용).
   * 규칙: inquiries 는 isAdmin() 또는 authorUid == 본인 uid 일 때만 읽기 가능 — where('authorUid','==',uid) 질의로 통과한다.
   */
  function fetchMyInquiries(uid) {
    var L = global.SekaiLogic;
    var targetUid = String(uid == null ? '' : uid).trim();
    if (!targetUid) return Promise.resolve([]);
    return loadSdk().then(function (f) {
      return f.db.collection(INQUIRIES_COLLECTION).where('authorUid', '==', targetUid).limit(50).get().then(function (snap) {
        var out = [];
        if (snap && !snap.empty) {
          snap.forEach(function (doc) {
            var raw = (doc.data && doc.data()) || {};
            var it = (L && typeof L.parseInquiry === 'function') ? L.parseInquiry(raw, doc.id) : null;
            if (it) out.push(it);
          });
        }
        out.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
        return out;
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  // ---------------------------------------------------------------- 게시물 · 프로필 신고 (v1.1 · reports)

  /**
   * 신고를 보낸다 (비회원도 가능 — 로그인하지 않아도 create 규칙이 허용).
   * doc 은 SekaiLogic.buildReportDoc() 이 만든 문서 그대로다.
   */
  function createReport(doc) {
    return loadSdk().then(function (f) {
      return f.db.collection(REPORTS_COLLECTION).add(doc).then(function (ref) {
        var id = (ref && ref.id) ? String(ref.id) : '';
        return Object.assign({}, doc, { id: id });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 관리자: 신고 목록을 최신순으로 읽는다 (규칙상 isAdmin() 만 읽기 가능 · 색인 없이 클라이언트 정렬). */
  function fetchReports() {
    var L = global.SekaiLogic;
    return loadSdk().then(function (f) {
      return f.db.collection(REPORTS_COLLECTION).limit(REPORT_FETCH_LIMIT).get().then(function (snap) {
        var out = [];
        if (snap && !snap.empty) {
          snap.forEach(function (doc) {
            var raw = (doc.data && doc.data()) || {};
            var it = (L && typeof L.parseReport === 'function') ? L.parseReport(raw, doc.id) : null;
            if (it) out.push(it);
          });
        }
        out.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
        return out;
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 관리자: 신고 문서의 일부 필드(status · adminNote · updatedAt)를 바꾼다. */
  function updateReport(reportId, patch) {
    var id = String(reportId == null ? '' : reportId).trim();
    if (!id) return Promise.reject(makeError('invalid-argument', '신고를 찾지 못했어요.'));
    return requireUser().then(function () {
      return loadSdk().then(function (f) {
        return f.db.collection(REPORTS_COLLECTION).doc(id).update(patch || {}).then(function () { return true; });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 관리자: 신고 문서를 지운다. */
  function deleteReport(reportId) {
    var id = String(reportId == null ? '' : reportId).trim();
    if (!id) return Promise.reject(makeError('invalid-argument', '신고를 찾지 못했어요.'));
    return requireUser().then(function () {
      return loadSdk().then(function (f) {
        return f.db.collection(REPORTS_COLLECTION).doc(id).delete().then(function () { return true; });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 로그인한 내가 이 글에 좋아요를 눌렀는지 (likes/{uid} 문서 존재 여부). */
  function fetchMyLike(postId) {
    var user = currentUser();
    if (!user || !user.uid) return Promise.resolve(false);
    return loadSdk().then(function (f) {
      return postRef(f, postId).collection(LIKES_SUB).doc(user.uid).get().then(function (snap) {
        return !!(snap && snap.exists);
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /**
   * 좋아요 토글: likes/{uid} 문서를 만들거나 지우고 likeCount 를 ±1 한다.
   * 실패하면 반대 동작으로 되돌리고 오류를 그대로 던진다.
   */
  function togglePostLike(postId, currentlyLiked) {
    return requireUser().then(function (user) {
      return assertNotBanned(user).then(function () { return user; });
    }).then(function (user) {
      return loadSdk().then(function (f) {
        var likeRef = postRef(f, postId).collection(LIKES_SUB).doc(user.uid);
        if (currentlyLiked) {
          return likeRef.delete().then(function () {
            return bumpCounter(f, postId, 'likeCount', -1);
          }).then(function () {
            return { liked: false, delta: -1 };
          });
        }
        return likeRef.set({ uid: user.uid, createdAt: new Date().toISOString() }).then(function () {
          return bumpCounter(f, postId, 'likeCount', 1);
        }).then(function () {
          return { liked: true, delta: 1 };
        }, function (err) {
          return likeRef.delete().then(function () { throw err; }, function () { throw err; });
        });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 게시글의 댓글을 오래된 순으로 최대 100개 읽는다. */
  function fetchComments(postId) {
    var L = global.SekaiLogic;
    return loadSdk().then(function (f) {
      return postRef(f, postId).collection(COMMENTS_SUB).limit(100).get().then(function (snap) {
        var out = [];
        if (snap && !snap.empty) {
          snap.forEach(function (doc) {
            var raw = (doc.data && doc.data()) || {};
            var c = L.parseComment(raw, doc.id);
            if (c) out.push(c);
          });
        }
        out.sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
        return out;
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 댓글을 추가하고 commentCount 를 +1 한다. 실패하면 댓글 문서를 되돌린다. (v1.1.5: 정지된 계정은 차단) */
  function addComment(postId, doc) {
    return requireUser().then(function (user) {
      return assertNotBanned(user);
    }).then(function () {
      return loadSdk().then(function (f) {
        var commentsRef = postRef(f, postId).collection(COMMENTS_SUB);
        return commentsRef.add(doc).then(function (ref) {
          var id = (ref && ref.id) ? String(ref.id) : '';
          return bumpCounter(f, postId, 'commentCount', 1).then(function () {
            return Object.assign({}, doc, { id: id });
          }, function (err) {
            if (!id) throw err;
            return commentsRef.doc(id).delete().then(function () { throw err; }, function () { throw err; });
          });
        });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 내 댓글을 지우고 commentCount 를 -1 한다. */
  function deleteComment(postId, commentId) {
    return requireUser().then(function () {
      return loadSdk().then(function (f) {
        return postRef(f, postId).collection(COMMENTS_SUB).doc(commentId).delete().then(function () {
          return bumpCounter(f, postId, 'commentCount', -1);
        }).then(function () { return true; });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  // ---------------------------------------------------------------- 원격 점검 모드 (v1.1.4 · siteConfig/status)

  /** 점검 상태 기본값 (문서가 없거나 읽지 못했을 때) — maintenance:false 로 사이트가 먹통이 되지 않게 */
  function siteStatusFallback() {
    var L = liteLogic();
    if (L && typeof L.defaultSiteStatus === 'function') return L.defaultSiteStatus();
    return { maintenance: false, message: '', eta: '', updatedAt: '', updatedBy: '' };
  }

  /** REST GET siteConfig/status 주소 (Android v1.1.4 SekaiCloud.fetchSiteStatus 와 같은 URL) */
  function siteStatusRestUrl() {
    return 'https://firestore.googleapis.com/v1/projects/' + FIREBASE_CONFIG.projectId + '/databases/(default)/documents/' +
      SITE_CONFIG_COLLECTION + '/' + SITE_STATUS_DOC + '?key=' + FIREBASE_CONFIG.apiKey;
  }

  /** Firestore REST Value → 일반 JS 값 */
  function firestoreRestValue(v) {
    if (!v || typeof v !== 'object') return undefined;
    if ('booleanValue' in v) return v.booleanValue === true;
    if ('stringValue' in v) return String(v.stringValue);
    if ('integerValue' in v) return Number(v.integerValue);
    if ('doubleValue' in v) return Number(v.doubleValue);
    if ('nullValue' in v) return null;
    if ('timestampValue' in v) return String(v.timestampValue);
    if ('mapValue' in v) return firestoreRestFields(v.mapValue && v.mapValue.fields);
    if ('arrayValue' in v) return ((v.arrayValue && v.arrayValue.values) || []).map(firestoreRestValue);
    return undefined;
  }

  /** Firestore REST 문서 fields → 일반 객체 { maintenance, message, ... } */
  function firestoreRestFields(fields) {
    var out = {};
    if (!fields || typeof fields !== 'object') return out;
    Object.keys(fields).forEach(function (k) { out[k] = firestoreRestValue(fields[k]); });
    return out;
  }

  /** Firestore REST 응답 JSON → 점검 상태 객체 (fields 가 없으면 null) */
  function parseSiteStatusRest(json) {
    var fields = json && json.fields;
    if (!fields || typeof fields !== 'object') return null;
    return firestoreRestFields(fields);
  }

  /**
   * 공개 점검 상태를 읽는다 (GET siteConfig/status · 규칙상 누구나 읽기 허용).
   * · 앱 시작 직후처럼 SDK 를 아직 안 불러왔으면 SDK 를 새로 내려받지 않고 REST GET 으로 가볍게 읽는다.
   * · 로그인 등으로 SDK 가 이미 준비돼 있으면 그대로 SDK 로 읽는다 (결과는 같은 문서).
   * 문서가 없거나(404) 권한(403) · 네트워크 · SDK 오류여도 절대 reject 하지 않고 maintenance:false 로 돌려준다.
   */
  function fetchSiteStatus() {
    var L = liteLogic();
    function parse(raw) {
      if (L && typeof L.parseSiteStatus === 'function') return L.parseSiteStatus(raw);
      return siteStatusFallback();
    }
    function viaSdk() {
      return loadSdk().then(function (f) {
        return f.db.collection(SITE_CONFIG_COLLECTION).doc(SITE_STATUS_DOC).get().then(function (snap) {
          var raw = (snap && snap.exists) ? ((snap.data && snap.data()) || {}) : null;
          return parse(raw);
        });
      });
    }
    function viaRest() {
      if (typeof global.fetch !== 'function') return Promise.reject(makeError('sdk-load-failed', 'fetch 를 쓸 수 없어요.'));
      return global.fetch(siteStatusRestUrl(), { method: 'GET', cache: 'no-store' }).then(function (res) {
        if (!res || !res.ok) return siteStatusFallback();
        return res.json().then(function (json) {
          var raw = parseSiteStatusRest(json);
          return raw ? parse(raw) : siteStatusFallback();
        });
      });
    }
    var sdkAlreadyThere = !!(fb || (global.firebase && typeof global.firebase.firestore === 'function'));
    var task = sdkAlreadyThere ? viaSdk() : viaRest();
    return task.catch(function () { return siteStatusFallback(); });
  }

  /**
   * 관리자: 점검 상태 문서를 저장한다 (siteConfig/status · set → 없으면 만들기, 있으면 덮어쓰기).
   * 실제 권한은 Firestore 규칙(allow create, update: if isAdmin())이 서버에서 막는다.
   * status = { maintenance, message, eta, updatedAt?, updatedBy? }
   */
  function setSiteStatus(status) {
    var s = status || {};
    var doc = {
      maintenance: s.maintenance === true,
      message: String(s.message == null ? '' : s.message).trim(),
      eta: String(s.eta == null ? '' : s.eta).trim(),
      updatedAt: s.updatedAt ? String(s.updatedAt).trim() : new Date().toISOString(),
      updatedBy: String(s.updatedBy == null ? '' : s.updatedBy).trim().slice(0, 60)
    };
    return requireUser().then(function () {
      return loadSdk().then(function (f) {
        return f.db.collection(SITE_CONFIG_COLLECTION).doc(SITE_STATUS_DOC).set(doc).then(function () {
          var L = liteLogic();
          return (L && typeof L.parseSiteStatus === 'function') ? L.parseSiteStatus(doc) : doc;
        });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  // ---------------------------------------------------------------- v1.1.5 계정 정지 (accountBans/{uid})

  /**
   * accountBans/{uid} 문서를 읽어 정지 정보를 돌려준다 (규칙: 본인 또는 관리자만 get).
   * 문서가 없거나(404) · 권한(403) · 네트워크 · SDK 오류여도 절대 reject 하지 않고 null(정지 아님)을 돌려준다.
   */
  function fetchAccountBan(uid) {
    var id = String(uid == null ? '' : uid).trim().slice(0, 128);
    if (!id) return Promise.resolve(null);
    var L = liteLogic();
    function parse(raw) {
      if (L && typeof L.parseAccountBan === 'function') return L.parseAccountBan(raw);
      return null;
    }
    function viaSdk(f) {
      return f.db.collection(ACCOUNT_BANS_COLLECTION).doc(id).get().then(function (snap) {
        var raw = (snap && snap.exists) ? ((snap.data && snap.data()) || {}) : null;
        return parse(raw);
      });
    }
    if (fb) return viaSdk(fb).catch(function () { return null; });
    return loadSdk().then(viaSdk).catch(function () { return null; });
  }

  /**
   * 관리자: 계정 정지 문서를 저장한다 (accountBans/{uid} · set → 없으면 만들기, 있으면 덮어쓰기).
   * 실제 권한은 Firestore 규칙(allow create, update, delete: if isAdmin())이 서버에서 막는다.
   * ban = { uid, permanent, bannedUntil, durationKey, reason, bannedAt?, bannedBy? }
   */
  function setAccountBan(ban) {
    var b = ban || {};
    var uid = String(b.uid == null ? '' : b.uid).trim().slice(0, 128);
    if (!uid) return Promise.reject(makeError('invalid-argument', '정지할 계정을 찾을 수 없어요.'));
    var permanent = b.permanent === true;
    var doc = {
      uid: uid,
      permanent: permanent,
      bannedUntil: permanent ? '' : String(b.bannedUntil == null ? '' : b.bannedUntil).trim(),
      durationKey: String(b.durationKey == null ? '' : b.durationKey).trim(),
      reason: String(b.reason == null ? '' : b.reason).trim().slice(0, 300),
      bannedAt: b.bannedAt ? String(b.bannedAt).trim() : new Date().toISOString(),
      bannedBy: String(b.bannedBy == null ? '' : b.bannedBy).trim().slice(0, 60)
    };
    return requireUser().then(function () {
      return loadSdk().then(function (f) {
        return f.db.collection(ACCOUNT_BANS_COLLECTION).doc(uid).set(doc).then(function () {
          var L = liteLogic();
          var parsed = (L && typeof L.parseAccountBan === 'function') ? L.parseAccountBan(doc) : null;
          return parsed || doc;
        });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 관리자: 계정 정지를 해제한다 (accountBans/{uid} 삭제 · 규칙상 관리자만). */
  function clearAccountBan(uid) {
    var id = String(uid == null ? '' : uid).trim().slice(0, 128);
    if (!id) return Promise.reject(makeError('invalid-argument', '정지 해제할 계정을 찾을 수 없어요.'));
    return requireUser().then(function () {
      return loadSdk().then(function (f) {
        return f.db.collection(ACCOUNT_BANS_COLLECTION).doc(id).delete().then(function () { return true; });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /**
   * v1.1.5: 정지된 계정이 커뮤니티 쓰기 · 공개 활동을 시도하면 막는다 (클라우드 함수 초입 방어).
   *   · 관리자는 면제 · 정지 문서가 없거나 읽지 못하면 통과(null)
   *   · 활성 정지면 code 'account-banned' + 기간 · 사유가 들어간 안내 문구로 reject
   */
  function assertNotBanned(user) {
    function check(u) {
      if (!u || !u.uid) return null;
      if (isAdminEmailInput((u.email) || '')) return null;
      return fetchAccountBan(u.uid).then(function (ban) {
        var L = liteLogic();
        var active = (ban && L && typeof L.isBanActive === 'function') ? L.isBanActive(ban) : (ban && ban.permanent === true);
        if (active) {
          var msg = (L && typeof L.banNoticeMessage === 'function')
            ? L.banNoticeMessage(ban)
            : '커뮤니티 이용이 정지된 계정이에요. (곡 기록·통계는 계속 이용할 수 있어요.)';
          throw makeError('account-banned', msg);
        }
        return null;
      });
    }
    if (user) return Promise.resolve().then(function () { return check(user); });
    return requireUser().then(check);
  }

  // ---------------------------------------------------------------- v1.1.6 레거시 전화번호 해시 삭제 (phoneIndex/{phoneHash}) — 신규 가입에서는 쓰지 않는다

  /** REST phoneIndex/{phoneHash} 주소 (삭제는 로그인 토큰 필요 — 규칙: 본인 uid 또는 관리자만 delete 허용) */
  function phoneIndexRestUrl(hash) {
    return 'https://firestore.googleapis.com/v1/projects/' + FIREBASE_CONFIG.projectId + '/databases/(default)/documents/' +
      PHONE_INDEX_COLLECTION + '/' + encodeURIComponent(hash) + '?key=' + FIREBASE_CONFIG.apiKey;
  }

  /**
   * v1.1.6 기존 전화번호 해시 기록 삭제 — DELETE phoneIndex/{phoneHash} (본인 확인은 Firestore 규칙이 서버에서 판단)
   *   · 성공(200/204) → { ok:true, status, result:'deleted' }
   *   · 404 → { ok:false, status:404, result:'not-found' }  (저장된 해시 기록 없음)
   *   · 403 → { ok:false, status:403, result:'forbidden' }  (다른 계정 소유 — 규칙이 거부)
   *   · 그 밖의 오류 · 네트워크 실패 → { ok:false, status, result:'error' }
   *   전화번호 원문은 여기로 오지 않는다 — 호출자가 계산한 64자 해시만 받는다.
   */
  function deleteLegacyPhoneIndex(hash) {
    var h = String(hash == null ? '' : hash).trim().toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(h)) return Promise.reject(makeError('invalid-phone', '올바른 휴대폰 번호를 입력해 주세요. (예: 010-1234-5678)'));
    return loadSdk().then(function (f) {
      var user = f && f.auth && f.auth.currentUser;
      if (!user) return Promise.reject(makeError('legacy-phone-login-required', '로그인한 뒤 다시 시도해 주세요.'));
      var tokenTask = typeof user.getIdToken === 'function' ? Promise.resolve(user.getIdToken()) : Promise.resolve('');
      return tokenTask.then(function (token) {
        if (typeof global.fetch !== 'function') return { ok: false, status: 0, result: 'error', hash: h };
        var opts = { method: 'DELETE', cache: 'no-store', headers: {} };
        if (token) opts.headers.Authorization = 'Bearer ' + token;
        return global.fetch(phoneIndexRestUrl(h), opts).then(function (res) {
          var status = res && typeof res.status === 'number' ? res.status : 0;
          if (status === 200 || status === 204) return { ok: true, status: status, result: 'deleted', hash: h };
          if (status === 404) return { ok: false, status: status, result: 'not-found', hash: h };
          if (status === 403) return { ok: false, status: status, result: 'forbidden', hash: h };
          return { ok: false, status: status, result: 'error', hash: h };
        }, function () {
          return { ok: false, status: 0, result: 'error', hash: h };
        });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  // ---------------------------------------------------------------- 상태

  function isOnline() {
    try { return global.navigator ? global.navigator.onLine !== false : true; } catch (e) { return true; }
  }

  function isSdkReady() {
    return !!fb;
  }

  global.SekaiCloud = {
    FIREBASE_CONFIG: FIREBASE_CONFIG,
    SDK_VERSION: SDK_VERSION,
    META_KEY: META_KEY,
    TAB_SESSION_KEY: TAB_SESSION_KEY,
    COLLECTION: COLLECTION,
    POSTS_COLLECTION: POSTS_COLLECTION,
    EMAIL_DOMAIN: EMAIL_DOMAIN,
    ADMIN_EMAIL: ADMIN_EMAIL,
    ACCOUNT_INDEX_COLLECTION: ACCOUNT_INDEX_COLLECTION,
    ACCOUNT_RECOVERY_COLLECTION: ACCOUNT_RECOVERY_COLLECTION,
    INQUIRIES_COLLECTION: INQUIRIES_COLLECTION,
    REPORTS_COLLECTION: REPORTS_COLLECTION,
    SITE_CONFIG_COLLECTION: SITE_CONFIG_COLLECTION,
    SITE_STATUS_DOC: SITE_STATUS_DOC,
    ACCOUNT_BANS_COLLECTION: ACCOUNT_BANS_COLLECTION,
    PHONE_INDEX_COLLECTION: PHONE_INDEX_COLLECTION,
    USER_CODE_INDEX_COLLECTION: USER_CODE_INDEX_COLLECTION,
    syncUserCodeIndex: syncUserCodeIndex,
    fetchAccountBan: fetchAccountBan,
    setAccountBan: setAccountBan,
    clearAccountBan: clearAccountBan,
    deleteLegacyPhoneIndex: deleteLegacyPhoneIndex,
    fetchSiteStatus: fetchSiteStatus,
    setSiteStatus: setSiteStatus,
    loadSdk: loadSdk,
    currentUser: currentUser,
    isAdmin: isAdmin,
    onAuthChange: onAuthChange,
    onAccountDataChange: onAccountDataChange,
    lookupAccountIndex: lookupAccountIndex,
    signUp: signUp,
    signIn: signIn,
    completeAdminPasskey: completeAdminPasskey,
    cancelAdminSignIn: cancelAdminSignIn,
    requestPasswordReset: requestPasswordReset,
    signOut: signOut,
    refreshAuthState: refreshAuthState,
    getMeta: getMeta,
    patchMeta: patchMeta,
    publish: publish,
    setPublic: setPublic,
    fetchByCode: fetchByCode,
    fetchPublicProfile: fetchPublicProfile,
    fetchPublicList: fetchPublicList,
    fetchPublicProfiles: fetchPublicProfiles,
    fetchMyProfile: fetchMyProfile,
    deleteMyShare: deleteMyShare,
    fetchPosts: fetchPosts,
    createPost: createPost,
    updatePost: updatePost,
    deletePost: deletePost,
    adminDeleteProfile: adminDeleteProfile,
    createInquiry: createInquiry,
    fetchInquiries: fetchInquiries,
    fetchMyInquiries: fetchMyInquiries,
    updateInquiry: updateInquiry,
    deleteInquiry: deleteInquiry,
    createReport: createReport,
    fetchReports: fetchReports,
    updateReport: updateReport,
    deleteReport: deleteReport,
    fetchMyLike: fetchMyLike,
    togglePostLike: togglePostLike,
    fetchComments: fetchComments,
    addComment: addComment,
    deleteComment: deleteComment,
    friendlyError: friendlyError,
    isOnline: isOnline,
    isSdkReady: isSdkReady
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

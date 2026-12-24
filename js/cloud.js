/*!
 * 세카이 레코드 — Firebase 실시간 공유 (프로필 · 채보 기록)
 *
 * - Firebase v10 compat SDK 를 필요할 때만 공식 gstatic CDN 에서 불러온다.
 *   (인터넷이 없거나 CDN 에 닿지 않아도 앱은 기록 저장 · 통계 · 설정이 그대로 동작한다.)
 * - 계정: 아이디 + 비밀번호 회원가입 / 로그인 (Firebase Email/Password Auth).
 *   · 아이디는 소문자로 정리한 뒤 `{아이디}@sekai-record.app` 합성 이메일로 바꿔 로그인한다.
 *     (화면에는 아이디만 보여 주고 합성 이메일 도메인은 알리지 않는다. Android 앱과 같은 규칙)
 *   · 로그인 전에도 기록은 이 기기에 그대로 저장되고 모든 기능을 쓸 수 있다.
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
  var COLLECTION = 'profiles';
  var POSTS_COLLECTION = 'posts';
  var COMMENTS_SUB = 'comments';
  var LIKES_SUB = 'likes';
  var PUBLIC_LIST_FETCH = 50; // 공개 목록은 넉넉히 받아 클라이언트에서 최신순 정렬 (복합 색인 불필요)
  var PUBLIC_LIST_SHOW = 30;

  var EMAIL_DOMAIN = 'sekai-record.app';
  var sdkPromise = null;
  var fb = null; // { app, auth, db, fv }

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
    'invalid-code': '친구 코드는 6자리 영문 대문자 · 숫자예요. (0 · O · 1 · I 는 쓰지 않아요)'
  };

  function friendlyError(err) {
    if (!err) return '알 수 없는 문제가 생겼어요. 잠시 뒤 다시 시도해 주세요.';
    var code = err.code || '';
    if (MESSAGES[code]) return MESSAGES[code];
    if (String(code).indexOf('auth/') === 0) {
      return '로그인하지 못했어요. (' + code + ')\n잠시 뒤 다시 시도해 주세요.';
    }
    return '공유 요청을 처리하지 못했어요. (' + (code || 'network') + ')\n잠시 뒤 다시 시도해 주세요.';
  }

  // ---------------------------------------------------------------- 로컬 공유 설정 (localStorage)

  function defaultMeta() {
    return { shareCode: '', shared: false, isPublic: false, lastSyncedAt: 0, uid: '', username: '' };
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

  /** 현재 로그인한 계정 { uid, username } 또는 null. (세션 확인 전에는 로컬 메타의 마지막 로그인을 쓴다) */
  function currentUser() {
    var m = getMeta();
    if (fb && fb.auth && fb.auth.currentUser) {
      var u = fb.auth.currentUser;
      return { uid: u.uid || '', username: usernameFromEmail(u.email) || m.username || '' };
    }
    if (m.uid && m.username) return { uid: m.uid, username: m.username };
    return null;
  }

  /** 로그인 상태를 메타에 반영한다. 다른 계정으로 바뀌면 공유 메타를 비운다. */
  function applyAccountMeta(user, username) {
    var m = getMeta();
    var uid = (user && user.uid) || '';
    var uname = usernameFromEmail(user && user.email) || username || '';
    var patch = { uid: uid, username: uname };
    if (m.uid && uid && m.uid !== uid) {
      patch.shareCode = '';
      patch.shared = false;
      patch.isPublic = false;
      patch.lastSyncedAt = 0;
    }
    patchMeta(patch);
    return { uid: uid, username: uname };
  }

  /** 회원가입: auth.createUserWithEmailAndPassword('{아이디}@sekai-record.app', 비밀번호) */
  function signUp(username, password) {
    var uname = normalizeUsernameInput(username);
    if (!isValidUsernameInput(uname)) return Promise.reject(makeError('invalid-username', '아이디 형식이 올바르지 않아요.'));
    if (!isValidPasswordInput(password)) return Promise.reject(makeError('weak-password', '비밀번호는 6자 이상으로 입력해 주세요.'));
    var email = usernameToEmail(uname);
    return loadSdk().then(function (f) {
      return f.auth.createUserWithEmailAndPassword(email, password).then(function (cred) {
        var user = (cred && cred.user) || f.auth.currentUser;
        return applyAccountMeta(user, uname);
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 로그인: auth.signInWithEmailAndPassword('{아이디}@sekai-record.app', 비밀번호) */
  function signIn(username, password) {
    var uname = normalizeUsernameInput(username);
    if (!isValidUsernameInput(uname)) return Promise.reject(makeError('invalid-username', '아이디 형식이 올바르지 않아요.'));
    if (!isValidPasswordInput(password)) return Promise.reject(makeError('weak-password', '비밀번호는 6자 이상으로 입력해 주세요.'));
    var email = usernameToEmail(uname);
    return loadSdk().then(function (f) {
      return f.auth.signInWithEmailAndPassword(email, password).then(function (cred) {
        var user = (cred && cred.user) || f.auth.currentUser;
        return applyAccountMeta(user, uname);
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 로그아웃: auth.signOut(). 기기의 기록은 그대로, 공유 메타만 비운다. */
  function signOut() {
    return loadSdk().then(function (f) {
      return f.auth.signOut();
    }).then(function () {
      patchMeta({ uid: '', username: '', shareCode: '', shared: false, isPublic: false, lastSyncedAt: 0 });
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
      var u = f.auth.currentUser;
      if (u) return applyAccountMeta(u, m.username);
      patchMeta({ uid: '', username: '', shareCode: '', shared: false, isPublic: false, lastSyncedAt: 0 });
      return null;
    }).catch(function () {
      return currentUser();
    });
  }

  /** 로그인한 계정이 있어야 진행한다 (Firestore 쓰기 · 내 기록 읽기). */
  function requireUser() {
    return loadSdk().then(function (f) {
      var u = f.auth.currentUser;
      if (u) return u;
      // 페이지를 새로 열었을 때 저장된 로그인 세션이 복원될 때까지 잠깐 기다린다.
      if (typeof f.auth.authStateReady === 'function') {
        return f.auth.authStateReady().then(function () {
          var u2 = f.auth.currentUser;
          if (!u2) throw makeError('auth/not-signed-in', '로그인이 필요해요.');
          return u2;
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
    return loadSdk().then(function (f) {
      return requireUser().then(function (user) {
        var uid = user.uid;
        var meta = getMeta();
        var code = L.normalizeShareCode(opts.shareCode || meta.shareCode || '');
        var isPublic = opts.isPublic == null ? (meta.shared ? meta.isPublic : true) : !!opts.isPublic;
        var codePromise = L.isValidShareCode(code) ? Promise.resolve(code) : generateUniqueCode(f);
        return codePromise.then(function (finalCode) {
          var profile = L.buildSharedProfile(data, {
            username: usernameFromEmail(user.email) || meta.username || '',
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
            return { profile: profile, meta: saved };
          });
        });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 공개 여부만 바꾼다. 아직 올린 적이 없으면 로컬 설정만 바꾼다. */
  function setPublic(data, isPublic) {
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

  /** 공개(isPublic) 프로필 목록: 최신 동기화순 최대 30명. */
  function fetchPublicList() {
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
          return out.slice(0, PUBLIC_LIST_SHOW);
        });
    }).catch(function (err) {
      throw normalizeError(err);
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
    return requireUser().then(function (user) {
      return fb.db.collection(COLLECTION).doc(user.uid).delete();
    }).then(function () {
      return patchMeta({ shareCode: '', shared: false, isPublic: false, lastSyncedAt: 0 });
    }).catch(function (err) {
      var n = normalizeError(err);
      if (n.code === 'not-found') {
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

  /** 새 게시글을 만든다. doc 은 logic.buildPostDoc 이 만든 문서 그대로여야 한다. */
  function createPost(doc) {
    return requireUser().then(function () {
      return fb.db.collection(POSTS_COLLECTION).add(doc).then(function (ref) {
        var id = (ref && ref.id) ? String(ref.id) : '';
        return Object.assign({}, doc, { id: id });
      });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 게시글의 일부 필드(예: eventRun · updatedAt)를 바꾼다. 본인 글만 규칙이 허용한다. */
  function updatePost(postId, patch) {
    return requireUser().then(function () {
      return postRef(fb, postId).update(patch || {}).then(function () { return true; });
    }).catch(function (err) {
      throw normalizeError(err);
    });
  }

  /** 게시글을 지운다 (본인 글만 규칙이 허용한다). */
  function deletePost(postId) {
    return requireUser().then(function () {
      return postRef(fb, postId).delete().then(function () { return true; });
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

  /** 댓글을 추가하고 commentCount 를 +1 한다. 실패하면 댓글 문서를 되돌린다. */
  function addComment(postId, doc) {
    return requireUser().then(function () {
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
    COLLECTION: COLLECTION,
    POSTS_COLLECTION: POSTS_COLLECTION,
    EMAIL_DOMAIN: EMAIL_DOMAIN,
    loadSdk: loadSdk,
    currentUser: currentUser,
    signUp: signUp,
    signIn: signIn,
    signOut: signOut,
    refreshAuthState: refreshAuthState,
    getMeta: getMeta,
    patchMeta: patchMeta,
    publish: publish,
    setPublic: setPublic,
    fetchByCode: fetchByCode,
    fetchPublicList: fetchPublicList,
    fetchMyProfile: fetchMyProfile,
    deleteMyShare: deleteMyShare,
    fetchPosts: fetchPosts,
    createPost: createPost,
    updatePost: updatePost,
    deletePost: deletePost,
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

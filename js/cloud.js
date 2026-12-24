/*!
 * 세카이 레코드 — Firebase 실시간 공유 (프로필 · 채보 기록)
 *
 * - Firebase v10 compat SDK 를 필요할 때만 공식 gstatic CDN 에서 불러온다.
 *   (인터넷이 없거나 CDN 에 닿지 않아도 앱은 기록 저장 · 통계 · 설정이 그대로 동작한다.)
 * - "공개하기 / 최신 기록 올리기"를 누를 때 Firebase 익명 로그인(signInAnonymously)으로
 *   조용히 로그인한다. 이메일 · 비밀번호 입력은 없다.
 * - Firestore 컬렉션: profiles/{uid}
 *   { uid, shareCode, nickname, rank, favoriteUnit, favoriteCharacter, bio, isPublic,
 *     stats { totalSongs, recordedCharts, clearCount, fcCount, apCount },
 *     recentPlays[10], records[<=400], schemaVersion, updatedAt(ISO) }
 * - 보안은 Firestore 보안 규칙(firestore.rules)으로 한다.
 *   · 읽기: isPublic == true 이거나 본인일 때만
 *   · 쓰기: 본인(익명 로그인 포함)만
 *
 * Firebase 웹 apiKey 는 서버 비밀값이 아니라 공개 클라이언트 식별자다.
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
  var PUBLIC_LIST_FETCH = 50; // 공개 목록은 넉넉히 받아 클라이언트에서 최신순 정렬 (복합 색인 불필요)
  var PUBLIC_LIST_SHOW = 30;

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
    'auth/operation-not-allowed': 'Firebase 콘솔에서 익명 로그인(Anonymous)이 아직 꺼져 있어요.\nFirebase Console → Authentication → Sign-in method 에서 "익명(Anonymous)"을 사용 설정하면 바로 공유할 수 있어요.',
    'auth/admin-restricted-operation': 'Firebase 콘솔에서 익명 로그인(Anonymous)이 아직 꺼져 있어요.\nFirebase Console → Authentication → Sign-in method 에서 "익명(Anonymous)"을 사용 설정하면 바로 공유할 수 있어요.',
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
    return { shareCode: '', shared: false, isPublic: false, lastSyncedAt: 0, uid: '' };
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

  function ensureAuth() {
    return loadSdk().then(function (f) {
      if (f.auth.currentUser) return f.auth.currentUser;
      return f.auth.signInAnonymously().then(function (cred) {
        return cred && cred.user ? cred.user : f.auth.currentUser;
      });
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
      return ensureAuth().then(function (user) {
        var uid = user.uid;
        var meta = getMeta();
        var code = L.normalizeShareCode(opts.shareCode || meta.shareCode || '');
        var isPublic = opts.isPublic == null ? (meta.shared ? meta.isPublic : true) : !!opts.isPublic;
        var codePromise = L.isValidShareCode(code) ? Promise.resolve(code) : generateUniqueCode(f);
        return codePromise.then(function (finalCode) {
          var profile = L.buildSharedProfile(data, {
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

  /** 클라우드에 올린 내 공유 데이터(profiles/{uid})를 지운다. 이 기기의 기록은 그대로. */
  function deleteMyShare() {
    var meta = getMeta();
    return ensureAuth().then(function (user) {
      var uid = meta.uid || user.uid;
      return fb.db.collection(COLLECTION).doc(uid).delete();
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
    loadSdk: loadSdk,
    ensureAuth: ensureAuth,
    getMeta: getMeta,
    patchMeta: patchMeta,
    publish: publish,
    setPublic: setPublic,
    fetchByCode: fetchByCode,
    fetchPublicList: fetchPublicList,
    deleteMyShare: deleteMyShare,
    friendlyError: friendlyError,
    isOnline: isOnline,
    isSdkReady: isSdkReady
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

/*!
 * 세카이 레코드 — Service Worker (오프라인 지원 + 항상 최신 우선)
 *
 * 모든 경로를 self.location 기준 상대 경로로 풀기 때문에
 * https://<계정>.github.io/sekai-record-web/ 같은 하위 경로에서도 그대로 동작한다.
 * v1.1 부터 페이지(index.html)와 앱 셸(JS · CSS · 아이콘 · 데이터)은 네트워크 우선(실패 시 캐시)이라
 * 새 버전을 올린 뒤에는 새로고침 한 번이면 바로 최신 버전이 뜬다. (오프라인에선 캐시로 그대로 동작)
 * Firebase 실시간 공유 통신은 캐시하지 않고 그대로 통과시킨다 (js/cloud.js).
 */
const VERSION = 'v1.2.3';
const CACHE_PREFIX = 'sekai-record-';
const CACHE_NAME = CACHE_PREFIX + VERSION;

const resolve = (path) => new URL(path, self.location.href).href;
const SCOPE_URL = new URL(self.registration.scope);
const INDEX_URL = resolve('./index.html');
const ROOT_URL = resolve('./');
const CATALOG_URL = resolve('./data/songs_kr.json');
const JP_CATALOG_URL = resolve('./data/songs_jp.json');

const ASSETS = [
  './',
  './index.html',
  './css/app.css',
  './js/logic.js',
  './js/cloud.js',
  './js/app.js',
  './manifest.json',
  './data/songs_kr.json',
  './data/songs_jp.json',
  './data/future_kr.json',
  './data/constants.json',
  './data/jackets.json',
  './data/song_meta.json',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
].map(resolve);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.indexOf(CACHE_PREFIX) === 0 && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

/** 네트워크에서 최신을 받아 온다 (브라우저 HTTP 캐시에 묵은 사본이 있어도 서버에 다시 확인). */
function fetchFresh(url) {
  return fetch(new Request(url, { cache: 'no-cache', credentials: 'same-origin' }));
}

function putCache(req, res) {
  if (!res || !res.ok) return;
  const copy = res.clone();
  caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Firebase(익명 로그인 · Firestore) 와 gstatic SDK 요청은 절대 캐시하지 않고 그대로 네트워크로 보낸다.
  // (같은 출처가 아니라 아래 origin 검사에서도 그냥 빠져나간다 — 명시적으로 한 번 더 적어 둔다.)
  if (url.hostname === 'firestore.googleapis.com' || url.hostname === 'identitytoolkit.googleapis.com' ||
      url.hostname === 'securetoken.googleapis.com' || url.hostname === 'www.gstatic.com') {
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf(SCOPE_URL.pathname) !== 0) return; // 이 앱의 범위(scope) 밖

  // 1) 페이지 이동(HTML): 네트워크 우선(최신 index.html) → 실패(오프라인)하면 캐시된 index.html
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetchFresh(req.url);
        if (fresh && fresh.ok) {
          putCache(INDEX_URL, fresh);
          return fresh;
        }
        const cached = await caches.match(INDEX_URL) || await caches.match(ROOT_URL);
        if (cached) return cached;
        return fresh || Response.error();
      } catch (e) {
        const cached = await caches.match(INDEX_URL) || await caches.match(ROOT_URL);
        if (cached) return cached;
        return Response.error();
      }
    })());
    return;
  }

  // 2) 전곡 DB(한섭 songs_kr.json · 일섭 추가 곡 songs_jp.json): 온라인이면 최신을 받아 캐시에 갱신, 오프라인이면 캐시 사용
  if (url.href === CATALOG_URL || url.href === JP_CATALOG_URL) {
    const cacheUrl = url.href;
    event.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res && res.ok) {
          putCache(cacheUrl, res);
          return res;
        }
        throw new Error('catalog http ' + (res ? res.status : 'error'));
      } catch (e) {
        const cached = await caches.match(cacheUrl);
        if (cached) return cached;
        return Response.error();
      }
    })());
    return;
  }

  // 3) 그 밖의 앱 셸(CSS · JS · 아이콘 · manifest · 상수/자켓/메타 JSON):
  //    네트워크 우선(최신 버전 반영) → 실패(오프라인)하면 캐시
  event.respondWith((async () => {
    try {
      const res = await fetchFresh(req.url);
      if (res && res.ok && res.type === 'basic') {
        putCache(req, res);
        return res;
      }
      const cached = await caches.match(req, { ignoreSearch: true });
      if (cached) return cached;
      return res;
    } catch (e) {
      const cached = await caches.match(req, { ignoreSearch: true });
      if (cached) return cached;
      return Response.error();
    }
  })());
});

// 페이지에서 새 버전을 바로 쓰고 싶을 때 보내는 메시지 (선택 기능)
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

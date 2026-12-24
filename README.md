# ⭐ 세카이 레코드 — 웹앱(PWA) 버전 (v1.2.1)

**프로젝트 세카이(Project Sekai)** 한섭 전곡 채보 기록을 정리하는 **오프라인 지원 웹앱(PWA)** 입니다.
Android 앱 **세카이 레코드 v1.1** 의 데이터(`songs_kr.json` — 654곡 · 3,389채보)와 기능을 그대로 옮겨 왔으며,
**iPhone · iPad(Safari → 홈 화면에 추가), Android, PC** 어디서든 앱처럼 설치해서 쓸 수 있습니다.

- 모든 경로가 **상대 경로(`./`)** 라서 GitHub Pages 하위 경로(`https://<아이디>.github.io/sekai-record-web/`)에서도 그대로 동작합니다.
- **빌드 도구가 필요 없습니다.** 순수 HTML · CSS · ES6 JavaScript 라서 저장소에 올리면 끝입니다.
- **이벤트 순위 · 크리스탈/가챠 기능은 없습니다.** 하단 탭은 **곡 기록 · 통계 · 친구 · 설정** 4개입니다.
- 기록은 기본적으로 **이 브라우저(기기)의 localStorage** 에만 저장됩니다. 친구 탭에서 아이디로 로그인한 뒤 **"내 기록 올리기 (동기화)"** 를 누른 경우에만 내 프로필과 기록이 클라우드(Firebase)에 올라가고, 언제든 **"내 공유 데이터 삭제"** 로 지울 수 있습니다.
- 게임의 이미지 · 앨범 아트 · 음원은 포함하지 않았습니다. 아이콘도 직접 그린 오리지널 그래픽입니다.

---

## 폴더 구조

```
sekai-record-pwa/
├── index.html                 앱 껍데기 (iOS 메타 태그 · manifest 연결 · 하단 4탭)
├── manifest.json              PWA 매니페스트 (standalone · #0D1B2A · 상대 경로)
├── sw.js                      Service Worker (정적 자산 + songs_kr.json 오프라인 캐시, v1.2.1)
├── firestore.rules            Firestore 보안 규칙 (Firebase 콘솔에 붙여넣는 용도)
├── css/app.css                스타일 (유닛 테마 · 다크/라이트 · 안전 영역 · 친구 화면)
├── js/logic.js                공용 로직 (Android v1.1 의 Models/SekaiLogic/CatalogSync/Repository 이식 + 공유 프로필 변환)
├── js/cloud.js                Firebase 실시간 공유 (아이디/비밀번호 로그인 · 친구 코드 · Firestore 읽기/쓰기 · 오프라인 폴백)
├── js/app.js                  화면 · 동작 (곡 기록 · 통계 · 친구 · 설정)
├── data/songs_kr.json         한섭 전곡 DB 654곡 · 3,389채보 (Android v1.1 과 동일 파일)
├── icons/
│   ├── apple-touch-icon.png   180×180 (iOS 홈 화면 아이콘)
│   ├── icon-192.png           192×192
│   └── icon-512.png           512×512
└── README.md
```

### 4. 계정 · 친구 (실시간 공유) — v1.2.1 회원가입 / 로그인
- **계정 (아이디 + 비밀번호)**: 친구 탭 맨 위 **"내 계정 / 공유"** 카드에서 **로그인 / 회원가입**을 고르고 아이디·비밀번호로 로그인합니다.
  - 아이디는 앞뒤 공백을 지우고 소문자로 맞춘 뒤 `영문 소문자 · 숫자 · _ . -` 3~20자.
  - 내부적으로는 `{아이디}@sekai-record.app` 합성 이메일로 Firebase **Email/Password** 로그인을 합니다. 화면에는 아이디만 보여 주며, Android 앱과 같은 규칙이라 **같은 계정으로 기록을 주고받습니다**.
  - 비밀번호는 6자 이상. **로그인하지 않아도 기록은 이 기기에 그대로 저장되고 모든 기능을 쓸 수 있습니다.**
  - 로그인하면 **`@아이디 로그인 중`** 과 **로그아웃** 이 보입니다.
- **내 기록 올리기 (동기화)**: 로그인 후 누르면 내 프로필과 기록한 채보를 `profiles/{uid}` 에 올리고, 처음에는 6자리 **친구 코드**(0·O·1·I 를 뺀 대문자·숫자, 1탭 복사 + `?friend=CODE` 링크 공유)를 만듭니다.
  **"전체 공개 목록에 표시" 토글**, **"내 공유 데이터 삭제"**, 마지막 동기화 시각.
- **서버 기록 불러오기**: 새 기기에서 같은 아이디로 로그인한 뒤 누르면 서버에 저장된 내 프로필과 채보 기록을 이 기기로 가져와 병합합니다. (Android 앱과 기록을 주고받을 때도 사용)
- **자동 동기화**: 공유 중이면 기록을 저장/삭제할 때 1.5초 뒤 최신 프로필·기록을 클라우드에 올립니다.
- **친구 코드로 찾기**: 6자리 코드를 넣으면 공개된 친구 프로필을 찾아 전체 화면 프로필 모달로 보여 줍니다.
  `?friend=CODE` 링크로 열면 친구 탭이 자동으로 열리고 그 프로필이 바로 뜹니다.
- **공개 프로필 구경**: `전체 공개 목록에 표시`를 켠 사용자 최신순 최대 30명 (아바타 엠블럼 · 닉네임 · 최애 캐릭터 · 랭크 · AP/FC/클리어 · 마지막 업데이트).
- **친구 프로필 상세 모달(읽기 전용)**: 친구 최애 유닛 그라디언트 헤더, AP/FC/클리어 요약 타일, 최근 플레이 10건,
  기록한 곡 목록(곡명·원제 검색 + 난이도·상태 필터, 난이도/상태 배지, 스코어, 정확도, 메모).
- **오프라인 안전**: Firebase SDK 는 필요할 때만 gstatic CDN 에서 불러오고, 인터넷이 없거나 CDN 에 닿지 않아도
  기록 저장 · 검색 · 통계 · 설정은 그대로 동작합니다. Service Worker 는 Firebase 통신을 캐시하지 않습니다.
- **올라가는 데이터**: `profiles/{uid}` 문서 1개 — 프로필, 요약 통계, 최근 플레이 10건, 사용자가 직접 기록한 채보만(최대 400건, 카탈로그 기본값 제외).
  공개를 끄면(`isPublic: false`) 본인만 볼 수 있고, 삭제하면 문서가 바로 지워집니다.

---

## Firebase 설정 (친구 공유 켜기)

Firebase 프로젝트 **`sekai-record`** 의 웹 설정 값은 `js/cloud.js` 에 이미 들어 있습니다.
(`apiKey` 는 서버 비밀값이 아니라 공개 클라이언트 식별자이며, 보안은 아래 **Firestore 규칙**으로 합니다.)

1. [Firebase Console](https://console.firebase.google.com/) → 프로젝트 `sekai-record`
2. **빌드 → Authentication → 시작하기 → Sign-in method → 이메일/비밀번호** 를 **사용 설정**
   (이걸 켜야 회원가입 · 로그인이 동작합니다. 끄혀 있으면 앱이 한국어로 안내합니다.)
3. **빌드 → Firestore Database → 데이터베이스 만들기** (프로덕션 모드 · 리전 예: `asia-northeast3`)
4. Firestore **규칙** 탭에 저장소 루트의 **`firestore.rules`** 내용을 그대로 붙여넣고 **게시**
5. 끝! 앱의 **친구** 탭에서 회원가입 → "내 기록 올리기 (동기화)"를 누르면 친구 코드가 만들어지고 공개 목록에 나타납니다.

### Firestore 보안 규칙 (`firestore.rules`)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /profiles/{userId} {
      // 공개(isPublic == true) 프로필은 누구나 읽기, 본인은 항상 자기 문서 읽기
      allow read: if resource.data.isPublic == true
                  || (request.auth != null && request.auth.uid == userId);
      // 만들기 · 수정: 본인(로그인한 계정)만, 정해진 형식만
      allow create, update: if request.auth != null
                            && request.auth.uid == userId
                            && request.resource.data.uid == userId
                            && request.resource.data.shareCode is string
                            && request.resource.data.shareCode.size() == 6
                            && request.resource.data.nickname is string
                            && request.resource.data.nickname.size() <= 20
                            && request.resource.data.bio is string
                            && request.resource.data.bio.size() <= 200
                            && request.resource.data.rank is number
                            && request.resource.data.favoriteUnit is string
                            && request.resource.data.isPublic is bool
                            && request.resource.data.stats is map
                            && request.resource.data.recentPlays is list
                            && request.resource.data.recentPlays.size() <= 10
                            && request.resource.data.records is list
                            && request.resource.data.records.size() <= 500
                            && request.resource.data.updatedAt is string;
      // 삭제: 본인만
      allow delete: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

- 공개 목록과 친구 코드 검색은 모두 `where('isPublic', '==', true)` 조건을 붙인 쿼리라서 위 규칙과 정확히 맞물립니다. (복합 색인 불필요)
- "전체 공개 목록에 표시"를 끄면 문서는 본인만 볼 수 있고, 목록·코드 검색에서도 보이지 않습니다.
- 계정은 아이디 + 비밀번호(내부적으로 합성 이메일)로 로그인하므로, 기기를 바꿔도 같은 아이디·비밀번호로 로그인한 뒤 **"서버 기록 불러오기"** 로 저장된 기록을 가져올 수 있습니다.
- Firebase Console 의 Authentication → Users 에서 확인되는 이메일은 `{아이디}@sekai-record.app` 형태의 합성 이메일입니다. (화면에는 아이디만 보입니다)

---

## 주요 기능 (Android v1.1 과 동일)

### 1. 곡 기록
- 첫 실행 때 **한섭 전곡 654곡 · 3,389채보**가 자동으로 들어옵니다. 업데이트된 DB는 `catalogVersion` 기준으로
  **비파괴 병합**(내가 적은 클리어 · 스코어 · 판정 · 메모 · 즐겨찾기는 유지) 됩니다.
- 한국어 공식 제목 아래에 원제(`altTitle`)가 작게 표시되고, 검색은 **제목 · 원제 · 아티스트** 모두에서 찾습니다.
- 필터: **유닛**(Leo/need · MMJ · VBS · 원더쇼 · 니고 · 버추얼 싱어 · 기타) / **난이도**(EASY~APPEND) /
  **상태**(미클리어 · 클리어 · FC · AP) / **★ 즐겨찾기만** / **레벨 범위** / **정렬**(최근 수정순 · 등록순 · 이름순 · 높은 레벨순)
- 곡 정보 수정: 곡명(한국어로 자유롭게 수정 가능) · 다른 이름/원제 · 아티스트 · 유닛 · 즐겨찾기
  (한섭 전곡 DB 654곡이 기본으로 들어 있어 곡 추가 · 곡 삭제 메뉴는 없습니다 — 곡을 지우지 않아도 난이도별 **기록 삭제**로 기록만 지울 수 있습니다)
- 곡 상세 모달 → 난이도별 기록 모달: **레벨(1–40) · 상태 · 스코어 · 판정 5종**(PERFECT/GREAT/GOOD/BAD/MISS)
  → 즉시 **계산 정확도** `(PERFECT×3 + GREAT×2 + GOOD×1) ÷ (전체 판정×3) × 100` 표시 · 메모 · 기록 삭제
  저장하면 **최근 기록 타임라인(playLogs)** 에 한 줄이 쌓입니다.
- 654곡은 **48곡씩 나눠 그리고**(스크롤 시 자동으로 이어서 로드 + "더 보기" 버튼), 검색은 디바운스되어 모바일에서도 부드럽습니다.

### 2. 통계
- 요약 카드: 총 등록 곡 · 기록된 채보 · **클리어 / FC(AP 포함) / AP** 카운트와 비율
- **난이도별**(EASY~APPEND) · **레벨별**(`Lv 1–20`, `21–25`, `26–28`, `29–30`, `31+`) · **유닛별** 누적 막대(AP·FC·클리어·미클리어)
- **최근 기록 타임라인**: playLogs 최신 12건 (난이도 · 곡명 · 상태 · 스코어 · 계산 정확도 · 상대 시간 · 메모)

### 3. 설정
- **프로필**: 닉네임(기본 `이치카 팬`), 플레이어 랭크, 즐겨찾는 유닛(기본 `Leo/need`), 최애 캐릭터(기본 `호시노 이치카`), 한 줄 메모
  (프로필을 바꾸면 공유 중일 때 자동으로 최신 내용이 올라갑니다)
- **테마**: 유닛 강조 테마 6종(기본 Leo/need 별하늘 블루 `#33AAEE` / `#0D1B2A`), 화면 모드 **시스템 · 다크 · 라이트**(기본 다크)
- **JSON 백업 / 복원**: Android 앱의 `SekaiData` JSON과 **100% 호환**
  - 내보내기(`sekai-record-backup-YYYY-MM-DD.json`) · 클립보드 복사 · 파일에서 복원(검증 + 확인 대화상자)
  - Android 앱에서 내보낸 백업을 그대로 복원할 수 있고, 여기서 내보낸 백업을 Android 앱에서 복원할 수 있습니다.
- **한섭 전곡 DB 다시 동기화** (빠진 곡 · 빈 레벨만 채워 넣기, 내 기록은 유지)
- **문의하기**: `mailto:pjs.852412@gmail.com` — 제목 `[세카이 레코드 문의] {닉네임}`, 본문에 앱·브라우저 버전 정보 자동 입력
- **홈 화면에 추가** 안내(아이폰 Safari · 안드로이드 Chrome · PC), 그리고 "모든 기록은 이 브라우저(기기)에만 저장돼요." 안내
  (친구 탭에서 공개를 켠 경우에만 클라우드에 올라간다는 설명 포함)

---

## GitHub Pages 에 배포하기

1. GitHub 에서 새 저장소를 만듭니다. 예: `sekai-record-web` (공개 Public).
2. 이 폴더(`sekai-record-pwa/`) **안의 파일들을 저장소 루트에** 올립니다. (터미널에서: `git init` → `git add .` → `git commit -m "세카이 레코드 PWA"` → `git push`). 하위 폴더에 넣어도 되지만, 루트에 올리는 것이 가장 간단합니다.
3. 저장소의 **Settings → Pages → Build and deployment** 에서
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` (또는 `master`) / 폴더는 `/ (root)` → **Save**
4. 1~2분 뒤 `https://<내 아이디>.github.io/sekai-record-web/` 으로 열립니다.
   - 하위 경로 안에서도 모든 파일 · Service Worker · manifest 가 상대 경로로 동작합니다. (별도 빌드 워크플로 불필요)
   - 처음 한 번만 열어 두면 Service Worker 가 앱 전체(654곡 DB 포함)를 캐시해서 **오프라인에서도 실행**됩니다.

> ⚠️ Service Worker(오프라인 캐시)는 **HTTPS**(또는 localhost)에서만 동작합니다. GitHub Pages 는 HTTPS 라서 그대로 OK 입니다.

### 로컬에서 미리 보기
```bash
# 이 폴더에서
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000/ 열기
```

---

## 아이폰(iPhone · iPad) Safari 에서 홈 화면에 추가하기

1. **Safari** 로 배포한 주소를 엽니다. (`Chrome` 이 아니라 기본 **Safari** 로 열어야 합니다)
2. 화면 아래(또는 주소창 옆)의 **공유 버튼(□↑)** 을 누릅니다.
3. 목록에서 **홈 화면에 추가** 를 선택하고 **추가** 를 누릅니다.
4. 홈 화면의 **세카이 레코드** 아이콘으로 열면 주소창 없이 전체 화면 앱처럼 실행됩니다. (상태 표시줄 · 홈 바 안전 영역 대응)
5. 한 번 열어 둔 뒤에는 비행기 모드에서도 기록 · 검색 · 통계가 그대로 동작합니다.

- **안드로이드(Chrome)**: 오른쪽 위 ⋮ 메뉴 → **앱 설치** 또는 **홈 화면에 추가**
- **PC(Chrome · Edge)**: 주소창 오른쪽의 설치 아이콘

> 아이폰에서 오프라인으로 쓰려면: 홈 화면 앱을 **한 번 이상 인터넷에 연결된 상태로** 열어 두세요.
> 기록은 아이폰 Safari 의 사이트 데이터에 저장되므로, **홈 화면 앱(standalone) 전용 저장소**에 쌓입니다. 기기를 바꾸거나 사파리 기록을 지우기 전에는 설정의 **JSON 파일로 내보내기** 로 백업해 두세요.

---

## 업데이트할 때 (곡 DB · 앱 내용)

1. `data/songs_kr.json` 을 새 한섭 전곡 DB로 교체합니다. (형식: `[{ "id", "title", "altTitle", "artist", "unit", "difficulties": { "EASY": 8, ... } }, ...]`)
2. `js/logic.js` 의 `CATALOG_VERSION` 을 올립니다. (예: `1` → `2`) → 사용자 앱이 열릴 때 비파괴 병합을 다시 수행합니다.
3. `sw.js` 의 `VERSION` 도 올립니다. (예: `v1.2.0` → `v1.2.1`) → 새 파일을 캐시로 내려받습니다.
4. 커밋 · 푸시하면 끝. (앱을 두 번 열면 새 버전으로 바뀝니다)

---

## 데이터 · 출처

- `data/songs_kr.json`: [Sekai-World/sekai-master-db-kr-diff](https://github.com/Sekai-World/sekai-master-db-kr-diff) (한국 서버 마스터 DB 미러) 기준
  654곡 · 3,389채보, 기준일 2026-12-24 (KST). 텍스트 메타데이터(제목 · 원제 · 아티스트 · 유닛 · 난이도 레벨)만 수록하며
  앨범 아트 · 재킷 · 음원은 포함하지 않습니다.
- 이 앱은 비공식 팬메이드 기록장이며 **프로젝트 세카이** 및 그 권리자는 각 소유자에게 있습니다.
- Android 앱 `세카이 레코드 v1.1` 과 같은 JSON 데이터 구조(`schema: 1`)를 사용합니다.

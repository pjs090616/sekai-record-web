# ⭐ 세카이 레코드 — 웹앱(PWA) 버전 (v1.1.4)

**프로젝트 세카이(Project Sekai)** 한섭 전곡 채보 기록을 정리하는 **오프라인 지원 웹앱(PWA)** 입니다.
Android 앱 **세카이 레코드** 의 데이터(`songs_kr.json` — 654곡 · 3,389채보)와 기능을 그대로 옮겨 왔으며, **v1.4.0 거병 포스(거병 점수 · 문어 점수 · 셐포스 상수)** · **곡 자켓 이미지 · YouTube 링크** · **하코/공모전/원곡 분류** · **일섭 공식 난이도 +(29+)** · **큰 AP/FC/CL 상태 배지** 가 들어 있고, **v1.4.1** 에서 PC(데스크톱) 전용 넓은 레이아웃(좌측 사이드바 · 2열 그리드 · 가운데 다이얼로그)을 추가했고, **v1.4.2** 에서 탭을 **`곡 기록 · 통계 · 커뮤 · 프로필 · 설정`** 으로 정리해 **프로필 탭**(프로필 배너 · 사진 · 편집 · 테마)과 **설정 탭**(계정 · 내 공유 카드 · 데이터 · 문의 · 버전)의 카드를 서로 바꿨습니다. (v1.3.2 커뮤니티 허브 · 계정 탭, v1.3.0 프로필 사진 · 게시판 포함) **v1.5.0** 에서는 **관리자 계정(`pjs_0616`)** 의 글 · 댓글 · 공개 프로필 삭제(빨간 관리자 버튼 · `설정 → 계정` 카드의 `관리자` 배지), **비밀번호 보기/숨기기 눈 버튼**, **회원가입 이메일 입력란(복구용 · 필수)**, **아이디 / 비밀번호 찾기**(비밀번호 재설정 메일 · 아이디 찾기 안내)를 추가했습니다. **v1.5.1** 에서는 **`설정 → 문의하기`** 가 외부 메일 대신 **앱 안의 문의하기 모달**로 열려 바로 접수(`inquiries/{inquiryId}` · 제목 1~60자 · 내용 1~1000자 · 회신처 선택 · 비회원 가능)되고, **관리자 계정(`pjs_0616`)으로 로그인했을 때만** 탭 막대 맨 오른쪽에 **`문의` 탭**이 생겨 전체 · 미처리 · 완료 필터, 완료 처리 ↔ 미처리로 되돌리기, 관리자 메모, 삭제를 할 수 있습니다. **v1.5.2** 에서는 신규 방문(초기) 기본 화면 모드를 **라이트**로 바꿉니다(이미 저장된 사용자의 선택은 그대로 유지). **v1.5.3** 에서는 관리자 전용 **`공지` 카테고리**(관리자 글쓰기 선택지 맨 앞 · `공지` 필터 칩 · 빨간 `공지` 배지)와 **최신 공지 배너**(`게시판 | 공개 프로필` 토글 바로 아래 · 카테고리 필터 칩 위 · 제목을 누르면 그 공지글 상세 모달 열림 · 공지 0건이면 숨김), 그리고 **관리자 2차 비밀번호(패스키)**(관리자 비밀번호 인증 직후 로그인 완료 전에 2차 비밀번호 모달 · 일치 때만 관리자 세션 활성화 · 취소 시 즉시 로그아웃 · 5회 연속 실패 시 자동 로그아웃)가 들어갑니다. 화면의 문의 이메일 주소 문구(`설정 → 문의하기` 카드 · 문의 모달 · 아이디 찾기 안내)는 없앴습니다. **v1.5.4** 에서는 다른 사람에게 보이는 모든 공개 화면(공개 프로필 · 게시글 · 댓글 · 내 공유 카드 · 글쓰기 안내)에서 로그인 **`@아이디`(`@username`)를 숨기고** 닉네임만 보여 줍니다(문의 작성자 표시 이름도 닉네임 → `회원` · `비회원` 순서이며, 신규 프로필 · 글 · 댓글 문서에는 `username` · `authorUsername` 필드를 빈 문자열로 저장합니다 · 본인만 보는 `설정 → 계정` 카드의 `@아이디 로그인 중` 배지만 예외). 로그인 화면에 **`로그인 상태 유지` 체크박스**(기본 체크)를 추가해 체크하면 `LOCAL`(새로고침 · 탭 닫아도 유지), 끄면 `SESSION`(탭 닫으면 자동 로그아웃) Persistence 로 로그인하고, 새로고침 직후에도 로그인(관리자는 2차 비밀번호 통과 상태까지)이 그대로 유지됩니다. 커뮤니티 카테고리 **`친구모집` → `라이브 팟`** 이름 변경과 옛 `친구모집` 글의 `라이브 팟` 표시(하위 호환)도 들어갑니다. 관리자(`pjs_0616`)의 공개 프로필 · 게시글 · 댓글 · 프로필 탭 본인 배너에 **`관리자`** 칭호 배지가 표시됩니다(`isAdmin` · `authorIsAdmin` 불리언으로 저장 · 옛 문서는 `username == pjs_0616` · `공지` 글로 판별 · 로그인 아이디는 화면에 출력하지 않음 — **v1.1** 부터는 닉네임 없이 `관리자` 배지 하나만 표시). **v1.5.5** 에서는 **`통계` 탭 상단에 `요약 | 서열표` 세그먼트 토글**을 추가해, 난이도별 **서열표(상수/티어표)** 를 볼 수 있습니다 — 난이도 필터(**`MASTER`**(기본) · `EXPERT` · `APPEND`), 달성 필터(**전체 · 미달성 · CL · FC · AP** · 칩에 카운트 표시 · 정확히 그 상태인 채보만), 상단 **AP / FC / CL / 달성(AP+FC+CL)** 카운트 타일과 스택 막대, 공식 레벨(일섭 `+` 포함) 구간 헤더(**`Lv.37+` · `Lv.37` · `Lv.36+` · `Lv.36` …** + 상수 범위 + 구간별 `AP · FC · CL · 총` 카운트) 아래 **자켓 타일 그리드**(모바일 4~5열 · PC 8~9열 · 상태 테두리/배지 · 상수 배지 · 미달성은 흐리게), **타일을 누르면 바로 그 곡 · 난이도 기록 입력 모달**이 열려 저장 즉시 서열표 달성 표시가 갱신됩니다. 상수는 AP 상수 우선(없으면 FC 상수)이고, 둘 다 없는 채보는 맨 아래 **`상수 미분류`** 구간에 모읍니다(기존 `요약` 화면은 그대로 · Android v1.5.5 와 같은 규칙). 또 **Service Worker 를 네트워크 우선(navigate · 앱 셸 요청 → 실패 시 캐시 폴백)** 으로 바꿔, 다음 업데이트부터는 **새로고침 한 번**만 하면 최신 버전이 바로 뜹니다(오프라인은 캐시로 동일 동작).
**v1.1** 에서는 전체 버전 이름을 Android v1.1 과 통일하고(기존 v1.5.5 기능 전부 포함), **커뮤니티 게시물 · 공개 프로필 신고하기**(게시물 카드·상세의 오른쪽 위 `신고` 버튼 → 한국 주요 커뮤 표준 체크박스 7종 + 상세 내용 → `reports/{reportId}`, 비회원 가능 · 본인 글·공지 글·본인/관리자 프로필에는 숨김), **관리자 `문의` 탭의 `문의 | 신고` 세그먼트 분리**(미처리 건수 배지 · 신고 카드 · `원본 글 보기`/`프로필 보기` · `글 삭제`/`프로필 삭제` · 완료 처리 ↔ 되돌리기 · 관리자 메모 · 신고 기록 삭제), **게시물 사진 1장 첨부**(글쓰기 미리보기·삭제 · 긴 변 720px 이하 JPEG 자동 압축 · 280,000자 이하 · `posts/{postId}.imageData`, 목록 썸네일 · 상세 모달에서 크게 보기), **상단 헤더 알림창(🔔)**(공지 · 내 글 반응 · 내 문의 처리 · 관리자 대기 — 기존 Firestore 데이터만 사용 · 읽은 알림 ID 는 localStorage · `모두 읽음`), **`기록된 채보` 표시 오류 수정**(DB 전체 3,389채보가 아니라 실제 기록한 채보 수 · 옛 서버 프로필도 즉시 `0` 등 실제 기록 수로 표시), **중복 닉네임 방지**(공백 제거·대소문자 무시로 다른 계정의 공개 프로필과 겹치면 저장 차단 · 본인 기존 닉네임은 허용), **관리자 계정은 닉네임 없이 `관리자`로만 표시**(글 목록 카드 · 게시글 상세 · 댓글 · 공개 프로필 카드 · 상세 모달 · 프로필 탭 본인 배너 · 설정 공유 카드 · 글쓰기 안내 · 신고 카드/상세 — 저장된 `nickname` 은 그대로 두고 화면에만 치환, 신고 문서에 `postAuthorIsAdmin` · `reporterIsAdmin` 플래그 추가)가 들어갑니다. 또 `sw.js` `VERSION = 'v1.1'` · `APP_VERSION = '1.1'` 로 통일했고, 예전 문의 문서(`1.5.3` 이하)의 자동 `@아이디` 회신처만 숨기고 `1.5.4` 이상 · 새 `1.1` 문서의 직접 입력 `@` 회신처는 유지합니다.
**v1.1.1** 에서는 `커뮤` 탭 상단 세그먼트를 **`공지 | 게시판 | 공개 프로필`** 3개로 나누고(`공지` 탭은 공지 글만 최신순 · 배너·칩 없이 깔끔하게, 관리자에게만 `공지 쓰기` 버튼 · `게시판` 탭은 일반 글만 + 상단 최신 공지 배너 1줄 + 공지 없는 카테고리 칩, `공개 프로필` 탭은 그대로), 게시물 목록 카드 · 게시글 상세 헤더 · 댓글의 **작성자 아바타/이름을 누르면 그 사람의 공개 프로필 모달**이 바로 열리도록 했습니다(공개 프로필이 없거나 비공개면 토스트 `아직 공개 프로필을 올리지 않은 유저예요.`, 본인은 `프로필` 탭 안내, 관리자 계정은 공개 프로필을 켰을 때만). 또 **일반 게시물 본문 글자 수 제한을 1,000자 → 500자**로 줄이고(`공지` 글은 1,000자 유지 · 글쓰기 모달에 `N / 500` · `N / 1000` 카운터 · 카테고리 변경 시 즉시 전환), `sw.js` `VERSION = 'v1.1.1'` · `APP_VERSION = '1.1.1'` 로 올렸습니다.
**v1.1.2** 에서는 **게시글 · 댓글 고정**이 들어옵니다. **관리자(`isAdmin`)만 게시글을 고정/해제**할 수 있고(게시글 상세 헤더의 `고정` / `고정 해제` 버튼 → `posts/{postId}` 의 `isPinned` · `pinnedAt`), **댓글 고정은 관리자와 그 글의 작성자 본인만**(`post.authorUid == myUid`, 본인 글 댓글에만 `고정` / `해제` 버튼 · `pinnedCommentId` 1개만 고정되고 새로 고정하면 자동 교체) 할 수 있습니다. 고정된 게시글은 **`공지` 탭 · `게시판` 탭 모두에서 항상 맨 위**(여러 개면 `pinnedAt` 최신순 · 나머지는 기존 최신순)에 **`📌 고정`** 배지로, 고정된 댓글은 상세 모달 댓글 목록 **맨 위**에 **`📌 고정됨`** 배지로 보입니다. `sw.js` `VERSION = 'v1.1.2'` · `APP_VERSION = '1.1.2'` 로 올렸습니다.
**v1.1.3** 에서는 **게시글 수정**과 **움직이는 GIF 첨부**가 들어옵니다. 게시글 상세 모달의 **삭제 버튼 옆 `수정` 버튼**이 **글쓴이 본인 또는 관리자**에게만 보이고, 누르면 기존 글쓰기 모달이 **수정 모드**(제목 `게시글 수정` · 버튼 `수정 완료`)로 열려 기존 `category` · `title` · `body` · `attachedRecord` · `eventRun` · `imageData` 가 그대로 채워집니다. 저장하면 `posts/{postId}` 의 `title` · `body` · `category` · `attachedRecord` · `eventRun` · `imageData` · `editedAt`(ISO) · `updatedAt`(ISO)만 PATCH 하며 `authorUid` · `likeCount` · `commentCount` · `isPinned` · `pinnedAt` · `pinnedCommentId` · `createdAt` 는 절대 건드리지 않습니다. 수정된 글은 카드 · 상세 날짜 옆에 **`수정됨`** 배지가 붙습니다. 또 **GIF(`image/gif` 또는 `.gif`)는 캔버스로 굽지 않고 원본 그대로** `data:image/gif;base64,...` 로 읽어 **data URL 600,000자 이하(원본 약 450KB 이하)** 일 때만 저장하고, 초과하면 `GIF는 450KB 이하만 올릴 수 있어요. 용량을 줄인 뒤 다시 올려 주세요.` 라고 안내합니다(일반 사진은 기존대로 720px JPEG 압축 ≤ 280,000자). 글쓰기 사진 첨부 안내에 `사진(자동 압축) 또는 GIF(450KB 이하)` 가 표시되고, 첨부한 GIF는 미리보기 · 목록 카드 썸네일 · 상세 · 라이트박스에서 애니메이션 그대로 재생됩니다. `firestore.rules` `posts.create` 의 `imageData` 상한을 650,000자로 올리고, `sw.js` `VERSION = 'v1.1.3'` · `APP_VERSION = '1.1.3'` 으로 올렸습니다.
**v1.1.4** 에서는 **원격 점검 모드(Maintenance Mode)** 가 들어옵니다. 관리자(`pjs_0616`, 2차 비밀번호 통과 상태)가 `문의` 탭 맨 위의 **`사이트 점검 모드`** 카드에서 **`점검 모드 켜기`** 를 누르면(확인 대화상자 → `siteConfig/status` 문서에 `{ maintenance: true, message, eta, updatedAt, updatedBy }` 저장) 재배포 없이 **모든 일반 이용자 · 비회원의 화면이 `점검 중입니다` 오버레이로 잠깁니다**. 점검 화면에는 관리자가 쓴 안내 문구(비어 있으면 기본 문구), 예상 완료 시간(있을 때만), **`다시 확인`** 버튼, 맨 아래 아주 작고 흐린 **`관리자 로그인`** 링크가 보입니다 — 그 링크로 `pjs_0616` + 2차 비밀번호를 통과하면 즉시 잠금이 풀리고, 일반 계정이면 잠금을 유지한 채 *"현재 점검 중이에요. 관리자 계정만 이용할 수 있어요."* 라고 안내합니다. 점검 중에도 관리자 세션은 평소처럼 앱을 쓸 수 있고, 앱 맨 위에 얇은 배너 **`점검 모드 켜짐 · 일반 이용자 접속 차단 중`** + **`관리자 탭에서 끄기`** 버튼이 표시됩니다. `siteConfig/status` 는 앱 시작 시 · 포그라운드 복귀(`visibilitychange`) 시 · `다시 확인` 을 누를 때마다 다시 읽으며, 문서가 없거나 읽지 못하면 안전하게 `maintenance: false` 로 폴백해 앱이 막히지 않습니다. `firestore.rules` 에 `siteConfig/{docId}` 블록(읽기 누구나 · 쓰기 관리자만)을 추가했고, `sw.js` `VERSION = 'v1.1.4'` · `APP_VERSION = '1.1.4'` 로 올렸습니다.
**iPhone · iPad(Safari → 홈 화면에 추가), Android, PC** 어디서든 앱처럼 설치해서 쓸 수 있습니다.

- 모든 경로가 **상대 경로(`./`)** 라서 GitHub Pages 하위 경로(`https://<아이디>.github.io/sekai-record-web/`)에서도 그대로 동작합니다.
- **빌드 도구가 필요 없습니다.** 순수 HTML · CSS · ES6 JavaScript 라서 저장소에 올리면 끝입니다.
- **이벤트 순위 · 크리스탈/가챠 기능은 없습니다.** 탭은 **곡 기록 · 통계 · 커뮤 · 프로필 · 설정** 5개이며, **`설정` 탭이 맨 오른쪽 끝**, `프로필` 탭이 그 왼쪽(4번째)입니다. 모바일·앱은 하단 탭 바, PC(900px 이상)는 좌측 사이드바로 같은 순서를 보여 줍니다. (v1.5.1: **관리자 `pjs_0616` 로그인 시에만** 맨 오른쪽에 **`문의`** 탭이 6번째로 추가됩니다)
- 기록은 기본적으로 **이 브라우저(기기)의 localStorage** 에만 저장됩니다. 설정 탭의 계정 카드에서 아이디로 로그인한 뒤 **"내 기록 올리기 (동기화)"** 를 누른 경우에만 내 프로필과 기록이 클라우드(Firebase)에 올라가고, 언제든 **"내 공유 데이터 삭제"** 로 지울 수 있습니다.
- 게임의 이미지 파일 · 음원은 앱에 넣지 않았습니다. 아이콘은 직접 그린 오리지널 그래픽이고, **곡 자켓**은 `data/jackets.json` 의 공식 CDN URL(`storage.sekai.best`)을 불러와 표시하며(오프라인 · 실패 시 유닛 색 그라디언트로 대체) 원하면 곡 상세에서 **YouTube 검색**으로 넘어갈 수 있습니다.

---

## 폴더 구조

```
sekai-record-pwa/
├── index.html                 앱 껍데기 (iOS 메타 태그 · manifest 연결 · 하단 5탭)
├── manifest.json              PWA 매니페스트 (standalone · #F3FAFE · 상대 경로)
├── sw.js                      Service Worker (v1.1.4 · 페이지 · 앱 셸 네트워크 우선 → 실패 시 캐시 폴백 · 오프라인 캐시)
├── firestore.rules            Firestore 보안 규칙 (Firebase 콘솔에 붙여넣는 용도)
├── css/app.css                스타일 (유닛 테마 · 다크/라이트 · 안전 영역 · 커뮤니티 허브 세그먼트 · PC 900px+ 반응형 레이아웃)
├── js/logic.js                공용 로직 (Android 의 Models/SekaiLogic/CatalogSync/Repository 이식 + 공유 프로필 · 사진 · 커뮤니티 변환)
├── js/cloud.js                Firebase 실시간 공유 · 커뮤니티 · 문의 · 신고 · 점검 모드 siteConfig/status(v1.1.4) (아이디/비밀번호 로그인 · 친구 코드 · posts/comments/likes · inquiries · reports(v1.1) · 오프라인 폴백)
├── js/app.js                  화면 · 동작 (곡 기록 · 통계 · 커뮤니티 · 프로필 · 설정 · 문의 모달 · 신고 모달 · 알림창 · 관리자 문의|신고 탭 · 점검 오버레이/배너/점검 카드(v1.1.4))
├── data/songs_kr.json         한섭 전곡 DB 654곡 · 3,389채보 (Android v1.1 과 동일 파일 · 원본 그대로)
├── data/constants.json        셐포스 난이도 상수(Level+) 631 / 654곡 (거병 세카이 drmiku.top 원본, 2026-10-21)
├── data/jackets.json          곡 자켓 이미지 URL 654곡 (storage.sekai.best · assetbundleName = jacket_s_NNN)
├── data/song_meta.json        곡 분류(하코 169 · 공모전 68 · 원곡 395 = 632 / 654곡) + 일섭 공식 난이도 +(isPlus 258채보)
├── icons/
│   ├── apple-touch-icon.png   180×180 (iOS 홈 화면 아이콘)
│   ├── icon-192.png           192×192
│   └── icon-512.png           512×512
└── README.md
```

### 4. 계정 · 공유 (실시간 공유) — v1.4.2 설정 탭(계정 카드 · 내 공유 카드)
- **계정 (아이디 + 이메일 + 비밀번호 · v1.5.0)**: **설정** 탭의 **"계정"** 카드에서 **로그인 / 회원가입**을 고르고 로그인합니다. 로그인하지 않아도 **"비회원으로 계속"** 버튼으로 그대로 사용할 수 있어요.
  - **회원가입 폼** (v1.5.0): **아이디**(`영문 소문자 · 숫자 · _ . -` 3~20자) + **이메일**(복구용 · 필수 검증) + **비밀번호**(6자 이상) + 비밀번호 확인.
  - 신규 가입은 Firebase Auth `createUserWithEmailAndPassword(실제 이메일, 비밀번호)` 로 계정을 만듭니다. 그래서 **비밀번호를 잊었을 때 실제 이메일로 재설정 메일**을 받을 수 있어요.
  - 가입 직후 `accountIndex/{아이디}` (`uid · loginId · email · createdAt`) 와 `accountRecovery/{uid}` (`uid · loginId · email · updatedAt`) 문서를 만들어 **아이디 ↔ 이메일** 을 연결합니다. 이미 있는 아이디면 *"이미 사용 중인 아이디예요."*
  - **로그인 입력란: `아이디 또는 이메일`** — `@`가 있으면 그대로 Firebase 이메일로 로그인하고, 없으면 `accountIndex/{아이디}` 에서 이메일을 찾아 로그인합니다. 문서가 없는 **기존 구계정(`pjs_0616` 포함)** 은 `{아이디}@sekai-record.app` 합성 이메일로 폴백해서 **절대 깨지지 않습니다**.
  - **비밀번호 보기/숨기기 눈 버튼**: 로그인 비밀번호 · 회원가입 비밀번호 · 비밀번호 확인 입력란 오른쪽의 눈 아이콘(`aria-label="비밀번호 보기"` ↔ `"비밀번호 숨기기"`)으로 `password` ↔ `text` 를 바꿉니다.
  - **아이디 / 비밀번호 찾기** (로그인 폼 아래 링크 → 모달):
    - **비밀번호 재설정**: 아이디 또는 이메일 입력 → 실제 이메일이면 Firebase `sendPasswordResetEmail` 로 재설정 메일 발송. 기존 아이디 전용(`@sekai-record.app`) 계정이거나 없는 아이디면 *"기존 아이디 전용 계정은 자동 재설정 메일을 보낼 수 없어요. 설정 → 문의하기로 문의해 주세요."*
    - **아이디 찾기 안내**: 개인정보 보호상 전체 계정 목록 조회는 관리자 전용이라, 가입한 이메일로 그대로 로그인하거나 위 비밀번호 재설정으로 복구하고, 아이디 확인이 필요하면 `설정 → 문의하기` 로 문의하도록 안내합니다.
  - 화면에는 아이디만 보여 주며, Android 앱과 같은 규칙 · 같은 스키마라 **같은 계정으로 기록을 주고받습니다**.
  - 비밀번호는 6자 이상. **로그인하지 않아도 기록은 이 기기에 그대로 저장되고 모든 기능을 쓸 수 있습니다.**
  - 로그인하면 **`@아이디 로그인 중`** 과 **로그아웃** 이 보입니다. 관리자(`pjs_0616` = `pjs_0616@sekai-record.app`)로 로그인하면 옆에 조그만 **`관리자`** 배지가 붙습니다. (v1.5.4: 이 `@아이디` 배지는 **본인만 보는 계정 카드**에만 표시하고, 공개 UI — 공개 프로필 · 게시글 · 댓글 · 내 공유 카드 · 글쓰기 안내 — 에는 절대 표시하지 않습니다)
  - **로그인 상태 유지 (v1.5.4)**: 로그인 비밀번호 입력란 아래 · 로그인 버튼 위의 **`로그인 상태 유지`** 체크박스(기본 체크). 체크 **ON** → `firebase.auth.Auth.Persistence.LOCAL` (새로고침 · 탭을 닫았다 열어도 로그인 유지), **OFF** → `Auth.Persistence.SESSION` (새로고침 동안은 유지, 탭을 닫으면 자동 로그아웃). 로그인 직전에 `auth.setPersistence(...)` 를 호출하고, 새로고침 뒤에는 `authStateReady()` 로 저장된 Firebase 세션을 복원한 뒤 로그인 상태를 확인합니다. 관리자(`pjs_0616`)는 2차 비밀번호를 한 번 통과하면 새로고침해도 다시 묻지 않고 관리자 세션이 유지됩니다(ON → `localStorage` 메타의 `adminPasskeyVerified` 불리언, OFF → 그 탭의 `sessionStorage` 표시만 읽음 · 로그아웃 · 계정 전환 · 탭 종료 시 지워짐 · 2차 비밀번호 평문은 저장하지 않음). 아직 2차 비밀번호를 통과하지 못한 대기 상태에서 새로고침하면 로그아웃 상태로 남습니다.
- **관리자 기능 (v1.5.0 · `pjs_0616` 전용)**: 로그인 이메일이 `pjs_0616@sekai-record.app`(소문자 비교)이면 관리자입니다. 실제 권한은 항상 Firestore 규칙 `isAdmin()` 이 서버에서 판단하고, UI 는 그때만 버튼을 보여 줍니다.
  - **관리자 2차 비밀번호(패스키 · v1.5.3)**: 관리자 계정으로 로그인하면 Firebase 비밀번호 인증 직후, 로그인 완료 전에 **`관리자 2차 비밀번호`** 모달이 뜹니다(마스킹 입력 + 보기 눈 버튼, `확인` / `취소`). `확인` — `SHA-256(솔트 + ":" + 입력값.trim())` 이 저장된 SHA-256 해시와 일치할 때만 로그인 완료 · 관리자 세션(`isAdmin` · `문의` 탭 · `공지` 글쓰기)이 열립니다. 불일치면 *"2차 비밀번호가 올바르지 않아요."* 를 보여 주고 로그인 세션을 열지 않은 채 다시 입력받으며, 5회 연속 실패하면 자동으로 로그아웃합니다. `취소`(또는 배경 · Esc)는 즉시 Firebase 로그아웃으로 로그인을 취소합니다. 검증에는 솔트 + SHA-256 해시 상수만 쓰고 평문은 코드 · 저장소 어디에도 남기지 않으며, 기기에는 통과 여부(boolean)만 기억합니다. 일반 계정 로그인은 기존과 같습니다.
  - **커뮤 → 게시판** 글 상세: 다른 사람 글에도 빨간 **`관리자 삭제`** 버튼 → 확인 후 `posts/{postId}` 삭제(댓글 · 좋아요는 best-effort 정리).
  - **커뮤 → 게시판** 댓글: 다른 사람 댓글에도 **`삭제`** 버튼 → 확인 후 삭제 + `commentCount` 갱신.
  - **커뮤 → 공개 프로필** 상세: 다른 사람 프로필에도 빨간 **`관리자: 프로필 삭제`** 버튼 → 확인 후 `profiles/{uid}` 삭제.
- **내 기록 올리기 (동기화)**: 로그인 후 누르면 내 프로필과 기록한 채보를 `profiles/{uid}` 에 올리고, 처음에는 6자리 **친구 코드**(0·O·1·I 를 뺀 대문자·숫자, 1탭 복사 + `?friend=CODE` 링크 공유)를 만듭니다.
  **"전체 공개 목록에 표시" 토글**, **"내 공유 데이터 삭제"**, 마지막 동기화 시각.
- **서버 기록 불러오기**: 새 기기에서 같은 아이디로 로그인한 뒤 누르면 서버에 저장된 내 프로필과 채보 기록을 이 기기로 가져와 병합합니다. (Android 앱과 기록을 주고받을 때도 사용)
- **자동 동기화**: 공유 중이면 기록을 저장/삭제할 때 1.5초 뒤 최신 프로필·기록을 클라우드에 올립니다.
- **친구 코드로 찾기**: 6자리 코드를 넣으면 공개된 친구 프로필을 찾아 전체 화면 프로필 모달로 보여 줍니다.
  `?friend=CODE` 링크로 열면 **커뮤** 탭의 **공개 프로필** 세그먼트가 자동으로 열리고 그 프로필이 바로 뜹니다.
- **공개 프로필 보기 위치 (v1.3.2)**: 커뮤 탭 맨 위의 간결한 세그먼트 토글 **`게시판` | `공개 프로필`** 에서 **`공개 프로필`** 을 고르면 친구 코드로 찾기 + 공개 프로필 구경 목록이 나옵니다.
- **공개 프로필 구경** (커뮤 → 공개 프로필): `전체 공개 목록에 표시`를 켠 사용자 최신순 최대 30명 (아바타 엠블럼 · 닉네임 · 최애 캐릭터 · 랭크 · AP/FC/클리어 · 마지막 업데이트).
- **친구 프로필 상세 모달(읽기 전용)**: 친구 최애 유닛 그라디언트 헤더, AP/FC/클리어 요약 타일, 최근 플레이 10건,
  기록한 곡 목록(곡명·원제 검색 + 난이도·상태 필터, 난이도/상태 배지, 스코어, 정확도, 메모).
- **오프라인 안전**: Firebase SDK 는 필요할 때만 gstatic CDN 에서 불러오고, 인터넷이 없거나 CDN 에 닿지 않아도
  기록 저장 · 검색 · 통계 · 설정은 그대로 동작합니다. Service Worker 는 Firebase 통신을 캐시하지 않습니다.
- **올라가는 데이터**: `profiles/{uid}` 문서 1개 — 프로필, 요약 통계, 최근 플레이 10건, 사용자가 직접 기록한 채보만(최대 400건, 카탈로그 기본값 제외).
  공개를 끄면(`isPublic: false`) 본인만 볼 수 있고, 삭제하면 문서가 바로 지워집니다.
  v1.3.0 부터는 프로필 사진(`photoData`, 160×160 JPEG data URL ≤ 60,000자)도 이 문서에 함께 들어갑니다.

### 5. 프로필 사진 (v1.3.0 · 0원 Firestore 방식 — Firebase Storage 없음)
- **프로필 탭 → 프로필 사진** 블록에서 **사진 선택** / **사진 삭제** (로그인 전에도 바로 바꿀 수 있어요. 설정 탭의 내 공유 카드에는 읽기 전용 아바타 미리보기만 있고 사진 변경 버튼은 없습니다).
- 고른 사진은 브라우저에서 **정사각형 가운데 크롭 → 160×160 JPEG** 로 줄여(`quality 0.72`, 60,000자가 넘으면 `0.55`로 한 번 더) `data:image/jpeg;base64,...` 문자열(`photoData`, ≤ 60,000자)로 만듭니다.
  Firebase Storage 를 쓰지 않고 `profiles/{uid}.photoData` 와 글·댓글의 `authorPhoto` 에 저장하므로 무료입니다. `photoData: ""` 는 사진 삭제.
- 사진은 **설정 히어로 · 내 계정/공유 카드 · 공개 프로필 목록 · 친구 상세 모달 · 커뮤니티 글/댓글 작성자 아바타** 에서 보이고,
  사진이 없거나 불러오지 못하면 유닛 색 + 별 엠블럼으로 자연스럽게 대신 보여 줍니다.
- 사진을 바꾸거나 지우면 공유 중일 때 자동으로 클라우드에 올라갑니다. 로컬 기록(`profile.photoData`)과 JSON 백업에도 함께 저장됩니다.

### 6. 커뮤니티 허브 (v1.1.3 커뮤 탭 · 공지 | 게시판 | 공개 프로필 · 게시글 + 댓글 + 좋아요)
- 하단 3번째 탭 **`커뮤`** 이 커뮤니티 허브입니다. (탭: 곡 기록 · 통계 · 커뮤 · 프로필 · 설정)
  맨 위에 간결한 3단 세그먼트 토글 **`공지` | `게시판` | `공개 프로필`** 이 있습니다. (기본 = `게시판`)
- **`공지`** (v1.1.1): `공지` 카테고리 글만 최신순 목록으로 보여 줍니다(공지 배너 · 카테고리 칩 없이 깔끔하게 · 비어 있으면 안내). 관리자로 로그인하면 헤더에 **`공지 쓰기`** 버튼이 생겨 공지 카테고리가 미리 선택된 글쓰기 모달이 열립니다.
- **`게시판`** (기본): 일반 게시글(`자랑 · 질문 · 잡담 · 라이브 팟 · 이벤트런`)만 목록으로 보여 줍니다(공지 글은 목록에서 빼고 아래 배너로). **최신 공지 배너** · 카테고리 칩 · 상세/좋아요/댓글. 상단 헤더에 **커뮤니티** 제목 · **새로고침** 아이콘 · **글쓰기** 버튼이 있습니다.
- **`공개 프로필`**: **친구 코드로 찾기** + **공개 프로필 구경** 목록 + 읽기 전용 친구 프로필 상세 모달. (`?friend=CODE` 링크도 여기를 엽니다)
- **프로필** 탭(설정 왼쪽)은 프로필 배너 · 프로필 사진 변경/삭제 · 프로필 편집 · 테마 설정을 담당합니다.
- **설정** 탭(맨 오른쪽)은 계정(회원가입 / 로그인 · `로그인 상태 유지` 체크박스 · 비회원으로 계속 · `@아이디 로그인 중` · 서버 동기화 · 로그아웃) · 내 공유 카드(공개/비공개 · 친구 코드 · `?friend=CODE` 링크 공유 · 전체 공개 목록 토글 · 내 공유 데이터 삭제 · 아바타 미리보기) · 데이터 백업/복원 · 문의하기 · 버전 정보를 담당합니다.
- **최신 공지 배너 (v1.5.3 · v1.1.1 게시판 탭 유지)**: `공지 | 게시판 | 공개 프로필` 세그먼트 토글 **바로 아래 · 카테고리 필터 칩 바로 위**에 최신 `공지` 글 **1건**(가장 최근 `createdAt`)**이 컴팩트 배너(`📢 공지` 배지 + **글 제목** 1줄 말줄임)로 보입니다. **배너를 누르면 그 공지글 상세 모달이 바로 열리고**, 공지글이 0건이면 배너 영역을 숨깁니다(빈 공간 없음). 라이트 · 다크 모드 모두 대비가 좋은 빨간 강조색입니다.
- 게시판 카테고리 필터 칩 **`전체` · `자랑` · `질문` · `잡담` · `라이브 팟` · `이벤트런`**(v1.1.1: `공지` 칩은 `공지` 탭으로 분리해 제외) + **글쓰기** 버튼. (v1.5.4: `친구모집` → `라이브 팟` 이름 변경 · 예전에 저장된 `친구모집` 글은 읽을 때 `라이브 팟`으로 표시)
- **`공지` 카테고리 (v1.5.3 · 관리자 `pjs_0616` 전용)**: 관리자 계정으로 글을 쓸 때만 카테고리 선택지 맨 앞에 **`공지`** 칩이 보입니다. 비관리자에게는 `공지` 선택지가 보이지 않고 저장 로직에서도 차단됩니다. `공지` 글은 `공지` 탭 목록 · 상세 모달에서 빨간 **`공지`** 배지로 강조되고, 게시판 탭에서는 최신 공지 1건이 배너로 보입니다. (v1.1.1) Firestore 규칙도 관리자(`isAdmin()`)만 `category == '공지'` 로 만들 수 있게 막습니다.
  글을 쓰려면 먼저 `@아이디` 로그인이 필요하고, 로그아웃 상태에서는 **설정 탭의 계정 카드**에서 로그인하라고 친절하게 안내합니다.
- 글쓰기: 카테고리(관리자는 맨 앞에 `공지` 추가) · 제목(1~60자) · 내용(일반 게시물 1~500자 · `공지` 1~1000자 · 글자 수 카운터 `N / 500` · `N / 1000`, 카테고리 변경 시 즉시 전환 · v1.1.1) · **내 기록 1곡 채보 첨부(선택)** · `이벤트런` 일 때만 모집 시간(≤40자) · 인원(≤20자) · 연락 방법(≤100자).
- **작성자 프로필 열기 (v1.1.1)**: 게시물 목록 카드 · 게시글 상세 헤더 · 댓글의 **작성자 아바타/이름**을 누르면 그 사람의 **공개 프로필 상세 모달**이 바로 열립니다(카드 본문 클릭 = 게시글 상세와 충돌 없이 `stopPropagation`). 공개 프로필이 없거나 비공개면 토스트 `아직 공개 프로필을 올리지 않은 유저예요.`, 본인 프로필은 `프로필` 탭 안내, 관리자 계정은 공개 프로필을 켰을 때만 열립니다. (`@아이디` 노출 금지 · 관리자 단독 `관리자` 표시는 그대로)
- **게시글 · 댓글 고정 (v1.1.2)** — 데이터는 `posts/{postId}` 에만 저장합니다(`isPinned` · `pinnedAt` · `pinnedCommentId`, 댓글 문서는 그대로).
  - **게시글 고정 (관리자만)**: 게시글 상세 헤더에 **`고정` / `고정 해제`** 버튼이 **관리자에게만** 보입니다(일반 유저는 게시글 고정 버튼이 보이지 않습니다). 누르면 `posts/{postId}` 의 `isPinned` · `pinnedAt`(ISO, 해제 시 `''`)을 PATCH 합니다.
  - **댓글 고정 (관리자 또는 글 작성자 본인)**: **본인이 쓴 게시글(`post.authorUid == myUid`)** 의 모든 댓글과, 관리자는 모든 게시글의 댓글에 **`고정` / `해제`** 버튼이 보입니다(남의 게시글 댓글에는 일반 유저에게 숨김). 누르면 `posts/{postId}` 의 `pinnedCommentId` 를 PATCH 하고, **한 게시글에 댓글 1개만 고정**되므로 새 댓글을 고정하면 이전 고정은 자동 교체됩니다. 고정했던 댓글을 지우면 글 작성자 · 관리자에 한해 고정 표시도 지워집니다.
  - **정렬 · 표시**: `isPinned === true` 게시글은 `공지` 탭 · `게시판` 탭 목록 모두에서 **항상 맨 위**(여러 개면 `pinnedAt` 최신순, 나머지는 최신순)에 **`📌 고정`** 배지, `comment.id == post.pinnedCommentId` 댓글은 상세 모달 댓글 목록 **맨 위**에 **`📌 고정됨`** 배지 + 연한 강조로 표시됩니다.
  - 실패(권한 없음 · Firestore 규칙 미게시 등)하면 친절한 토스트로 안내합니다.
- **게시글 수정 (v1.1.3)**: 게시글 상세 모달의 **`수정`** 버튼(`삭제` 버튼 옆)이 **글쓴이 본인(`post.authorUid == myUid`) 또는 관리자(`isAdmin`)** 에게만 보입니다. 누르면 글쓰기 모달이 **수정 모드**(제목 `게시글 수정` · 버튼 `수정 완료`)로 열려 기존 카테고리 · 제목 · 본문 · 첨부 기록 · 이벤트런 정보 · 사진/GIF 가 그대로 채워지고, 본문 글자 수 제한(일반 500자 · 공지 1,000자)도 그대로 적용됩니다. 일반 유저가 남의 글을 고치거나 `공지` 로 바꾸려 하면 차단됩니다. 저장하면 `SekaiCloud.updatePost(id, patch)` 로 `title · body · category · attachedRecord · eventRun · imageData · editedAt(ISO) · updatedAt(ISO)` 만 업데이트하고 `authorUid · likeCount · commentCount · isPinned · pinnedAt · pinnedCommentId · createdAt` 는 건드리지 않습니다. 저장 성공 시 목록 · 상세가 즉시 갱신되고 토스트 `게시글을 수정했어요.` 가 뜨며, `editedAt` 이 있는 글은 카드 · 상세 날짜 옆에 **`수정됨`** 배지가 붙습니다.
- **움직이는 GIF 첨부 (v1.1.3)**: 글쓰기 모달의 `사진 첨부` 로 **GIF(`image/gif` 또는 `.gif`)** 를 고르면 캔버스로 압축하지 않고 **원본 그대로** `data:image/gif;base64,...` 로 읽습니다(data URL 600,000자 이하 · 원본 약 450KB 이하). 초과하면 `GIF는 450KB 이하만 올릴 수 있어요. 용량을 줄인 뒤 다시 올려 주세요.` 라고 안내합니다. 미리보기 · 목록 카드 썸네일 · 상세 모달 · 라이트박스에서 GIF 가 그대로 애니메이션 재생됩니다. 일반 사진은 기존대로 긴 변 720px JPEG 압축 ≤ 280,000자입니다.
- 게시글 카드: 작성자 아바타 · 닉네임 · 카테고리 배지 · 상대 시간 · 제목 · 본문 요약 · ❤️ 좋아요 수 · 💬 댓글 수. (v1.5.4: 작성자 `@아이디` 표시 제거 — 닉네임이 비면 `이름 없는 유저`)
- **게시물 사진 1장 첨부 (v1.1 · v1.1.3 GIF)**: 글쓰기 모달의 **`사진 첨부`** 버튼으로 이미지 1장을 고르면 **미리보기 썸네일 + `사진 삭제`(✕)** 가 나타납니다(안내 문구 `사진(자동 압축) 또는 GIF(450KB 이하)`). 고른 사진은 브라우저에서 **긴 변 최대 720px** 로 줄이고 **JPEG 품질 0.78 → 0.65 → 0.5** 로 압축해 **280,000자 이하**일 때만 `posts/{postId}.imageData`(`data:image/jpeg;base64,...`)에 저장합니다. **GIF 는 캔버스 압축 없이 원본 그대로** `data:image/gif;base64,...` (data URL 600,000자 이하 · 원본 약 450KB 이하)로 저장하고, 초과하면 `GIF는 450KB 이하만 올릴 수 있어요. 용량을 줄인 뒤 다시 올려 주세요.` 라고 안내합니다(규칙 상한 650,000자). 이미지가 아니거나 너무 크면 친절한 안내를 보여 주고 첨부하지 않습니다. 목록 카드에는 **둥근 썸네일**(`object-fit: cover` · 최대 높이 220px), 상세 모달에는 원본 비율 사진이 보이고 **사진을 누르면 라이트박스로 크게 보기**(누르면 닫힘)가 열립니다. GIF 는 미리보기 · 카드 썸네일 · 상세 · 라이트박스에서 애니메이션 그대로 재생됩니다. 사진이 없는 기존 글은 필드 자체가 없어 100% 호환됩니다.
- **게시물 신고하기 (v1.1)**: 게시판 **목록 카드 오른쪽 위**와 게시글 **상세 모달 오른쪽 위**(닫기 버튼 옆)에 작은 깃발 **`신고`** 버튼이 있습니다. **본인 글 · `공지` 글에는 숨김**이며 **비회원도** 신고 모달을 열 수 있습니다. 신고 사유는 한국 주요 커뮤니티 표준 체크박스 7종 — `욕설·비하·혐오`, `음란·선정적 콘텐츠`, `폭력·잔인·자해 위험`, `스팸·광고·도배`, `사기·불법·개인정보 노출`, `저작권·도용·사칭`, `기타`(직접 작성) — 에 **1개 이상 필수 선택** + 상세 내용(선택 · 최대 500자, `기타`만 고르면 입력 안내). 제출하면 `reports/{reportId}` 문서를 만들고 토스트 `"신고가 접수됐어요. 관리자가 확인할게요."` 를 보여 줍니다. `postAuthorName` · `reporterName` 에는 닉네임만 저장하고 `@아이디` 는 절대 넣지 않습니다.
- **공개 프로필 신고하기 (v1.1)**: 공개 프로필 상세 모달 **오른쪽 위(닫기 버튼 옆)** 의 `신고` 버튼(본인 프로필 · `관리자` 프로필에는 숨김)으로 프로필을 신고할 수 있습니다. 사유는 `부적절한 닉네임`, `부적절한 프로필 사진`, `욕설·비하·혐오`, `음란·선정적 콘텐츠`, `사칭·도용`, `스팸·광고`, `기타` 7종이고, `reports/{reportId}` 에 `targetType: 'profile'`, `postId: 'profile:{uid}'` 로 저장됩니다.
  - **`관리자` 표시 (v1.5.4 → v1.1 이름 단일화)**: 관리자 계정은 닉네임 없이 **`관리자`** 로만 표시합니다 — 게시판 목록 카드 · 게시글 상세 · 댓글 작성자, 공개 프로필 목록 카드 · 상세 모달, 프로필 탭 본인 배너, 설정 `내 공유 카드` 미리보기, 글쓰기 안내(`관리자로 올라가요.`), 신고 카드 · 상세(작성자 · 신고자). 닉네임 자리에 빨간 **`관리자`** 배지(`.admin-title-badge`) **하나만** 보이고 옆에 닉네임 · 중복 배지는 없습니다. 새 글 · 댓글 · 프로필 문서에는 `authorIsAdmin` / `isAdmin` 불리언만 저장하고, 옛 문서는 `authorUsername == pjs_0616` · `category == '공지'` 로 판별합니다. 저장된 `nickname` · `authorNickname` 필드는 지우지 않고 화면(render)에만 `관리자`로 치환하며, 로그인 아이디(`@pjs_0616`)는 어디에도 출력하지 않습니다.
  - **`이벤트런`** 글은 **모집중**(초록) / **마감**(회색) 배지와 시간 · 인원 · 연락 정보를 카드와 상세 모달에 바로 보여 줍니다.
  - **`attachedRecord`** 가 있으면 `MASTER Lv.31 · AP · 99.85%` 같은 미니 채보 배지가 붙습니다.
- 게시글 상세 모달: 본문 전체 · 첨부 채보 카드 · 이벤트런 정보 박스(작성자는 **모집 마감하기 ↔ 다시 열기** 토글) · **좋아요** 토글 · **글 삭제**(작성자만, 확인 대화상자) · **댓글 목록 + 댓글 입력창**(1~400자, 작성자는 자기 댓글 삭제).
- Firestore 구조(Android v1.3 과 100% 동일, 복합 색인 불필요):
  - `posts/{postId}` — `authorUid · authorUsername · authorIsAdmin · authorNickname · authorUnit · authorPhoto · category · title · body · attachedRecord? · eventRun? · likeCount · commentCount · createdAt · updatedAt` (v1.1.1: `body` 는 일반 게시물 1~500자 · `공지` 1~1000자 · `category` = `자랑 · 질문 · 잡담 · 라이브 팟 · 이벤트런`, 관리자만 `공지` — v1.5.4 부터 새 글의 `authorUsername` 은 빈 문자열 · `authorIsAdmin` 은 관리자만 true, 옛 `친구모집` 글은 `라이브 팟`으로 표시) · **`imageData?` (v1.1 · v1.1.3: 사진 1장 data URL — JPEG ≤ 280,000자 또는 움직이는 GIF ≤ 600,000자 · 미첨부 시 생략)** · **`isPinned` (boolean · 기본 `false` · v1.1.2 관리자만) · `pinnedAt` (ISO 문자열 · 해제 시 `''` · v1.1.2) · `pinnedCommentId` (댓글 1개 id · 기본 `''` · v1.1.2 글 작성자 본인 또는 관리자)** · **`editedAt?` (ISO 문자열 · v1.1.3 수정한 글에만 저장 — 있으면 `수정됨` 배지)**
  - `posts/{postId}/comments/{commentId}` — `authorUid · authorUsername · authorIsAdmin · authorNickname · authorUnit · authorPhoto · body · createdAt` (v1.5.4 부터 새 댓글의 `authorUsername` 은 빈 문자열 · `authorIsAdmin` 은 관리자만 true)
  - `posts/{postId}/likes/{uid}` — `uid · createdAt` (좋아요 토글 시 `likeCount` 를 `FieldValue.increment(±1)` 로 원자적 갱신)
  - `reports/{reportId}` (v1.1 신고) — `targetType('post'|'profile') · postId(프로필은 'profile:{uid}') · postTitle(≤80) · postCategory(≤20) · postAuthorUid(≤128) · postAuthorName(≤40) · postAuthorIsAdmin(관리자 작성자 여부 · v1.1) · postExcerpt(≤200) · reasons(라벨 배열 1~7개) · detail(≤500) · reporterUid(비회원 '') · reporterName(비회원 '') · reporterIsAdmin(관리자 신고자 여부 · v1.1) · status('open'|'done') · platform('web'|'android') · appVersion · createdAt · adminNote? · updatedAt?` — 만들기는 비회원 포함 누구나, 읽기/수정/삭제는 관리자만. `postAuthorIsAdmin` · `reporterIsAdmin` 은 관리자 계정을 카드 · 상세에서 닉네임 대신 `관리자`로 보여 주기 위한 표시용 플래그이고(저장된 이름은 닉네임 그대로 · 옛 문서는 불러 둔 글 · 프로필에서 판별), 규칙의 만들기 조건(추가 필드 허용)은 그대로라 `firestore.rules` 변경은 없습니다.
  - 읽기는 `limit(50)` 으로 받아 카테고리 필터·최신순 정렬은 클라이언트에서 합니다.
  - `siteConfig/status` (v1.1.4 원격 점검 모드) — `maintenance(boolean) · message(<=300자) · eta(<=80자) · updatedAt(ISO) · updatedBy` — 읽기는 누구나, 만들기·수정·삭제는 관리자(`isAdmin()`)만.
- 규칙이 아직 게시되지 않았거나 막히면(`permission-denied`) **보안 규칙 · firestore.rules 게시 안내**를 한국어로 보여 줍니다.

### 7. 거병 포스 · 자켓 · 곡 분류 · 일섭 +(29+) (v1.4.0)

#### 거병 점수 · 문어 점수 — 거병 세카이(`drmiku.top`) 공식 그대로
- **채보 점수** = 레벨 × 가중치 — **AP 8 · FC 7.65 · CL(CLEAR) 5** (미클리어 0 = 계산 안 함)
- **난이도 상수(Level+)** 는 **EXPERT · MASTER · APPEND 의 FC · AP 에만** 적용하고, 상수가 없는 채보 · CLEAR · EASY~HARD 는 **공식 정수 레벨**을 씁니다.
- **거병 점수** = Easy~Master **상위 39채보** — 채보별 `Math.round(레벨 × 가중치)` 후 합산
- **문어 점수** = APPEND **상위 15채보** — 채보별 `Math.round(...)` 합산 후 `× 2.6` → `Math.floor`
- 정렬은 반올림 전 점수 내림차순, 같으면 공식 musicId 오름차순. **한 곡의 여러 난이도가 모두 들어갈 수 있습니다**(곡당 1개 제한 없음).
- 상수 출처: **셐포스(sekai-force) 난이도 상수** — 거병 세카이(`https://drmiku.top/data/level-plus.json`, `updatedAt 2026-10-21`) 원본을 `data/constants.json` 으로 번들 (631 / 654곡 · 상수 있는 채보 1,392 / 3,389채보 · `apd_fc` 는 원본처럼 모두 null).
  상수 파일을 불러오지 못하면 카드에 **`기본 레벨(추정)`** 배지가 뜨고 모든 채보를 공식 정수 레벨로 계산합니다. 상수가 없는 채보는 목록에 **`(기본)`** 으로 표시합니다.
- 공유 프로필(`profiles/{uid}`)의 `stats` 맵에 정수 **`geobyeongScore` · `muneoScore`** 를 추가로 올립니다 — Firestore 규칙 변경은 **필요 없습니다**(`stats is map` 그대로). 예전에 올린 프로필(점수 없음)은 친구 카드 · 상세 모달에서 **기록(`records`)으로 계산**해 보여 줍니다.
- 내 공유 카드 · 공개 프로필 카드 · 친구 상세 모달에도 **거병 점수 · 문어 점수** 배지가 표시됩니다.

#### 곡 자켓 이미지 · YouTube 링크
- `data/jackets.json` 654곡의 `assetbundleName`(예: `jacket_s_001`) 기반 공식 CDN URL — 목록은 `sekai-jp-assets`, 한섭 전용 곡(20곡)은 `sekai-kr-assets` 를 씁니다.
- **곡 목록 카드 · 곡 상세 모달 · 거병/문어 상위 목록**에 `loading="lazy"` 썸네일. 이미지가 없거나 실패하면 `onerror` → 유닛 색 그라디언트 + ♪ 로 자연스럽게 대체.
- 곡 상세 모달의 **`YouTube에서 찾기`** 버튼 → `https://www.youtube.com/results?search_query=` + `프로젝트 세카이` + 원제(`altTitle`) 우선 + 곡명(다르면 함께) — 새 탭(`target="_blank" rel="noopener noreferrer"`). 검색 링크라 끊어진 링크가 없습니다.

#### 곡 분류 배지 — 하코 / 공모전 / 원곡
- **하코**(이벤트 오리지널) 169곡: JP 공식 `sekai-master-db-diff` `musics.json` 의 `isNewlyWrittenMusic` (rilakbest.com 하코곡 분류와 169/169 일치)
- **공모전**(프로세카 NEXT · ULTIMATE · 60sec · 보카세카 채용곡) 68곡: rilakbest.com 분류
- **원곡**(기존 보컬로이드 원곡 · 커버) 395곡: 기존곡 · 커버곡
- **632 / 654곡** 에 배지가 붙고, 미확인 곡 · 메들리 · 한섭 오리지널은 배지를 생략합니다. **Android v1.4 `song_meta.json` 과 100% 같은 분류**입니다. 곡 목록 카드 · 곡 상세 모달에 표시.

#### 일섭 공식 난이도 +(29+)
- JP 공식 `sekai-master-db-diff` `musicDifficulties.json` 의 **`isPlus`** (258채보) 를 번들했습니다.
- 한섭 `songs_kr.json` 정수 레벨과 **일섭 `playLevel` 이 같을 때만** `29+` 처럼 표시합니다(232채보). 레벨이 다른 26채보는 잘못된 표기를 피하려고 `+` 를 생략합니다.
- 곡 목록의 채보 칩 · 곡 상세 모달 · 거병/문어 상위 목록에 `29+` 로 표시합니다.

#### 큰 AP / FC / CL 상태 배지
- **AP** = 청록→핑크 무지개 그라디언트 · **FC** = 선명한 마젠타/핑크 · **CL** = 선명한 앰버/골드 (모두 어두운 글씨로 대비 확보, 다크/라이트 공통).
- 곡 목록 카드의 채보 칩 · 곡 상세 모달의 난이도 행 · 거병/문어 상위 목록 · 친구 기록에서 크고 굵게 표시하고, 기록 편집 모달의 **상태 선택 버튼(미클리어 · 클리어 · FC · AP)** 도 선택 시 같은 색으로 강조합니다.

### 8. PC(데스크톱) 레이아웃 — 모바일/앱 비율과 분리 (v1.4.1 · 900px 이상 · v1.4.2 탭 이름/카드 구성)
- **모바일 / 앱(900px 미만)**: 지금처럼 폰 비율 — 단일 컬럼, 하단 5탭 고정 바(`곡 기록 · 통계 · 커뮤 · 프로필 · 설정`), 터치 친화 카드.
- **PC / 데스크톱(900px 이상)**: 최대 **1280px** 넓은 컨테이너 + **216px 좌측 사이드바** 내비게이션(하단 바 숨김, 같은 탭 순서).
  - **곡 기록**: 2열 카드 그리드 · **통계**: 거병 포스 카드(거병/문어 점수 나란히 + Top 39/15 2열)와 세부 통계 2열 그리드 · **커뮤**: 게시판 2열 / 공개 프로필 2단 · **프로필**: 배너 전체 폭 + 프로필 사진/편집 · 테마 2열 · **설정**: 계정 · 내 공유 카드 · 데이터 · 문의 · 버전 2열 카드.
  - **모달 · 옵션 시트**: 화면 하단 시트가 아니라 가운데 정렬 다이얼로그(곡 상세 · 글쓰기 · 글 상세 · 친구 프로필 · 필터 선택).
- 720~899px 태블릿 세로는 기존처럼 가운데 정렬된 좁은 앱 컬럼(560px)을 유지합니다.


---

### 9. 🔔 알림창 (v1.1 · 새 컬렉션/규칙 없이 기존 데이터로 생성)
- **위치**: 모든 탭의 **상단 헤더 오른쪽 끝**에 종 아이콘 버튼(`#notifyBellBtn`, 모바일 · PC 공통). 읽지 않은 알림이 있으면 **빨간 숫자 배지**(99개 이상은 `99+`)가 붙습니다.
- **알림창**: 종을 누르면 모달이 열리고 **`모두 읽음`** 버튼이 있습니다. 읽은 알림 ID 는 `localStorage`(`sekai_notify_read_v1`)에 저장되어 다시 열어도 유지됩니다.
- **알림 종류**(기존 읽기 권한만으로 자동 수집 · 최신순):
  - **`📢 공지`** — `posts` 중 `category === '공지'` 최신 5건 → 누르면 해당 공지 상세 모달이 열립니다.
  - **`💬 내 글 반응`** — 로그인 상태에서 내 글(`authorUid === 내 uid`) 중 댓글·좋아요가 1개 이상인 글 → 누르면 그 글 상세 모달이 열립니다.
  - **`📬 내 문의 처리`** — 내가 보낸 문의 중 `status === 'done'` 이거나 `adminNote` 가 있는 건 → 상태/메모 요약을 표시합니다 (`inquiries` 의 `where('authorUid','==',uid)` 읽기 권한만 사용).
  - **`🚨 관리자 대기`** — 관리자(`pjs_0616`) 전용. 미처리 `inquiries` / `reports` 건수가 있으면 표시하고, 누르면 `문의` 탭의 해당 `문의` / `신고` 세그먼트로 바로 이동합니다.
- 알림을 누르면 그 항목은 읽음 처리되고, `모두 읽음` 을 누르면 지금 목록 전체가 읽음 처리됩니다.

### 10. 🛠 원격 점검 모드 (v1.1.4 · `siteConfig/status`)
- **목적**: 관리자(`pjs_0616`, 2차 비밀번호 통과 상태)가 **재배포 없이 스위치 하나로** 일반 이용자 · 비회원 전체 화면을 **`점검 중입니다`** 화면으로 잠그고 풀 수 있습니다. (Android v1.1.4 와 100% 같은 스키마 · 같은 동작)
- **Firestore 문서 `siteConfig/status`** — `{ maintenance: boolean, message: string(<=300자), eta: string(<=80자), updatedAt: ISO, updatedBy: string }` 단일 문서. `SekaiLogic.parseSiteStatus(doc)` 는 문서가 없거나 잘못돼도 안전하게 `{ maintenance: false, message: '', eta: '', updatedAt: '', updatedBy: '' }` 로 폴백합니다. `SekaiCloud.fetchSiteStatus()` 는 문서가 없거나 403 · 404 · 네트워크 · SDK 실패여도 절대 reject 하지 않고 `maintenance: false` 로 돌려줘 **사이트가 먹통이 되지 않습니다**. `SekaiCloud.setSiteStatus(doc)` 는 관리자만(규칙 `isAdmin()`) 저장합니다.
- **확인 시점**: 앱 시작(부팅) 직후 · 포그라운드 복귀(`visibilitychange`) · 점검 화면의 **`다시 확인`** 버튼 · 관리자 로그인 직후 · 점검 모드 저장 직후.
- **일반 이용자 · 비회원 (`maintenance === true` && 관리자 통과 상태 아님)**: `#maintenanceOverlay`(`.maintenance-overlay`, z-index 90 — 앱 전체를 덮고 뒤 탭 · 모달 · 게시판 · 탭바 클릭을 차단)가 뜹니다. 구성 — 렌치 아이콘 · 제목 **`점검 중입니다`** · 안내 문구(`message`, 비어 있으면 기본 문구 `더 나은 서비스를 위해 점검을 진행하고 있어요. 잠시 후 다시 이용해 주세요.`) · **예상 완료 시간**(`eta`, 있을 때만) · **`다시 확인`** 버튼(누르면 다시 읽고 아직 점검이면 `아직 점검 중이에요. 잠시 후 다시 확인해 주세요.`) · 맨 아래 아주 작고 흐린 **`관리자 로그인`** 텍스트 링크.
- **점검 화면의 `관리자 로그인`**: 아이디 · 비밀번호 로그인 모달 → 관리자(`pjs_0616`)면 기존 **`관리자 2차 비밀번호`** 모달로 이어지고, 통과하는 즉시 오버레이가 사라지며 앱을 쓸 수 있습니다. **일반 계정**으로 로그인하면 오버레이는 그대로이고 모달에 *"현재 점검 중이에요. 관리자 계정만 이용할 수 있어요."* 가 표시됩니다.
- **관리자 (`maintenance === true` && 관리자 통과 상태)**: 앱 전체를 평소처럼 사용하고, 앱 맨 위에 얇은 빨간 배너 **`점검 모드 켜짐 · 일반 이용자 접속 차단 중`** + 오른쪽 **`관리자 탭에서 끄기`** 버튼(누르면 `문의` 탭을 열어 점검 카드로 이동)이 표시됩니다. (PC 900px 이상에서는 그리드 맨 윗줄을 배너에 내어 줍니다)
- **관리자 `문의` 탭의 `사이트 점검 모드` 카드** (`#maintenanceCard`, 탭 맨 위):
  - 현재 상태 배지 **`정상 운영 중`** / **`점검 중`** · 마지막 변경 시각 · 변경한 관리자.
  - **`점검 안내 문구`** 입력란(textarea · 최대 300자 · 글자 수 표시 · placeholder `버그 수정 및 기능 업데이트 중이에요.` · 비워 두면 기본 문구).
  - **`예상 완료 시간`** 입력란(선택 · 최대 80자 · placeholder `오늘 밤 11시 30분`).
  - **`점검 모드 켜기`**(빨간 경고 버튼) / **`점검 모드 끄기`**(파란 기본 버튼) — 누르면 `confirm` 확인 대화상자 후 `SekaiCloud.setSiteStatus(...)` 로 `siteConfig/status` 저장 · 성공 시 토스트 `점검 모드를 켰어요.` / `점검 모드를 껐어요.` · 실패 시 카드 안에 안내 문구(규칙 게시 안내 포함) + 토스트.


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

// 세카이 레코드 — Firestore 보안 규칙 (v1.1.4 · 2026-12-26 로컬 변경 · Firebase 콘솔 게시 전)
//
// Firebase Console → Firestore Database → 규칙(규칙 탭)에 이 내용을 그대로 붙여넣고 "게시"를 누르세요.
// (Firebase 프로젝트: sekai-record)
//
// 관리자
//   · isAdmin(): 로그인한 계정의 이메일이 pjs_0616@sekai-record.app 일 때만 참.
//     앱(안드로이드 · 웹앱)의 관리자 계정(pjs_0616)과 같은 값이며, 실제 권한은 항상 이 규칙이 서버에서 판단한다.
//     (UI 의 관리자 버튼은 이 이메일로 로그인했을 때만 보여 주는 표시일 뿐이다)
//
// 컬렉션
//   1) profiles/{userId}
//      1인 1문서(계정 uid). 프로필 · 요약 통계 · 최근 플레이 10건 · 사용자가 직접 기록한 채보(최대 400건) ·
//      프로필 사진(photoData, 160×160 JPEG data URL ≤ 65,000자)만 들어갑니다.
//      · 읽기: "전체 공개 목록에 표시"(isPublic == true)를 켠 프로필은 누구나, 본인은 항상, 관리자는 모두.
//      · 쓰기: 본인만 만들기 · 수정할 수 있습니다.
//      · 삭제: 본인 또는 관리자.
//   2) accountIndex/{loginId}  (v1.5.0 아이디 → 이메일 조회 · 아이디 중복 방지)
//      { uid, loginId, email, createdAt }
//      · get(단건 읽기): 누구나 — 로그인 · 비밀번호 찾기에서 아이디로 이메일을 찾을 때 쓴다. (목록 list 는 관리자만)
//      · 만들기: 로그인한 본인 uid 로만, loginId 가 문서 id 와 같고 email 이 문자열일 때.
//      · 수정 · 삭제: 본인 또는 관리자.
//   3) accountRecovery/{userId}  (v1.5.0 이메일로 로그인한 계정의 아이디 확인)
//      { uid, loginId, email, updatedAt }
//      · 읽기: 본인 또는 관리자.  · 만들기 · 수정: 본인만 (uid 가 문서 id 와 같고 email 이 문자열).
//      · 삭제: 본인 또는 관리자.
//   4) posts/{postId}  (v1.3.0 커뮤니티 게시판 · v1.5.3 공지 카테고리 · v1.1 사진 1장 imageData)
//      · 읽기: 누구나 (로그인하지 않아도 구경 가능)
//      · 만들기: 로그인 + authorUid 가 본인 uid 와 같고, 제목 1~60자 · 본문 1~500자(관리자 공지는 1~1000자) ·
//        카테고리 5종(자랑 · 질문 · 잡담 · 라이브 팟 · 이벤트런) 중 하나, 또는 관리자(isAdmin())만 '공지'
//        선택 사진 · GIF imageData 는 data URL 문자열 650,000자 이하만 허용
//        (사진 JPEG ≤ 280,000자 · 움직이는 GIF ≤ 600,000자 · v1.1.3 · 기존 imageData 없는 글도 그대로 허용)
//      · 수정: 관리자는 모두(게시글 고정 isPinned · pinnedAt · pinnedCommentId 포함),
//        글쓴이 본인은 작성자 변경 금지 + 게시글 고정(isPinned · pinnedAt) 변경 금지 (댓글 고정 pinnedCommentId 는 허용),
//        또는 좋아요·댓글 수(likeCount · commentCount · updatedAt)만 바꾸는 경우
//        (v1.1.2: 게시글 고정은 관리자만, 댓글 고정은 글 작성자 본인 또는 관리자만)
//        (v1.1.3: 글쓴이 본인 · 관리자의 게시글 수정(title · body · category · attachedRecord · eventRun · imageData · editedAt · updatedAt)도 이 범위 안에서 허용)
//      · 삭제: 글쓴이 본인 또는 관리자
//   5) posts/{postId}/comments/{commentId}
//      · 읽기: 누구나  · 만들기: 로그인 + authorUid == 본인 uid + 본문 1~400자
//      · 삭제: 댓글 쓴이 본인 또는 관리자
//   6) posts/{postId}/likes/{uid}
//      · 읽기: 누구나 · 만들기/삭제: 로그인 + 문서 id(uid) == 본인 uid, 또는 관리자
//   7) inquiries/{inquiryId}  (v1.5.1 앱 내 문의)
//      { title(1~60자), body(1~1000자), status('open'|'done'), authorUid, authorName, contact,
//        platform('web'|'android'), appVersion, createdAt(ISO), adminNote?, updatedAt? }
//      · 읽기: 관리자 또는 본인(authorUid == uid)
//      · 만들기: 누구나(비회원 포함) — 제목 1~60자 · 내용 1~1000자 · status == 'open' 일 때만
//      · 수정 · 삭제: 관리자만
//   8) reports/{reportId}  (v1.1 게시물 · 프로필 신고)
//      { targetType('post'|'profile'), postId(프로필은 'profile:{uid}'), postTitle, postCategory, postAuthorUid,
//        postAuthorName, postExcerpt, reasons(라벨 배열 1~7개), detail(<=500자), reporterUid, reporterName,
//        status('open'|'done'), platform('web'|'android'), appVersion, createdAt(ISO), adminNote?, updatedAt? }
//      · 읽기 · 수정 · 삭제: 관리자만 (신고 목록 · 처리 상태 · 메모는 관리자만 본다)
//      · 만들기: 누구나(비회원 포함) — postId 1~120자 문자열 · reasons 목록 1~7개 ·
//        detail 은 없거나 500자 이하 문자열 · status == 'open' 일 때만
//   9) siteConfig/{docId}  (v1.1.4 원격 점검 모드 · siteConfig/status 단일 문서)
//      { maintenance: boolean, message(<=300자), eta(<=80자), updatedAt(ISO), updatedBy }
//      · 읽기: 누구나 (점검 상태는 로그인하지 않은 기기에서도 확인해야 화면을 잠글 수 있습니다)
//      · 만들기 · 수정 · 삭제: 관리자(isAdmin())만 — 앱의 `문의` 탭 `사이트 점검 모드` 카드가 씁니다
//   · 그 밖의 모든 경로는 기본적으로 거부됩니다 (허용 규칙 없음).

service cloud.firestore {
  match /databases/{database}/documents {

    function isAdmin() {
      return request.auth != null
             && request.auth.token.email == 'pjs_0616@sekai-record.app';
    }

    match /profiles/{userId} {
      allow read: if resource.data.isPublic == true
                  || (request.auth != null && request.auth.uid == userId)
                  || isAdmin();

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
                            && request.resource.data.updatedAt is string
                            && (!('photoData' in request.resource.data) || (request.resource.data.photoData is string && request.resource.data.photoData.size() <= 65000));

      allow delete: if (request.auth != null && request.auth.uid == userId)
                    || isAdmin();
    }

    match /accountIndex/{loginId} {
      allow get: if true;
      allow list: if isAdmin();
      allow create: if request.auth != null
                    && request.resource.data.uid == request.auth.uid
                    && request.resource.data.loginId == loginId
                    && request.resource.data.email is string;
      allow update, delete: if request.auth != null
                            && (resource.data.uid == request.auth.uid || isAdmin());
    }

    match /accountRecovery/{userId} {
      allow read: if (request.auth != null && request.auth.uid == userId)
                  || isAdmin();
      allow create, update: if request.auth != null
                            && request.auth.uid == userId
                            && request.resource.data.uid == userId
                            && request.resource.data.email is string;
      allow delete: if (request.auth != null && request.auth.uid == userId)
                    || isAdmin();
    }

    match /posts/{postId} {
      allow read: if true;

      allow create: if request.auth != null
                    && request.resource.data.authorUid == request.auth.uid
                    && request.resource.data.title is string
                    && request.resource.data.title.size() >= 1
                    && request.resource.data.title.size() <= 60
                    && request.resource.data.body is string
                    && request.resource.data.body.size() >= 1
                    && ((request.resource.data.category == '공지' && request.resource.data.body.size() <= 1000)
                        || (request.resource.data.category != '공지' && request.resource.data.body.size() <= 500))
                    && (request.resource.data.category in ['자랑','질문','잡담','라이브 팟','이벤트런']
                        || (request.resource.data.category == '공지' && isAdmin()))
                    && (!('imageData' in request.resource.data) || (request.resource.data.imageData is string && request.resource.data.imageData.size() <= 650000));

      allow update: if request.auth != null
                    && (
                      isAdmin()
                      || (resource.data.authorUid == request.auth.uid
                        && request.resource.data.authorUid == resource.data.authorUid
                        && !request.resource.data.diff(resource.data).affectedKeys().hasAny(['isPinned','pinnedAt']))
                      || request.resource.data.diff(resource.data).affectedKeys().hasOnly(['likeCount','commentCount','updatedAt'])
                    );

      allow delete: if (request.auth != null && resource.data.authorUid == request.auth.uid)
                    || isAdmin();

      match /comments/{commentId} {
        allow read: if true;

        allow create: if request.auth != null
                      && request.resource.data.authorUid == request.auth.uid
                      && request.resource.data.body is string
                      && request.resource.data.body.size() >= 1
                      && request.resource.data.body.size() <= 400;

        allow delete: if (request.auth != null && resource.data.authorUid == request.auth.uid)
                      || isAdmin();
      }

      match /likes/{uid} {
        allow read: if true;
        allow create, delete: if (request.auth != null && request.auth.uid == uid)
                              || isAdmin();
      }
    }

    match /inquiries/{inquiryId} {
      allow read: if isAdmin()
                  || (request.auth != null && resource.data.authorUid == request.auth.uid);
      allow create: if request.resource.data.body is string
                    && request.resource.data.body.size() >= 1
                    && request.resource.data.body.size() <= 1000
                    && request.resource.data.title is string
                    && request.resource.data.title.size() >= 1
                    && request.resource.data.title.size() <= 60
                    && request.resource.data.status == 'open';
      allow update, delete: if isAdmin();
    }

    // v1.1 게시물 · 프로필 신고 (만들기는 비회원 포함 누구나 · 읽기/수정/삭제는 관리자만)
    match /reports/{reportId} {
      allow read, update, delete: if isAdmin();
      allow create: if request.resource.data.postId is string
                    && request.resource.data.postId.size() >= 1
                    && request.resource.data.postId.size() <= 120
                    && request.resource.data.reasons is list
                    && request.resource.data.reasons.size() >= 1
                    && request.resource.data.reasons.size() <= 7
                    && (!('detail' in request.resource.data) || (request.resource.data.detail is string && request.resource.data.detail.size() <= 500))
                    && request.resource.data.status == 'open';
    }

    // v1.1.4 원격 점검 모드 — siteConfig/status 단일 문서 (읽기는 누구나 · 쓰기는 관리자만)
    match /siteConfig/{docId} {
      allow read: if true;
      allow create, update, delete: if isAdmin();
    }
  }
}
```

- **v1.5.4 규칙(로컬 반영 · 2026-12-26)**: `posts/{postId}` 만들기 허용 카테고리의 `'친구모집'` → `'라이브 팟'` 이름 변경. Firebase 콘솔 → Firestore Database → 규칙 탭에 `firestore.rules` 내용을 그대로 붙여넣고 **게시**해야 `라이브 팟` 글이 저장됩니다. (읽기 · 화면 표시는 규칙 게시 없이도 동작)
- **v1.1.1 규칙(로컬 반영 · 2026-12-26 · Firebase 콘솔 게시 전)**: `posts/{postId}` 만들기 `body.size()` 를 카테고리별로 나눠 **일반 게시물 500자 이하 · `공지` 1,000자 이하**로 제한합니다(제목 1~60자 등 나머지 조건 그대로). Firebase 콘솔 → Firestore Database → 규칙 탭에 `firestore.rules` 를 다시 붙여넣고 **게시**해야 서버에서도 500자 제한이 적용됩니다(그 전에도 앱 화면은 500자로 막습니다).
- **v1.1.4 규칙(로컬 반영 · 2026-12-26 · Firebase 콘솔 게시 전)**: **`siteConfig/{docId}`** 블록 추가 — `allow read: if true;`(점검 상태는 로그인하지 않은 기기에서도 읽어야 화면을 잠글 수 있음) · `allow create, update, delete: if isAdmin();`(관리자만 점검 모드 스위치를 바꿀 수 있음). 기존 v1.1.3 규칙(posts · comments · likes · inquiries · reports · profiles · accountIndex · accountRecovery)은 한 글자도 바꾸지 않았습니다. **Firebase 콘솔 → Firestore Database → 규칙 탭에 `firestore.rules` 를 다시 붙여넣고 게시**해야 관리자가 `점검 모드 켜기/끄기` 를 저장할 수 있고, 점검 중에는 다른 기기의 관리자 화면도 정상 동작합니다. (규칙 게시 전에는 일반 이용자 화면 잠금은 그대로 동작하고, 관리자 카드에서 저장할 때 규칙 게시 안내가 표시됩니다)
- **v1.1.3 규칙(로컬 반영 · 2026-12-26 · Firebase 콘솔 게시 전)**: `posts/{postId}` 만들기의 `imageData` 상한을 `300,000` → **`650,000`자**로 올려 움직이는 GIF(≤ 600,000자)를 저장할 수 있게 했습니다(사진 JPEG 는 기존대로 ≤ 280,000자). 수정(`allow update`) 규칙은 v1.1.2 그대로 — 관리자는 모두, 글 작성자 본인은 `authorUid` 와 `isPinned` · `pinnedAt` 을 바꾸지 않는 범위에서 제목 · 본문 · 첨부 · `imageData` · `editedAt` 수정이 허용됩니다. **Firebase 콘솔 → Firestore Database → 규칙 탭에 `firestore.rules` 를 다시 붙여넣고 게시**하면 서버에서도 650,000자 상한이 적용됩니다.
- **v1.1.2 규칙(로컬 반영 · 2026-12-26 · Firebase 콘솔 게시 전)**: `posts/{postId}` 의 `allow update` 를 바꿔 **관리자(`isAdmin()`)는 모두**, **글 작성자 본인은 작성자를 바꾸지 않고 `isPinned` · `pinnedAt` 을 바꾸지 않는 경우**(`pinnedCommentId` 댓글 고정은 허용), 또는 좋아요 · 댓글 수(`likeCount` · `commentCount` · `updatedAt`)만 바꾸는 경우를 허용합니다. 즉 **게시글 고정은 서버에서도 관리자만** 가능하고, 글 작성자 본인은 자기 글의 댓글 고정만 할 수 있습니다. Firebase 콘솔 → Firestore Database → 규칙 탭에 `firestore.rules` 를 다시 붙여넣고 **게시**해야 고정 기능이 서버에서 동작합니다(그 전에는 고정 버튼을 누르면 권한 안내 토스트가 뜹니다).
- **v1.1 규칙(로컬 반영 · 2026-12-26 · Firebase 콘솔 게시 전)**: `reports/{reportId}` 블록 추가 — 만들기는 비회원 포함 누구나(`postId` 문자열 1~120자 · `reasons` 1~7개 · `detail` 은 없거나 500자 이하 문자열 · `status == 'open'`) · 읽기/수정/삭제는 관리자(`isAdmin()`)만. `posts/{postId}` 만들기에 선택 사진 조건 `imageData`(문자열 300,000자 이하, 없는 글은 그대로 허용)를 추가했습니다. **Firebase 콘솔 → Firestore Database → 규칙 탭에서 게시해야 신고 접수와 사진 첨부 글쓰기가 동작합니다** (규칙 게시 전에도 기존 글 작성·읽기는 100% 그대로 동작).
- **v1.5.1 규칙**의 `inquiries/{inquiryId}` 블록은 2026-12-25 Firebase 콘솔에 게시되어 실서버 REST로 잠금을 확인했습니다. (목록 읽기 · 수정 · 삭제는 관리자만 · 만들기는 비회원 포함 누구나 `status == 'open'` 일 때만)
- **v1.5.0 규칙**은 2026-12-25 Firebase 콘솔에 게시되어 실서버에서 확인했습니다. (`/posts?pageSize=1` 200 · `/accountIndex/probe-nonexistent-check` 404 · `/accountRecovery/...` 403 · `/profiles/...` 403)
- 공개 목록과 친구 코드 검색은 모두 `where('isPublic', '==', true)` 조건을 붙인 쿼리라서 위 규칙과 정확히 맞물립니다. (복합 색인 불필요)
- "전체 공개 목록에 표시"를 끄면 문서는 본인만 볼 수 있고, 목록·코드 검색에서도 보이지 않습니다.
- **v1.5.0 계정 구조**: 신규 가입자는 실제 이메일로 Firebase Auth 계정을 만들고 `accountIndex/{아이디}`(get 공개 — 아이디로 이메일을 찾을 때만, 목록은 관리자만) · `accountRecovery/{uid}`(본인 · 관리자만 읽기)에 연결 정보를 저장합니다. 기존 `@sekai-record.app` 합성 이메일 계정은 그대로 로그인됩니다.
- **관리자(`pjs_0616@sekai-record.app`)**: `profiles` · `posts` · `comments` · `likes` 삭제와 `accountIndex` 목록 · `accountRecovery` 읽기가 허용됩니다. 관리자 이메일을 Firebase Console → Authentication → Users 에서 확인해 두면 됩니다.
- 계정은 아이디(또는 가입한 이메일) + 비밀번호로 로그인하므로, 기기를 바꿔도 같은 계정으로 로그인한 뒤 **"서버 기록 불러오기"** 로 저장된 기록을 가져올 수 있습니다.
- Firebase Console 의 Authentication → Users 에서 확인되는 이메일은 신규 가입자는 **실제 이메일**, 기존 가입자는 `{아이디}@sekai-record.app` 형태의 합성 이메일입니다.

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
- **`요약 | 서열표` 세그먼트 토글 (v1.5.5, 통계 탭 상단)**: 기본은 기존 `요약` 화면이고, `서열표` 를 누르면 상수 서열표가 열립니다.
- **서열표 (v1.5.5 · 상수/티어표 · Android v1.5.5 와 같은 규칙)**:
  - **난이도 필터 칩**: `MASTER`(기본) · `EXPERT` · `APPEND`
  - **달성 필터 칩**: `전체 N` · `미달성 N` · `CL N` · `FC N` · `AP N` — **정확히 그 상태인 채보만** 보여 주며(누적 아님 · 요약 카운트와 1:1), 선택하면 조건에 맞는 채보만 표시합니다.
  - **달성 현황 카드**: 현재 난이도의 `총 N채보 · 상수 N · 상수 미분류 N` + **AP / FC / CL / 달성(AP+FC+CL)** 카운트·비율 타일 4개 + 스택 막대(AP·FC·클리어·미클리어) + 범례 + 상수 출처 안내
  - **공식 레벨 구간**: 일섭 공식 `+` 세분화(`isPlus`)를 반영한 공식 레벨 표기로 묶어 **`Lv.37+` · `Lv.37` · `Lv.36+` · `Lv.36` · `Lv.35+` · `Lv.35` …** 순(레벨 높은 순 · 같은 레벨이면 `+` 먼저)으로 보여 주며, 구간 헤더에 **상수 범위(`상수 37.4 ~ 37.3`)** 와 구간별 `AP · FC · CL · 총` 카운트를 표시합니다. 구간 안은 기준 상수 높은 순 → 레벨 높은 순 → 곡 번호 순입니다. 상수 데이터가 없는 채보는 맨 아래 **`상수 미분류`** 구간(공식 레벨순)에 모읍니다.
  - **자켓 타일 그리드**: 모바일 4~5열 · 태블릿 6열 · PC 8~9열. 각 타일에 **곡 자켓 · 상태 테두리/배지**(AP 금 · FC 핑크 · CL 초록 · 미달성은 흐리게) · **상수 배지**(예: `37.4`, 상수가 없으면 `상수없음`) · 곡명(2줄).
  - **타일을 누르면** 그 곡 · 난이도의 **기록 입력 모달**이 바로 열리고, 저장하면 서열표의 배지 · 구간 카운트 · 달성 현황 · 필터 칩 카운트가 즉시 갱신됩니다.
  - 서열표 기준 상수는 그 난이도의 **AP 상수(`ex_ap` / `mas_ap` / `apd_ap`) 우선**, 없으면 **FC 상수(`ex_fc` / `mas_fc` / `apd_fc`)** 를 씁니다. 둘 다 없으면 `상수 미분류` 입니다.
- **거병 포스 (v1.4.0) 히어로 카드** (맨 위): **거병 점수** · **문어 점수** 와 채워진 수(`N / 39`, `N / 15`), 펼쳐 보는 **거병 상위 39채보 / 문어 상위 15채보 목록**(자켓 · 곡명 · 난이도 · 공식 레벨(29+ 포함) · 서열표 상수 · AP/FC/CL 배지 · 획득 점수), 공식 · 기준 안내.
- 요약 카드: 총 등록 곡 · 기록된 채보 · **클리어 / FC(AP 포함) / AP** 카운트와 비율
- **난이도별**(EASY~APPEND) · **레벨별**(`Lv 1–20`, `21–25`, `26–28`, `29–30`, `31+`) · **유닛별** 누적 막대(AP·FC·클리어·미클리어)
- **최근 기록 타임라인**: playLogs 최신 12건 (난이도 · 곡명 · 상태 · 스코어 · 계산 정확도 · 상대 시간 · 메모)

### 3. 설정
- **계정**: 로그인 / 회원가입(아이디 + 이메일 + 비밀번호 · v1.5.0) · 비밀번호 보기 눈 버튼 · **`로그인 상태 유지` 체크박스(v1.5.4 · 기본 체크 · ON LOCAL / OFF SESSION)** · 아이디 / 비밀번호 찾기 · 비회원으로 계속 · `@아이디 로그인 중`(본인만 보는 계정 카드 · 관리자는 `관리자` 배지) · 내 기록 올리기(동기화) · 서버 기록 불러오기 · 로그아웃 (v1.4.2 프로필 탭에서 이동)
- **내 공유 카드**: 공개 / 비공개 상태 · 친구 코드 · `?friend=CODE` 링크 공유 · 전체 공개 목록 토글 · 내 공유 데이터 삭제 · 거병/문어 점수 · 아바타 미리보기(읽기 전용, 사진 변경 버튼 없음)
- **JSON 백업 / 복원**: Android 앱의 `SekaiData` JSON과 **100% 호환**
  - 내보내기(`sekai-record-backup-YYYY-MM-DD.json`) · 클립보드 복사 · 파일에서 복원(검증 + 확인 대화상자)
  - Android 앱에서 내보낸 백업을 그대로 복원할 수 있고, 여기서 내보낸 백업을 Android 앱에서 복원할 수 있습니다.
- **한섭 전곡 DB 다시 동기화** (빠진 곡 · 빈 레벨만 채워 넣기, 내 기록은 유지)
- **문의하기 (v1.5.1)**: 버튼을 누르면 외부 메일 앱 대신 **앱 안의 문의하기 모달**이 열립니다.
  - 입력: **제목**(필수 · 1~60자 · 글자 수 표시) · **내용**(필수 · 1~1000자 · 글자 수 표시) · **회신받을 이메일/아이디**(선택 · 로그인 중이고 실제 이메일 계정이면 그 이메일만 자동 채움 — v1.5.4 부터 합성 이메일 계정에도 `@아이디`를 자동으로 채우지 않음)
  - 작성자 표시 이름(`authorName`)은 **닉네임 → `회원` → `비회원`** 순서로 정해집니다(v1.5.4: 로그인 아이디를 표시 이름 · 회신처 기본값으로 쓰지 않음 · 옛 문의 문서의 `@아이디` 표시 이름은 `회원`으로 가림)
  - 전송하면 Firestore `inquiries/{inquiryId}` 에 `{ title, body, status: 'open', authorUid, authorName, contact, platform: 'web', appVersion: '1.5.1', createdAt }` 를 만듭니다. **비회원도 보낼 수 있고**(`authorUid: 'guest'`), 성공하면 "문의가 접수됐어요!" 토스트와 함께 모달이 닫힙니다.
  - 전송에 실패하면 *"문의를 보내지 못했어요. 잠시 뒤 다시 시도해 주세요."* 안내만 보여 줍니다 (v1.5.3: 문의 이메일 주소 · `mailto:` 보조 링크는 화면에서 제거).
- **홈 화면에 추가** 안내(아이폰 Safari · 안드로이드 Chrome · PC), 그리고 "모든 기록은 이 브라우저(기기)에만 저장돼요." 안내
  (설정 탭에서 공개를 켠 경우에만 클라우드에 올라간다는 설명 포함)

### 3-2. 관리자 전용 `문의` 탭 (v1.5.1 · `pjs_0616` 로그인 시에만)
- 일반 유저 · 비로그인: 기존 5탭(**곡 기록 · 통계 · 커뮤 · 프로필 · 설정**) 그대로 — `문의` 탭은 DOM 에도 없습니다.
- **관리자(`pjs_0616`, 이메일 `pjs_0616@sekai-record.app`) 로그인 시에만** 모바일 하단 바 / PC 좌측 사이드바 **맨 오른쪽(맨 아래)** 에 **`문의`** 탭(6번째)이 추가됩니다. 로그아웃하거나 비관리자로 바뀌면 즉시 숨겨지고, `문의` 탭에 있었으면 `곡 기록`으로 자동 이동합니다.
- 화면: 필터 칩 **`전체 · 미처리 · 완료`**(건수 표시) + 새로고침 버튼 · 최신순 목록 카드(제목 · 상태 배지 `미처리`/`완료` · 작성자 · 플랫폼 `웹`/`앱` · 날짜 · 내용 미리보기) — PC(900px 이상)에서는 2열 그리드.
- 상세 모달: 제목 · 전체 내용 · 작성자 · 회신처 · 플랫폼 · 버전 · 접수/처리 시간 · **`완료 처리` ↔ `미처리로 되돌리기`**(`status` · `updatedAt` 저장) · **관리자 메모**(`adminNote` 저장) · 빨간 **삭제** 버튼(확인 후 `deleteDoc`).
- 모바일 6탭일 때도 390px 너비에서 라벨이 잘리거나 넘치지 않게 폰트 · 패딩을 살짝 조정합니다(`.tabbar.has-admin-tab`).

- **`사이트 점검 모드` 카드 (v1.1.4)**: `문의` 탭(`문의 | 신고` 세그먼트) 맨 위에 관리자 전용 점검 스위치 카드가 있습니다 — 현재 상태 배지(`정상 운영 중` / `점검 중`), `점검 안내 문구`(최대 300자), `예상 완료 시간`(선택 · 최대 80자), `점검 모드 켜기`(빨강) / `점검 모드 끄기`(파랑) 버튼(확인 대화상자 후 `siteConfig/status` 저장). 자세한 동작은 아래 **10. 원격 점검 모드** 를 보세요.
- **`문의 | 신고` 세그먼트 토글 (v1.1)**: `문의` 탭 상단에 세그먼트가 생겨 **`문의`**(기존 그대로: `전체 · 미처리 · 완료`, 메모, 완료/되돌리기, 삭제)와 **`신고`** 를 나눠 봅니다. 각 세그먼트에는 **미처리 건수 빨간 배지**가 붙습니다.
- **`신고` 세그먼트 (v1.1)**: 필터 칩 `전체 · 미처리 · 완료` · 최신순 카드(PC 2열) — 각 카드에 **`게시물` / `프로필` 대상 배지**, 신고 사유 칩, 상세 내용, 신고 대상(제목 · 카테고리 · 작성자 · 미리보기), 신고자 · 플랫폼 · 날짜, 상태 배지.
- **신고 상세 모달 (v1.1)**: 신고 대상 · 사유 · 상세 · 신고자/시간과 **관리자 메모**, 그리고 — 게시물 신고는 **`원본 글 보기`**(커뮤 게시판 상세 열기 · 사진도 그대로 표시) · **`글 삭제`**(확인 후 `posts/{postId}` 삭제 · 댓글·좋아요 best-effort 정리), 프로필 신고는 **`프로필 보기`** · **`프로필 삭제`**(확인 후 `profiles/{uid}` 삭제) — **`완료 처리` ↔ `미처리로 되돌리기`**, **`신고 기록 삭제`**.
### 3-1. 프로필 탭 — 프로필 배너 · 사진 · 편집 · 테마 (v1.4.2)
- **프로필 배너**: 최애 유닛 그라디언트 위에 아바타 · 닉네임 · 랭크 · 유닛 · 최애 캐릭터 · 한 줄 메모 미리보기
- **프로필 사진**: 카드 맨 위에서 사진 선택 · 미리보기 · 삭제 (정사각형 160×160 JPEG, 자동 저장). 로그인 전에도 바로 바꿀 수 있어요.
- **프로필 편집**: 닉네임(기본 `이치카 팬`), 플레이어 랭크, 즐겨찾는 유닛(기본 `Leo/need`), 최애 캐릭터(기본 `호시노 이치카`), 한 줄 메모 · 프로필 저장 (설정 탭에서 이동) (**v1.1 중복 닉네임 방지**: 공백을 지우고 대소문자를 무시했을 때 다른 계정의 공개 프로필과 닉네임이 같으면 저장을 막고 *"이미 사용 중인 닉네임이에요. 다른 닉네임을 써 주세요."* 를 보여 줍니다. 본인 기존 닉네임은 그대로 허용하고, 오프라인 등으로 확인하지 못하면 그대로 저장합니다)
- **테마 설정**: 유닛 강조 테마 6종(기본 Leo/need 별하늘 블루 `#33AAEE` / `#0D1B2A`), 화면 모드 **시스템 · 다크 · 라이트**(v1.5.2부터 신규 방문 기본은 **라이트**, 이미 저장된 선택은 그대로 유지). 바꾸면 즉시 저장되고 공유 중일 때 자동 동기화됩니다.
- 설정 탭에는 사진 · 편집 · 테마를 중복으로 두지 않고, 계정 · 내 공유 카드 · 데이터 백업/복원 · 한섭 전곡 DB 재동기화 · 문의하기 · 버전 정보 · 설치 안내만 깔끔하게 유지합니다.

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
   - v1.5.5 부터는 페이지 · 앱 셸(JS · CSS · 데이터)을 **네트워크 우선(실패 시 캐시 폴백)** 으로 받아 오므로, 새 버전을 올린 뒤 **새로고침 한 번**이면 최신 버전이 바로 뜹니다. (v1.5.4 이하의 옛 Service Worker 에서 올라가는 첫 전환은 두 번 새로고침이 필요할 수 있습니다)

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
3. `sw.js` 의 `VERSION` 도 올립니다. (예: `v1.5.5` → `v1.5.6`) → 새 파일을 캐시로 내려받습니다.
   `data/constants.json` · `data/jackets.json` · `data/song_meta.json` 도 바꿨다면 함께 버전을 올려 주세요.
4. 커밋 · 푸시하면 끝. (v1.5.5 부터 Service Worker 가 네트워크 우선이라 **새로고침 한 번**이면 새 버전으로 바뀝니다)

---

## 데이터 · 출처

- `data/songs_kr.json`: [Sekai-World/sekai-master-db-kr-diff](https://github.com/Sekai-World/sekai-master-db-kr-diff) (한국 서버 마스터 DB 미러) 기준
  654곡 · 3,389채보, 기준일 2026-12-24 (KST). 텍스트 메타데이터(제목 · 원제 · 아티스트 · 유닛 · 난이도 레벨)만 수록하며
  앨범 아트 · 음원 파일은 포함하지 않습니다.
- `data/constants.json`: 거병 세카이(`https://drmiku.top/data/level-plus.json`)가 공개하는 **셐포스(sekai-force) 난이도 상수(Level+)** 원본을 우리 `kr_N` 키로 옮긴 것 (출처 `sekai-force`, `updatedAt 2026-10-21`, 631 / 654곡).
- `data/jackets.json`: [Sekai-World/sekai-master-db-kr-diff](https://github.com/Sekai-World/sekai-master-db-kr-diff) `musics.json` 의 `assetbundleName` 에서 만든 공식 자켓 이미지 URL (`https://storage.sekai.best/<bucket>/music/jacket/<assetbundleName>/<assetbundleName>.webp`).
- `data/song_meta.json`: 곡 분류 — 하코: JP 공식 `sekai-master-db-diff` `musics.json` `isNewlyWrittenMusic` / 공모전: rilakbest.com 분류 / 원곡: 기존곡 · 커버곡 (Android v1.4 와 동일) · 일섭 공식 `+`: JP `musicDifficulties.json` `isPlus`.
- 이 앱은 비공식 팬메이드 기록장이며 **프로젝트 세카이** 및 그 권리자는 각 소유자에게 있습니다.
- Android 앱 `세카이 레코드` 와 같은 JSON 데이터 구조(`schema: 1`) · 같은 Firestore 스키마(`profiles/{uid}`, `posts/{postId}`, `posts/{postId}/comments`, `posts/{postId}/likes`, `inquiries/{inquiryId}`)를 사용합니다.

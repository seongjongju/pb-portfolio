# QA — 검수 체크리스트

## 뷰포트
다음 6개 화면 너비에서 검수한다(승인 완료, 단위 CSS px).
| 구분 | 너비 |
|---|---:|
| 소형 모바일 | 360 |
| 일반 모바일 | 390 |
| 태블릿 | 768 |
| 소형 데스크톱 | 1024 |
| 데스크톱 | 1440 |
| 대형 데스크톱 | 1920 |

각 화면에서 전체 페이지, Hero 시작/중간/끝, Projects, 상세, Case Studies, Contact, Pill을 스크린샷 또는 실제 DOM으로 점검. 320px 및 브레이크포인트 인접 너비는 추가 점검 권장.

## 기능
- [ ] 최초 로딩, 재방문, 새로고침, 느린 네트워크에서 본문 접근
- [ ] 모든 메뉴/카드/상세/뒤로 가기/외부 링크 동작
- [ ] `/projects/:slug` 직접 접근·새로고침 및 없는 slug 처리
- [ ] 스크롤 위치와 현재 메뉴 상태 정상
- [ ] 메인 시작·중간·끝에서 진행 바 0·50·100%, 역방향·앵커·리사이즈·목록 복귀 후 재계산
- [ ] PC 좌측 세로·모바일 상단 가로 표시, 차콜·밝은 배경에서 대비, Pill·본문·포인터·탭 순서 보존
- [ ] 3단계 Lenis 및 reduced-motion에서 실제 위치와 진행률 일치, 이중 RAF 없음
- [ ] 빈 이미지/누락 필드/긴 제목에도 레이아웃 안정
- [ ] 텍스트 마그네틱 역할별 반경·이동 한도, 화면 밖 제외, 좌표 캐시, 포인터 종료 후 탄성 복귀
- [ ] PC·모바일 300vh Hero에서 PORTFOLIO. 마스크 및 스크롤 전환, 터치 스크롤 제스처 보존
- [ ] 글래스 내부 8px/hover 16px 커서, Hero 안팎 역스크롤 표시, 배경 반전 대비, 터치 미표시
- [ ] Hero 좌우 콘텐츠 여백이 본문 `--gutter`와 일치하고 배경/글래스는 화면 전체 폭 유지
- [ ] Pill Sliding 인디케이터가 hover/focus에서 해당 항목으로 이동하고 해제 시 현재 섹션으로 복귀, Pill 글자 마그네틱 없음
- [ ] WORKS 안 PUBLISHING 벤토 카드 고정 회전·hover 정렬·모바일 0도, DEVELOPMENT 목록과 전체 행 링크
- [ ] 본문/타이틀 Wave Reveal 재진입·역재생, 상세 pin/cover 및 역스크롤, 카드 등장 효과
- [ ] 메인/상세 Lenis 앵커 이동·ScrollTrigger·진행 바 연동 및 페이지 전환 후 정리
- [ ] Hero→ABOUT→PUBLISHING→DEVELOPMENT→Cases→Contact 배경/전경 전환과 역스크롤 복귀
- [ ] 상세 썸네일 contain/dim/오버레이, 정보 유형별 필드, 하단 목록 복귀, 상세에서 글래스 미실행

## 반응형/디자인
- [ ] 모든 검수 너비에서 가로 스크롤·텍스트 잘림·겹침 없음
- [ ] 모바일 터치 스크롤 및 safe-area, Pill이 본문 가리지 않음
- [ ] 모바일 터치 모션 및 태블릿 레이아웃
- [ ] 일관된 토큰/폰트, 프로젝트 이미지 비율 유지

## 접근성
- [ ] 시맨틱 landmark 및 제목 순서
- [ ] 탭 이동, focus-visible, Enter/Space, 상세 복귀 후 적절한 포커스
- [ ] 이미지 alt, 장식 요소 aria-hidden, 필요한 라벨
- [ ] 텍스트 대비(일반 4.5:1, 큰 텍스트 3:1 권장)
- [ ] prefers-reduced-motion, 확대 200%, hover 미지원 상태

## 성능과 안정성
- [ ] WebGL 미지원/초기화 실패에 정적 fallback
- [ ] RAF/observer/listener/Geometry/material/texture 정리
- [ ] 화면 크기에 맞춘 DPR 제한 및 이미지 크기 최적화
- [ ] 이미지 로딩으로 과도한 레이아웃 이동 없음
- [ ] 불필요한 애니메이션/번들/네트워크 요청 없음
- [ ] 콘솔 오류, 404, React 경고 없음
- [ ] build/typecheck/lint 실제 실행 결과 기록

## 검증 방식
Codex 브라우저 검증과 사용자 직접 검수 병행(확정). Chromium 우선, 가능하면 Firefox/Safari 계열 및 실제 모바일 검증. 미실행 환경은 명확히 표시. Lighthouse 등의 측정값은 실제 실행 환경과 함께 기록하며 임의로 성공 수치 작성 금지.
Cloudflare Pages 배포 후에는 새로고침·정적 리소스 응답·상세 직접 접근을 확인한다. 배포 전 검증과 실제 배포 후 검증을 구분한다.

## 1단계 검증 기록

- Windows, Node.js 20.20.2, npm 10.8.2에서 `npm install --engine-strict`, `npm run typecheck`, `npm run lint`, `npm run build` 성공.
- Chrome 158 헤드리스에서 개발 서버의 메인 렌더링 확인. 로컬 프로덕션 미리보기에서 위 6개 너비 모두 샘플 목록과 상세의 가로 넘침, 목록 → 상세 → 브라우저 뒤로 가기, Sass 배경색 적용을 DOM으로 검사해 통과했다.
- 상세 URL 직접 진입·새로고침, 없는 slug 안내와 목록 복귀를 확인했다. 검사 중 콘솔 오류·경고, 런타임 예외, HTTP 오류 응답은 관찰되지 않았다.
- 이번 검수 범위는 기반 화면이다. 완성 섹션의 시각 검수, 실제 모바일 및 다른 브라우저 검수는 후속 단계에서 진행한다.

## 2단계 검증 기록

- Windows / Chrome 158. 개발 서버 메인과 로컬 프로덕션 미리보기를 열었다. `npm run typecheck`, `npm run lint`, `npm run build` 모두 성공했다.
- 승인된 여섯 너비, 높이 850 CSS px에서 메인 가로 넘침과 Hero 제목 오른쪽 경계를 검사했다. 각 너비에서 전체 스크롤 0·50·100%, 진행 바 방향, 포인터 통과 및 탭 제외, Pill 현재 섹션 갱신을 확인했다.
- 샘플 카드 진입, 뒤로 가기와 목록 링크를 통한 원래 카드 포커스 복귀, 상세 URL 직접 접근·새로고침·없는 slug를 확인했다. 키보드로 바로가기 → Projects → 첫 카드 → 상세 제목 포커스까지 검증했다.
- 최초 검사에서 해시 이동 후 브라우저 뒤로 가기 시 포커스가 본문에 남았다. React Router 링크로 이력을 통일하고 복귀한 화면에서 카드에 포커스를 주도록 수정한 뒤 재검사했다. Hero 제목 끝의 마침표 줄바꿈도 컨테이너 기준 글자 크기로 바로잡았다.
- 검증 중 콘솔 오류·경고, 런타임 예외, HTTP 오류 응답은 관찰되지 않았다. 실제 터치 기기·Safari·Firefox, Lenis 구동 중 진행률과 연속 배경 전환은 후속 검수 대상이다.

## 추가 요구사항 브라우저 검증

- Edge headless에서 390×850으로 300vh Hero(2550 CSS px), PORTFOLIO. 스크롤 중간 타이틀 전환, 글래스 렌더링, 터치 스크롤(스크롤 위치 285px 이동)을 확인했다. 터치 환경에서 커서는 숨겨졌다.
- 360, 390, 768, 1024, 1440, 1920px에서 메인 가로 넘침이 없었다. Hero 콘텐츠 오른쪽 여백은 `--gutter` 적용 상태를 확인했다.
- 데스크톱에서 Hero 종료 후 커서 표시, 역스크롤 시 숨김, 링크 hover 시 8px→16px, Pill `Projects` 이동, 프로젝트 카드→상세 이동을 확인했다. 섹션 제목 글자 마그네틱 이동은 17px로 관찰됐다(25px 한도 이내).
- uncaught 런타임 예외는 관찰되지 않았다. 터치 기기 실기기 검수는 아직 수행하지 않았다.

## 통합 수정 및 포매팅 검증

- Chromium headless에서 360, 390, 768, 1024, 1440, 1920px 너비의 메인 화면 가로 넘침이 없었다. DEVELOPMENT 목록이 모바일 너비에서도 유지되고 CONTACT에 Archivo Black이 적용됨을 확인했다.
- 본문 진입 뒤 포인터가 표시되고 Pill 위에서도 네비게이션보다 앞에 나타났다. Hover 인디케이터 이동, Pill 글자 마그네틱 제외, 프로젝트 상세 직접 진입 시 pin·하단 복귀 버튼, 커서 표시, 글래스 캔버스 미생성을 확인했다.
- Prettier로 `src`의 TS/TSX/SCSS/CSS를 포맷했다. `format:check`, Oxlint, TypeScript 검사 및 프로덕션 Build를 통과했다. Build 출력에 기존 청크 크기 경고가 있다.
- 마우스·터치 입력 실기기, 모든 Wave 구간의 역재생, 전체 섹션 배경 전환의 시각적 검수는 이번 브라우저 세션에서 전부 확인하지 않았다.
- 최종 개발 서버 새로고침에서 메인 Hero, 메뉴 5개, PUBLISHING 5개, DEVELOPMENT 1개 렌더링과 브라우저 오류 로그 미발생을 확인했다.

## 모바일 글래스 및 Contact 개선 (2026-12-13)

- 기존 글래스는 모바일에서도 전역 pointermove/pointerdown 좌표를 받고 본문용 렌즈로 전환됐다. PC는 `width > 60.5rem` + `hover: hover` + `pointer: fine`에서 기존 경로를 사용하고, 나머지는 Hero 내부의 독립 캔버스를 사용한다. 미디어 변경 시 이전 인스턴스를 정리한다.
- 모바일은 기존 Geometry·굴절 재질을 재사용해 중심 85%/50%, 지름 120vw로 배치한다. 배경만 굴절시키고 타이포 뒤에서 표시하며 Hero 시각 영역으로 자른다. 포인터 추적은 등록하지 않는다.
- 기존 Hero ScrollTrigger 타임라인 70~100% 구간에서 반지름 배율과 호스트 opacity를 1→0으로 변경한다. 위치 이동 없이 역재생되며, 소멸 시 글래스 ticker를 해제하고 복귀 시 재등록한다. Hero 타이포 타이밍은 유지했다.
- 기존 Hero는 300vh/100vh를 사용하고 Reveal 시작점은 innerHeight, 종료점은 문서 높이로 계산했다. 모바일 Hero는 300svh/100svh로 안정화했다. Contact는 가시 뷰포트 기준으로 시작·종료점을 함께 계산하고 실제 최대 스크롤보다 1px 앞에서 완료되도록 제한했다. 모바일 Contact에 min-height 70svh와 max(8rem, 24svh)+하단 safe-area 여백을 적용했다. PC Contact 규칙은 유지했다.
- visualViewport 높이 변화는 스크롤 종료 후 200ms 지연하여 2px 이상 차이가 있을 때 Lenis.resize와 ScrollTrigger.refresh/update에 반영한다. 타이머와 리스너는 정리한다. 기존 Lenis ticker·scroll 동기화는 유지한다.
- Edge headless 에뮬레이션에서 360/390/768/1024/1440/1920px 너비를 검사했다. 가로 넘침 없음, 모바일 최초 캔버스 표시, 소멸 중 opacity 0.5→0, 역스크롤 시 1 복귀, 소멸 후 WebGL draw 호출 중단, Contact의 모든 Wave 글자 0% 도달을 확인했다. 390×700 높이 변경, 850×390 방향 전환, reduced-motion에서도 Contact 노출을 확인했다.
- PC Hero·본문 포인터 이동 시 렌더링 갱신을 확인했다. 터치 전후 모바일 글래스의 행렬은 동일했다. 동일 페이지에서 크기·터치 입력 모드를 5회 전환했을 때 캔버스는 1개, ScrollTrigger는 36개로 유지됐다. 모바일 메뉴의 Contact 이동·자동 닫힘, 상세 진입 시 캔버스 0개·메인 복귀 시 1개를 확인했다. 수집한 런타임 예외와 브라우저 오류 로그는 없었다.
- TypeScript 독립 검사, Oxlint, 프로덕션 빌드, 수정 소스 Prettier 검사를 통과했다. 기존 heroMotion 청크 500kB 초과 경고는 남아 있다.
- 실제 휴대전화와 Safari/Firefox는 미검증이다. 주소창·도구 모음의 실제 확장/축소와 safe-area 동작은 실기기에서 추가 확인해야 한다. 에뮬레이션은 화면 높이 변경을 확인한 것이며 실제 브라우저 바 문제의 재현으로 간주하지 않는다.

## 시네마틱 스크롤 리뉴얼 (2026-12-13)

이번 요청이 앞선 300vh Hero와 리퀴드 글래스 검수 기준을 대체한다. 설치된 Ponytail 5.4.0을 적용했다. Edge에서 https://www.13g.fr/ 의 1440×850과 390×844 화면을 열어 큰 활자와 그래픽이 화면 전체로 확장된 뒤 소개로 이어지는 흐름을 확인했다.

- Hero.tsx, heroMotion.ts, _hero.scss에서 Archivo Black으로 SEONGJONGJU를 배치한다. 두 번째 O의 내부 반경과 베이스라인을 Canvas에서 측정한다. 세로 화면에서는 SEONG / JONGJU 두 줄이다. 원래 HTML인 ABOUT을 글자 내부에서 점차 노출한다.
- 스크롤 거리 합계는 PC 오프닝 650vh와 엔딩 250vh, 모바일 450svh와 175svh다. 고정 화면은 100dvh를 쓰며 본문이 넘치면 읽을 거리를 별도로 더한다. 844×390 가로 화면에서 ABOUT을 읽도록 110px를 추가했다. CSS sticky와 실제 문서 위치를 사용한다.
- HomePage.tsx, Projects.tsx, main.scss에서 ABOUT 뒤에 기존 퍼블리싱 WORKS를 두고 개발 PROJECTS와 CASE STUDIES 순서를 유지했다. Contact 조립이 끝나면 HTML과 기존 맨 위로 링크가 남는다. 실제 연락처·이메일은 원본에 없으며 공개 준비 중 안내를 유지했다.
- wind.ts와 pageBackdrop.ts에서 한 렌더러로 두 장면을 그린다. 현재 콘텐츠의 줄바꿈, 글자, 테두리, 배경은 DOM 좌표를 다시 그리는 기존 Canvas 방식으로 처리한다. 별도 DOM 캡처 의존성과 SVG foreignObject의 폰트 임베딩이 필요 없다. 임의의 CSS 효과까지 지원하는 범용 캡처는 아니다. 새 콘텐츠가 들어오면 실제 HTML과 전환 직전 프레임을 다시 비교한다.
- GLSL 노이즈 경계와 고정 시드 1327의 파편·먼지를 재사용한다. PC 56,000점, 모바일 28,000점이고 DPR 상한은 각각 1.5와 1이다. 초기 화면에서 wind 청크 요청은 0건이었다. 확대 시 모듈을 가져오며 첫 전환에서 WebGL을 생성한다. WebGL2 미지원 또는 논리 코어 2개 이하에서는 CSS 대각선 마스크, 동작 줄이기에서는 일반 문서로 동작한다.
- App.tsx, PageNavigation.tsx, PointerCursor.tsx, pageScroll.ts, sectionMotion.ts, pointerText.ts에서 앵커, 포커스, 배경, Reveal을 연결했다. 새로고침은 현재 탭의 sessionStorage에 보관한 메인 스크롤 위치를 복원한다. 비공개 설정에서 저장을 차단하면 브라우저 기본 동작을 사용한다. 상세에서 돌아올 때 Lenis 한도를 먼저 갱신한다.
- liquidGlass.ts, heroBackdrop.ts, heroTypography.ts, HeroTitleLine.tsx는 제거했다. 패키지 설치·제거와 lockfile 변경은 없다. 기존 lockfile의 resolved 127건은 모두 npm 공식 레지스트리 HTTPS URL과 integrity 값이 있다. 외부 스크립트를 추가하지 않았다. 별도 취약점 DB 대조는 수행하지 않았다.

### 브라우저 검증

- Windows Edge 159 headless 프로덕션 미리보기에서 360×800, 390×844, 768×1024, 1024×768, 1440×850, 1920×1080과 844×390을 검사했다. 이름과 O 확대, ABOUT 처음과 끝, 전체 침식, 작업물 노출, 배경 전환, 조립, 최하단 진행률 100%, 역방향 복원, 문서 가로 넘침 검사를 통과했다. 390×844에서는 ABOUT 1688px, WORKS 3798px, CONTACT 완성 7191px, 최하단 7824px였다.
- PC 커서 8px와 링크 hover 16px, WORKS 카드 정렬, 개발 행 화살표 이동, Pill 및 모바일 Popover 이동을 확인했다. 퍼블리싱·개발 상세 뒤로 가기와 목록 링크에서 원래 카드로 복귀했다. 상세에는 전환 캔버스가 없고 메인에는 하나만 있었다. 1440×850에서 4830px와 9630px에 새로고침한 뒤 두 장면 모두 같은 위치로 돌아왔다.
- 모바일 에뮬레이션 터치 입력으로 420px 이동했다. 침식·조립 중 28,000점 drawArrays 호출을 확인했고, 그 밖의 유지 구간과 목록·최하단에서는 호출 수가 증가하지 않았다. 역방향 재진입 시 다시 증가했다. 높이 710→850px 변경 시 최하단과 완료 상태를 유지했다. WebGL2 미지원, 컨텍스트 강제 손실·복원, reduced-motion도 확인했다. 최종 프로덕션 검증 중 콘솔 오류와 런타임 예외가 없었다.
- RTX 2060 SUPER, DPR 1에서 390×850과 1440×850으로 각 전환을 1.4초씩 스크롤했다. requestAnimationFrame 평균은 네 구간 모두 반올림 60fps였다. 두 전환 직후 CDP Runtime.getHeapUsage의 JS 사용량은 각각 약 16.9MB와 7.5MB였다. 개별 시점 수치이며 최대 사용량, GPU 메모리, 장기 누수 검증은 아니다.
- npm run typecheck, npm run lint, 수정 파일 Prettier, npm run build 통과. 메인 JS 432.17kB / gzip 144.16kB, wind JS 532.26kB / gzip 132.31kB, CSS 67.06kB / gzip 20.64kB. wind 청크 500kB 초과 경고가 남는다. 로컬 미리보기는 http://127.0.0.1:4180/ 이다.
- 실제 휴대전화 GPU 성능, 주소창과 하단 도구 모음, 안전 영역, iOS Safari 및 Firefox는 미검증이다. 모바일 수치는 PC GPU를 사용하는 브라우저 에뮬레이션에서 측정했다.

## 상세 페이지 전환 및 개발 프로젝트 데이터 (2026-12-13)

- Ponytail을 적용했다. 기존 GSAP Flip과 React Router로 WORKS 표지와 PROJECTS 제목의 단어별 출발·도착 위치를 측정한다. 상세 전환 중에는 Lenis와 중복 클릭을 잠그고 완료·중단 시 레이어와 리스너를 정리한다. 직접 접속은 상세 콘텐츠 등장, 원본이 화면 밖이면 페이드, reduced-motion은 짧은 페이드로 처리한다.
- Coffee Order App, Cine AI, Pigeon Life를 01–03으로 추가하고 기존 개발 샘플과 퍼블리싱 목록을 보존했다. 세 상세 페이지에서 서비스·GitHub 앵커 수가 각각 2·1·0이고 href가 제공된 값과 일치했다. 외부 서비스의 가동 여부는 확인하지 못했다.
- Edge 프로덕션 미리보기에서 360·390·768·1024·1440·1920px의 표지 및 제목 전환, 상세 진입·목록 복귀, 브라우저 뒤로·앞으로 가기, 연속 클릭을 검증했다. 같은 너비에서는 원래 목록 스크롤 위치로 돌아왔고 상세 제목과 원래 링크가 각각 포커스를 받았다. 가로 넘침과 메인 로딩 화면 재실행은 관찰되지 않았다.
- 실제 포인터 이벤트 및 에뮬레이션 터치로 진입·복귀, 상세 새로고침 후 복귀, 전환 도중 뒤로 가기, 세로→가로 전환, 원본이 화면에 없는 경우와 reduced-motion을 확인했다. Lenis 잠금 해제 후 스크롤이 재개됐다. 실제 휴대전화 및 Safari·Firefox는 미검증이다.
- TypeScript, Oxlint, 수정 소스 Prettier, 프로덕션 빌드를 통과했다. 기존 Wind 청크의 500 kB 초과 경고가 남는다.

## Cinematic Counter 로딩 화면 (2026-12-13)

WORKS 카드 h4와 PROJECTS 행 타이틀의 hover/focus-visible 밑줄 선언을 _work.scss에서 제거했다. 브라우저에서 두 타이틀의 hover text-decoration-line=none을 확인했고 빌드를 통과했다. 기존 키보드 포커스 outline은 유지된다.

development-sample과 퍼블리싱 상세 및 WORKS/PROJECTS 목록 타이틀의 글자 단위 래퍼가 단어 중간 줄바꿈을 만들었다. PointerText에 keepWords 옵션을 추가하여 타이틀만 공백 단위 nowrap 묶음을 사용하도록 했다. 내부 글자 Reveal 구조는 유지한다. 360/390/768/1440px에서 개발·퍼블리싱 상세 및 목록의 단어 묶음과 가로 넘침 없음을 확인했고 타입·Oxlint·빌드를 통과했다.

상세 복귀 버튼의 display:block이 공통 알약 버튼의 flex 정렬을 덮어써 썸네일 버튼 문구가 위로 치우쳤다. main.scss의 detail__back을 display:flex로 수정해 align-items:center가 적용되도록 했다. PC·모바일 브라우저에서 상하 여백을 확인하고 빌드를 통과했다.

후속 요청으로 HERO View work, CONTACT Back to top, 상세 상·하단 및 없는 상세 안내의 ← Back to list를 공통 MagneticLink 알약 링크로 변경했다. 흰색 계열 배경과 어두운 글자·둥근 테두리를 적용했다. 기존 React Router 이동을 유지하고, fine pointer/hover 및 동작 줄이기 미설정 환경에서만 버튼 전체에 최대 10px 이동을 적용한다. 이탈·스크롤·리사이즈·누름에서 복귀하며 미사용 때 상시 RAF는 없다. 기존 텍스트 마그네틱은 계속 비활성 상태다. Contact Wind 표면에도 둥근 배경·테두리를 그리도록 pageBackdrop.ts를 보정했다. PC 네 위치에서 10px 이동과 0 복귀, Works·최상단·원래 카드 이동, 모바일·reduced-motion 미이동과 가로 넘침 없음, 콘솔 오류 없음을 확인했다. 타입·Oxlint·포맷·빌드를 통과했다.

후속 요청으로 커스텀 포인터의 ABOUT 이후 노출 조건을 제거해 HERO부터 본문과 동일한 8px/링크 hover 16px 포인터를 사용한다. App.tsx에서 mountPointerText 등록을 해제하여 메인·상세의 텍스트 마그네틱을 일시 비활성화했다. 글자 래퍼와 Reveal/Wave는 유지했다. PC HERO 일반·링크 hover, 메인·상세 글자의 translate 미적용, 터치 포인터 숨김을 브라우저에서 확인했다. TypeScript·Oxlint·빌드를 통과했다.

후속 요청으로 HERO의 SEONG / JONGJU 두 줄 배치를 PC부터 전 너비 공통으로 변경했다. _hero.scss의 화면비 조건을 제거하고 중앙 정렬·블록 행을 기본 적용했다. 390/1440/1920px의 행 분리와 PC O 확대 진입을 브라우저에서 확인했고 빌드를 통과했다.

후속 요청으로 메인 페이지 새로고침은 세션 저장 여부와 관계없이 로딩을 실행하도록 변경했다. 상세 직접 접속·새로고침과 상세에서 메인 복귀는 계속 생략한다. main.tsx에서 PerformanceNavigationTiming의 reload 유형을 확인한다. 브라우저에서 메인 재실행·완료 후 잠금 해제, 상세 새로고침·복귀 생략을 확인했고 빌드와 Oxlint를 통과했다.

- 설치된 Ponytail 5.4.0을 다시 읽고 적용했다. LoadingScreen.tsx와 _intro.scss를 추가하고 main.tsx, App.tsx, Hero.tsx, heroMotion.ts, pageScroll.ts, main.scss를 연결했다. 패키지와 lockfile은 변경하지 않았다.
- 검은 배경 #0a0a0a, 하단 우측 Archivo Black 000~100 카운터, 하단 좌측 LOADING..., 상단 이름·연도와 2px 진행 바를 사용한다. PC 48px, 모바일 20px 좌우 여백이다. 자릿수별 숫자 열은 2/11/11개만 두고 순환한다. 한 진행값으로 숫자와 scaleX를 함께 갱신하며 별도 숫자 트윈을 누적하지 않는다.
- 진행률은 필수 준비 항목과 최소 1.2초를 결합한 준비 진행률이다. 다운로드 바이트 비율이 아니다. Archivo Black과 Pretendard 폰트 준비, HERO 첫 렌더와 부모 effect의 GSAP·ScrollTrigger·Lenis 초기화를 포함하는 두 프레임을 기다린다. 폰트 Promise가 거절돼도 진행하며, 미완료 상태가 지속되면 8초에서 대체 전환한다. 11초 안전 타이머도 둔다.
- 100에서 상단·카운터를 위로 걷고, 진행 바 경계와 같은 위치에서 로딩 패널을 위로 걷어낸다. PC 1.5초, 모바일 1초 타임라인에 HERO 글자별 마스크 Reveal을 포함한다. 로딩을 거친 HERO는 기존 그룹 CSS 등장을 재실행하지 않는다. 동작 줄이기는 정수 숫자와 짧은 불투명도 전환을 사용한다.
- 로딩 동안 실제 사이트를 inert/aria-busy로 처리하고 overlay에 포커스를 둔다. html 스크롤과 Lenis를 잠근다. 완료·안전 종료·cleanup에서 루트 속성과 리스너·ticker·트윈을 정리하고 Lenis를 시작한다. 완료 후 overlay DOM은 제거되며 ScrollTrigger를 refresh한다.
- 최초 문서가 메인인 경우에만 sessionStorage 키 portfolio:intro:played를 검사하고, 로딩 및 HERO 전환이 끝난 후 1을 기록한다. 상세 직접 진입과 그 문서에서의 메인 복귀는 생략한다. 같은 세션 새로고침 시 기존 스크롤 복원이 유지된다. 저장소를 사용할 수 없어도 사이트 진입은 가능하다.
- 기존 ProjectCover의 lazy 이미지 정책을 유지했다. heroMotion은 로딩 중 Wind 모듈을 요청하지 않는다. 로딩 종료 뒤 기존 확대·침식·조립 흐름을 다시 사용한다.
- index.html에 빈 root의 초기 검정 배경을 두어 앱 코드와 스타일을 받는 동안 흰색 바탕이 나타나지 않도록 했다.

### 검증 기록

- Windows Edge 159 headless 프로덕션 미리보기, DPR 1에서 360/390/768/1024/1440/1920px 너비를 검사했다. 로딩 중 휠·PageDown 이후 scrollY=0, 사이트 inert=true를 확인했다. 숫자·진행 바의 수집 프레임별 값은 허용 오차 0.0001 이내로 일치했다. 100일 때 숫자 열 위치는 -1em/0em/0em이고 저장 키는 아직 없었다. 완료 후 저장 값 1, inert=false, aria-busy=false, overlay 0개, 글자 transform 잔존 없음, HERO CSS 애니메이션 0개를 확인했다.
- 여섯 너비에서 문서·카운터 가로 넘침이 없었다. 320×568에서도 끝 숫자가 화면 안에 들어왔고, 로딩 중 844×390 회전 후 정상 완료됐다. 기존 O 확대, ABOUT 완전 노출·Wind, 개발 목록, Contact 최하단 완성·전체 진행률 100%를 회귀 검사했다.
- 같은 세션 4830px에서 새로고침 시 로딩 없이 같은 위치로 돌아왔다. 퍼블리싱 상세 진입·뒤로 가기, 상세 직접 진입·목록 복귀도 생략되고 카드 포커스가 유지됐다. 별도 새 탭에서는 저장 값 null과 활성 overlay를 확인했다.
- 실제 폰트 네트워크 요청을 CDP로 2.5초 지연시켰을 때 1.7초 시점 진행률 49.95, fonts.status=loading, inert=true였다. 준비 후 정상 완료했다. 폰트 URL을 차단한 경우에도 fallback 글꼴로 완료됐으며 document.fonts.check는 false였다.
- fonts.load를 영구 대기하도록 주입한 경우 4.1초에 50%로 기다렸고, 8초 대체 전환 후 9.7초 검사 시 overlay와 잠금이 없었다. Promise 거절, sessionStorage getItem/setItem 예외, reduced-motion도 완료·스크롤 이동을 확인했다. 최종 정상 검수에서 런타임 예외와 콘솔 오류는 없었다.
- RTX 2060 SUPER의 PC GPU에서 로딩·전환 0.3~2.9초 사이 requestAnimationFrame 콜백 평균은 반올림 60fps였다. 완료 직후 CDP JS 힙 사용량 약 11.9MB로 관찰됐다. 실제 모바일 GPU와 최대 메모리 측정은 아니다.
- TypeScript, Oxlint, 수정 파일 Prettier, 프로덕션 빌드를 통과했다. 메인 JS 436.90kB / gzip 145.53kB, CSS 69.30kB / gzip 21.16kB. 이전 기록 대비 메인 gzip은 약 1.37kB 증가했다. Wind 청크는 기존 532.26kB / gzip 132.31kB이고 500kB 초과 경고가 남는다. 로컬 미리보기 http://127.0.0.1:4180/ .
- 실제 휴대전화, iOS Safari/Firefox, 실기기 주소창 변화와 안전 영역은 미검증이다. 모바일 결과는 브라우저 에뮬레이션이다.

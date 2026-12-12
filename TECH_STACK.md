# TECH_STACK — 기술 및 구조

## 확정 스택
React + TypeScript + Vite, SCSS + BEM + CSS @layer, npm, Lenis, 코드 기반 Geometry, Archivo Black, Cloudflare Pages.
SCSS는 Sass로 컴파일하고 React Router로 상세 경로를 연결한다. Three.js, GSAP(ScrollTrigger 포함), Lenis는 실제 3D·모션 구현 단계에서 설치한다.
백엔드, DB, API, 인증, 전역 상태 라이브러리 불필요. 패키지 버전은 실제 환경에서 호환성을 확인하고 lockfile로 고정한다.

## 폴더 구조 (승인된 기본값)
```text
portfolio/
  AGENTS.md
  PROJECT.md
  DESIGN.md
  INTERACTION.md
  TECH_STACK.md
  REQUIREMENTS.md
  ROADMAP.md
  QA.md
  public/
  src/
    assets/
    components/
    sections/
    pages/
    data/
    types/
    hooks/
    lib/
    styles/
    App.tsx
    main.tsx
  package.json
  package-lock.json
  vite.config.ts
  tsconfig.json
  index.html
```
기존 파일이 있다면 먼저 확인하고 유지한다. 빈 폴더를 미리 생성하지 않는다. 페이지 전용 구성은 해당 페이지 근처에 두며 공통 컴포넌트만 components에 둔다.

## 스타일 구조
@layer reset, base, layout, components, utilities, overrides; 순서를 한 곳에서 선언한다.
SCSS 모듈(@use)로 토큰과 mixin을 공유하고 BEM(block__element--modifier) 사용. JSX style은 동적 수치가 꼭 필요한 경우로 제한한다. 기본 UI는 CSS, 스크롤 타임라인과 3D에만 JS를 사용한다.

## 데이터 모델 (승인된 기본값)
Project: id, slug, title, type(publishing|development), category, summary, period?, contribution?, role?, responsiveness?, interactions?, process?, intent?, features?, decisions?, troubleshooting?, technologies[], thumbnail?, images[], liveUrl?, githubUrl?, contentStatus.
CaseStudy: id, title, problem, approach, solution, outcome?, beforeImage?, afterImage?, contentStatus.
검증되지 않은 필드는 생략 가능하며 카드/상세 모두 깨지지 않아야 한다. 같은 원본 데이터로 목록 및 상세를 구성한다.

## 개발 및 배포
npm install / npm run dev / npm run build / npm run preview.
독립 타입 검사는 npm run typecheck, 기존 Oxlint 검사는 npm run lint로 실행한다. Cloudflare Pages 빌드 명령은 npm run build, 출력은 dist다. /projects/:slug 직접 진입·새로고침 및 SPA fallback을 검증하고 없는 slug에는 오류 안내를 제공한다. 실제 배포는 사용자 승인 이후에만 진행한다.

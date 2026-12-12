import type { CaseStudy, Project } from '../types/portfolio'

export const projects: Project[] = [
  {
    id: 'sample-project',
    slug: 'sample-project',
    title: '브랜드 웹사이트',
    category: '브랜드',
    type: 'publishing',
    summary: '브랜드의 이미지와 소개 콘텐츠를 연결하는 화면 구성 예시입니다.',
    role: '반응형 화면 구성 (예시)',
    technologies: ['HTML', 'SCSS'],
    images: [],
    contentStatus: 'sample',
  },
  ...[
    ['editorial', '에디토리얼 아카이브', '콘텐츠', '기사 목록과 읽기 화면을 구성하는 예시입니다.'],
    ['catalogue', '제품 카탈로그', '카탈로그', '이미지와 제품 정보를 함께 탐색하는 화면 예시입니다.'],
    ['campaign', '캠페인 랜딩', '캠페인', '한 페이지에서 캠페인을 소개하는 구성 예시입니다.'],
    ['service', '서비스 가이드', '서비스', '안내 콘텐츠의 순서와 정보 구조를 보여주는 예시입니다.'],
  ].map(([name, title, category, summary]): Project => ({
    id: name,
    slug: name,
    title,
    category,
    summary,
    type: 'publishing',
    technologies: [],
    images: [],
    contentStatus: 'sample',
  })),
  {
    id: 'development-sample',
    slug: 'development-sample',
    title: '개인 개발 샘플 프로젝트',
    category: '개인 개발',
    type: 'development',
    summary: '개인 개발 프로젝트 정보를 입력하기 위한 임시 데이터입니다.',
    intent: '기획 의도 입력 예정',
    features: ['주요 기능 입력 예정'],
    decisions: ['기술적 의사결정 입력 예정'],
    troubleshooting: '트러블슈팅 사례 입력 예정',
    technologies: ['React', 'TypeScript'],
    images: [],
    contentStatus: 'sample',
  },
]

export const caseStudies: CaseStudy[] = [
  {
    id: 'sample-input-form',
    title: '공용 입력폼 개선',
    problem: '입력하면 안내 문구가 사라져 어떤 값을 작성 중인지 확인하기 어렵습니다.',
    approach: '필드 이름과 입력 예시의 역할을 분리합니다.',
    solution: '이메일 레이블을 입력란 위에 항상 표시하고 하단에 형식 안내를 둡니다.',
    outcome: '입력한 뒤에도 필드의 목적과 작성 형식을 함께 확인할 수 있습니다.',
    contentStatus: 'sample',
  },
]

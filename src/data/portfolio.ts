import type { CaseStudy, Project } from '../types/portfolio'
import { projectDetails } from './projectDetails'
import { workDetails } from './workDetails'
import workThumbnail0 from '../assets/images/works-thum_0.png'
import workThumbnail1 from '../assets/images/works-thum_1.png'
import workThumbnail2 from '../assets/images/works-thum_2.png'
import workThumbnail3 from '../assets/images/works-thum_3.png'
import workThumbnail4 from '../assets/images/works-thum_4.png'
import workThumbnail5 from '../assets/images/works-thum_5.png'
import workThumbnail6 from '../assets/images/works-thum_6.png'
import workThumbnail7 from '../assets/images/works-thum_7.png'
import projectThumbnail0 from '../assets/images/projects-thum_0.png'
import projectThumbnail1 from '../assets/images/projects-thum_1.png'
import projectThumbnail2 from '../assets/images/projects-thum_2.png'
import projectThumbnail3 from '../assets/images/projects-thum_3.png'
import projectThumbnail4 from '../assets/images/projects-thum_4.png'
import projectThumbnail5 from '../assets/images/projects-thum_5.png'
import projectThumbnail6 from '../assets/images/projects-thum_6.png'

const workYears = ['2026', '2026', '2026', '2026', '2026', '2025', '2025', '2025']
const workCategories = [
  '수출바우처',
  '회사홍보',
  '회사홍보',
  '프랜차이즈 랜딩페이지',
  '방탈출 카페',
  '프랜차이즈 랜딩페이지',
  '쇼핑몰',
  '비영리 기관',
]
const workArt = ['editorial', 'catalogue', 'campaign', 'service']
const workThumbnails = [
  workThumbnail0,
  workThumbnail1,
  workThumbnail2,
  workThumbnail3,
  workThumbnail4,
  workThumbnail5,
  workThumbnail6,
  workThumbnail7,
]
const projectSummaries = [
  '역방향 스크롤과 3D 천체 관찰로 경험하는 태양계 탐사',
  '나이스페이먼츠 연동 커피 주문 웹앱',
  '제미나이 API 연동 OTT웹 서비스',
  'React 기반 반응형 모바일 청첩장 웹 애플리케이션',
  'AI 활용 2D 장애물 피하기 웹 게임',
  '개인 프로젝트를 기록하는 웹앱',
  '비둘기 키우기 힐링 게임',
]
const projectThumbnails = [
  projectThumbnail6,
  projectThumbnail0,
  projectThumbnail1,
  projectThumbnail2,
  projectThumbnail3,
  projectThumbnail4,
  projectThumbnail5,
]

export const projects: Project[] = [
  ...workDetails.map((work, index) => ({
    id: work.id,
    slug: work.id,
    title: work.title,
    category: workYears[index],
    type: 'publishing' as const,
    summary: work.summary,
    year: workYears[index],
    period: work.workPeriod,
    workScope: work.workScope,
    responsibilities: work.responsibilities,
    role: workCategories[index],
    technologies: work.stacks,
    liveUrl: work.link,
    placeholderArt: workArt[index],
    thumbnail: workThumbnails[index]
      ? { src: workThumbnails[index], alt: `${work.title} 웹사이트 화면` }
      : undefined,
    images: [],
    contentStatus: work.contentStatus,
  })),
  ...projectDetails.map((detail, index) => ({
    id: detail.id,
    slug: [
      'space-exploration',
      'coffee-order-app',
      'cine-ai',
      'marry-template',
      'sermon-avoid-game',
      'project-admin',
      'pigeon-life',
    ][index],
    title: [
      '우주 항해',
      'CoffeeOrderApp',
      'CineAI',
      '모바일 청첩장 템플릿',
      '잔소리 피하기 게임',
      '프로젝트 기록 장',
      '비둘기 키우기',
    ][index],
    category: 'Personal Project',
    type: 'development' as const,
    summary: projectSummaries[index] ?? detail.tagline,
    role: detail.role,
    technologies: Object.values(detail.techStack).flat(),
    liveUrl: detail.serviceUrl,
    githubUrl: detail.githubUrl,
    detail,
    thumbnail: projectThumbnails[index]
      ? { src: projectThumbnails[index], alt: `${detail.title} 프로젝트 화면` }
      : undefined,
    testAccounts:
      detail.id === 'project_0'
        ? [
            {
              label: 'Client' as const,
              idOrEmail: 'test1',
              password: 'test123!',
              visitUrl: detail.serviceUrl,
            },
            { label: 'Admin' as const, idOrEmail: 'admin', password: '1234', visitUrl: detail.adminUrl },
          ]
        : detail.id === 'project_4'
          ? [
              {
                label: 'Client' as const,
                idOrEmail: 'demo@example.com',
                password: 'demo123',
                visitUrl: detail.serviceUrl,
              },
            ]
          : undefined,
    images: [],
    contentStatus: 'confirmed' as const,
  })),
]

export const caseStudies: CaseStudy[] = [
  {
    id: 'common-ui-refactoring',
    title: '외주 프로젝트 공용 UI 구조 및 반응형 개선',
    background:
      '외주 프로젝트 진행 시 자사 솔루션의 로그인, 회원가입, 게시판, 상담신청 폼을 가져와 사용하고 있었습니다. 기존 코드의 반응형 문제와 반복되는 유지보수 작업을 줄이기 위해 공용 UI의 마크업과 CSS 구조를 개선했습니다.',
    problem: [
      '테이블 기반 구조로 인한 반응형 대응의 어려움',
      '긴 콘텐츠와 고정 너비 요소로 인한 레이아웃 깨짐',
      '태그 선택자 사용으로 인한 스타일 충돌 가능성',
      '프로젝트별 스타일 수정 및 유지보수의 어려움',
    ],
    solution: [
      '기존 문제점을 정리하고 내부 회의를 통해 개선 방향 제안',
      '레이아웃 용도로 사용된 테이블을 리스트 구조로 변경',
      '화면 크기와 콘텐츠 길이를 고려한 반응형 작업',
      'BEM 네이밍 규칙을 적용하여 스타일 적용 범위 구분',
      'CSS를 영역별로 구분하고 주석 정리',
    ],
    outcome: [
      '일부 외주 프로젝트에 개선된 공용 UI 적용',
      '모바일 환경에서 발생하던 레이아웃 깨짐 개선',
      '긴 콘텐츠와 입력 요소에 대한 대응 개선',
      '프로젝트별 스타일 수정 및 UI 재사용이 수월해짐',
      '코드 가독성 및 유지보수 편의성 개선',
    ],
    takeaways: [
      '초기 마크업 구조에 따라 반응형 작업의 난이도가 달라진다는 점',
      '화면 크기뿐만 아니라 콘텐츠 길이도 고려해야 한다는 점',
      '여러 프로젝트에서 재사용할 수 있는 코드 설계의 중요성',
      '일관된 클래스 네이밍과 CSS 구조의 필요성',
    ],
    contentStatus: 'confirmed',
  },
]

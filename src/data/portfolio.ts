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
  '나이스페이먼츠 연동 커피 주문 웹앱',
  '제미나이 API 연동 OTT웹 서비스',
  'React 기반 반응형 모바일 청첩장 웹 애플리케이션',
  'AI 활용 2D 장애물 피하기 웹 게임',
  '개인 프로젝트를 기록하는 웹앱',
  '비둘기 키우기 힐링 게임',
]
const projectThumbnails = [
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
      'coffee-order-app',
      'cine-ai',
      'marry-template',
      'sermon-avoid-game',
      'project-admin',
      'pigeon-life',
    ][index],
    title: [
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
      index === 0
        ? [
            {
              label: 'Client' as const,
              idOrEmail: 'test1',
              password: 'test123!',
              visitUrl: detail.serviceUrl,
            },
            { label: 'Admin' as const, idOrEmail: 'admin', password: '1234', visitUrl: detail.adminUrl },
          ]
        : index === 4
          ? [
              {
                label: 'Client' as const,
                idOrEmail: undefined,
                password: undefined,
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
    title: '자사 솔루션 공용 UI 개선',
    background:
      '자사 솔루션의 로그인, 회원가입, 게시판, 상담신청 폼에서 모바일 화면이 깨지거나 스타일 수정 시 다른 영역에 영향을 주는 문제가 있었습니다. 반복되는 유지보수 문제를 줄이기 위해 기존 마크업과 CSS 구조를 개선했습니다.',
    problem: [
      '테이블 기반 구조로 인한 반응형 대응의 어려움',
      '긴 콘텐츠와 고정 너비 요소로 인한 레이아웃 깨짐',
      '태그 선택자 사용으로 인한 스타일 충돌 가능성',
      '기존 코드 수정 및 기능 확장의 어려움',
    ],
    solution: [
      '기존 문제점을 정리하고 내부 회의를 통해 개선 방향 제안',
      '레이아웃 용도로 사용된 테이블을 리스트 구조로 변경',
      '화면 크기와 콘텐츠 길이를 고려한 반응형 작업',
      'BEM 네이밍 규칙을 적용하여 스타일 적용 범위 구분',
      'CSS를 영역별로 구분하고 주석 정리',
    ],
    outcome: [
      '모바일 환경에서 발생하던 레이아웃 깨짐 개선',
      '긴 콘텐츠와 입력 요소에 대한 대응 개선',
      '공용 UI의 재사용 및 확장이 용이해짐',
      '스타일 수정 시 다른 영역에 미치는 영향 감소',
      '코드 파악 및 유지보수가 수월해짐',
    ],
    takeaways: [
      '콘텐츠 특성에 맞는 마크업 구조 설계의 중요성',
      '화면 크기뿐만 아니라 콘텐츠 길이까지 고려한 반응형 설계의 필요성',
      '여러 페이지에서 재사용할 수 있는 공용 UI 설계의 중요성',
      '일관된 클래스 네이밍과 CSS 구조가 유지보수에 미치는 영향',
    ],
    contentStatus: 'confirmed',
  },
]

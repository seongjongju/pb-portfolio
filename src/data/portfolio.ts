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
    id: 'sample-input-form',
    title: '공용 입력 폼 구조 및 반응형 UI 개선',
    background:
      '자사 솔루션의 공용 입력 폼에서 모바일 레이아웃이 깨지고, 긴 입력값에 대한 대응이 미흡하여 유지보수 과정에서 어려움이 발생했습니다.',
    problem: [
      '테이블 기반 레이아웃의 반응형 대응 한계',
      '긴 입력값으로 인한 레이아웃 깨짐',
      '태그 선택자 중심의 CSS 구조',
      '스타일 수정 시 다른 영역에 영향을 줄 가능성',
    ],
    solution: [
      '내부 회의를 통한 개선 방향 제안',
      '테이블 기반 구조를 리스트 기반 구조로 변경',
      'BEM 네이밍 규칙 도입',
      'CSS 섹션별 주석 및 코드 구조 정리',
      'SessionStorage를 활용한 UI 상태 유지',
    ],
    outcome: [
      '모바일 환경에서 레이아웃 안정성 향상',
      '긴 입력값에 대한 대응 개선',
      '공용 UI 재사용성 향상',
      '코드 가독성 및 유지보수 편의성 개선',
    ],
    takeaways: [
      '초기 마크업 구조 설계의 중요성',
      '유연한 반응형 레이아웃 설계',
      '공용 UI의 재사용성과 유지보수성',
      '일관된 CSS 네이밍 및 코드 관리',
    ],
    contentStatus: 'confirmed',
  },
]

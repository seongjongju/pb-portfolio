type ContentStatus = 'sample' | 'confirmed'
export type ProjectType = 'publishing' | 'development'

interface PortfolioImage {
  src: string
  alt: string
}

export interface ProjectDetail {
  id: string
  title: string
  tagline: string
  tagEx?: string
  serviceUrl: string
  adminUrl?: string
  itchUrl?: string
  githubUrl: string
  role: string
  techStack: Record<string, string[]>
  features: Record<string, string[]>
  keyDecisions?: { title: string; description: string }[]
  troubleshooting?: { problem: string; situation?: string; cause?: string; solution: string }[]
  retrospective?: {
    regret?: { sorrow: string; cause: string }[]
    KeyTakeaways?: { take: string; keyAways: string }[]
  }
  aiWorkflow?: { process: string[]; roleSplit: string }
  constraints?: string[]
}

export interface TestAccount {
  label: 'Client' | 'Admin'
  idOrEmail?: string
  password?: string
  visitUrl?: string
}

export interface Project {
  id: string
  slug: string
  title: string
  category: string
  type: ProjectType
  summary: string
  year?: string
  period?: string
  workScope?: string
  responsibilities?: string[]
  contribution?: string
  role?: string
  responsiveness?: string
  interactions?: string[]
  process?: string[]
  intent?: string
  features?: string[]
  decisions?: string[]
  troubleshooting?: string
  technologies: string[]
  placeholderArt?: string
  detail?: ProjectDetail
  testAccounts?: TestAccount[]
  thumbnail?: PortfolioImage
  images: PortfolioImage[]
  liveUrl?: string
  githubUrl?: string
  contentStatus: ContentStatus
}

export interface CaseStudy {
  id: string
  title: string
  background: string
  problem: string[]
  solution: string[]
  outcome: string[]
  takeaways: string[]
  beforeImage?: PortfolioImage
  afterImage?: PortfolioImage
  contentStatus: ContentStatus
}

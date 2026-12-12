type ContentStatus = 'sample' | 'confirmed'
export type ProjectType = 'publishing' | 'development'

interface PortfolioImage {
  src: string
  alt: string
}

export interface Project {
  id: string
  slug: string
  title: string
  category: string
  type: ProjectType
  summary: string
  period?: string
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
  thumbnail?: PortfolioImage
  images: PortfolioImage[]
  liveUrl?: string
  githubUrl?: string
  contentStatus: ContentStatus
}

export interface CaseStudy {
  id: string
  title: string
  problem: string
  approach: string
  solution: string
  outcome?: string
  beforeImage?: PortfolioImage
  afterImage?: PortfolioImage
  contentStatus: ContentStatus
}

type ContentStatus = 'sample' | 'confirmed'

interface PortfolioImage {
  src: string
  alt: string
}

export interface Project {
  id: string
  slug: string
  title: string
  category: string
  summary: string
  period?: string
  role?: string
  technologies: string[]
  thumbnail?: PortfolioImage
  images: PortfolioImage[]
  liveUrl?: string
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

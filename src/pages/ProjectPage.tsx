import PointerText from '../components/PointerText'
import { Link, useParams } from 'react-router'
import { projects } from '../data/portfolio'
import ProjectCover from '../components/ProjectCover'

export default function ProjectPage() {
  const { slug } = useParams()
  const project = projects.find(entry => entry.slug === slug)
  if (!project) return <main className="detail band"><h1 tabIndex={-1}><PointerText>페이지를 찾을 수 없습니다</PointerText></h1><Link to="/#projects"><PointerText>프로젝트 목록으로</PointerText></Link></main>

  return <main className="detail band">
    <Link to={`/#card-${project.slug}`}><PointerText>← 프로젝트 목록으로</PointerText></Link>
    <p><PointerText>{project.category}{project.contentStatus === 'sample' && ' · 샘플 프로젝트'}</PointerText></p>
    <h1 tabIndex={-1}><PointerText>{project.title}</PointerText></h1>
    <ProjectCover project={project} />
    <div className="detail__body">
      <h2><PointerText>프로젝트 개요</PointerText></h2><p><PointerText>{project.summary}</PointerText></p>
      <dl>
        {project.period && <div><dt><PointerText>기간</PointerText></dt><dd><PointerText>{project.period}</PointerText></dd></div>}
        {project.role && <div><dt><PointerText>참여 범위</PointerText></dt><dd><PointerText>{project.role}</PointerText></dd></div>}
        {project.technologies.length > 0 && <div><dt><PointerText>사용 기술</PointerText></dt><dd><PointerText>{project.technologies.join(' · ')}</PointerText></dd></div>}
      </dl>
      {project.images.map(picture => <img key={picture.src} src={picture.src} alt={picture.alt} loading="lazy" />)}
      {project.liveUrl && <a href={project.liveUrl}><PointerText>사이트 방문 ↗</PointerText></a>}
    </div>
    <Link to={`/#card-${project.slug}`}><PointerText>← 프로젝트 목록으로</PointerText></Link>
  </main>
}

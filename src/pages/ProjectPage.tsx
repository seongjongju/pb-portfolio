import { Link, useParams } from 'react-router'
import { projects } from '../data/portfolio'
import ProjectCover from '../components/ProjectCover'

export default function ProjectPage() {
  const { slug } = useParams()
  const project = projects.find(entry => entry.slug === slug)
  if (!project) return <main className="detail band"><h1 tabIndex={-1}>페이지를 찾을 수 없습니다</h1><Link to="/#projects">프로젝트 목록으로</Link></main>

  return <main className="detail band">
    <Link to={`/#card-${project.slug}`}>← 프로젝트 목록으로</Link>
    <p>{project.category}{project.contentStatus === 'sample' && ' · 샘플 프로젝트'}</p>
    <h1 tabIndex={-1}>{project.title}</h1>
    <ProjectCover project={project} />
    <div className="detail__body">
      <h2>프로젝트 개요</h2><p>{project.summary}</p>
      <dl>
        {project.period && <div><dt>기간</dt><dd>{project.period}</dd></div>}
        {project.role && <div><dt>참여 범위</dt><dd>{project.role}</dd></div>}
        {project.technologies.length > 0 && <div><dt>사용 기술</dt><dd>{project.technologies.join(' · ')}</dd></div>}
      </dl>
      {project.images.map(picture => <img key={picture.src} src={picture.src} alt={picture.alt} loading="lazy" />)}
      {project.liveUrl && <a href={project.liveUrl}>사이트 방문 ↗</a>}
    </div>
    <Link to={`/#card-${project.slug}`}>← 프로젝트 목록으로</Link>
  </main>
}

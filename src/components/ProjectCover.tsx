import type { Project } from '../types/portfolio'

export default function ProjectCover({ project }: { project: Project }) {
  if (project.thumbnail) {
    return <img className="cover" src={project.thumbnail.src} alt={project.thumbnail.alt} loading="lazy" />
  }
  return (
    <div className="cover" data-art={project.placeholderArt ?? project.id} aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
  )
}

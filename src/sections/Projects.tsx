import { Link } from 'react-router'
import { projects } from '../data/portfolio'
import ProjectCover from '../components/ProjectCover'

export default function Projects() {
  return (
    <section tabIndex={-1} id="projects" className="works band" aria-labelledby="works-title">
      <h2 className="display" id="works-title" lang="en">Projects<span>.</span></h2>
      <ul className="works__grid">
        {projects.map(project => (
          <li key={project.id}>
            <Link id={`card-${project.slug}`} className="work" to={`/projects/${project.slug}`}>
              <ProjectCover project={project} />
              <div className="work__caption">
                <div><small>{project.category}{project.contentStatus === 'sample' && ' · 샘플'}</small>
                  <h3>{project.title}</h3>
                  {project.role && <p>{project.role}</p>}
                </div>
                <span aria-hidden="true">↗</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

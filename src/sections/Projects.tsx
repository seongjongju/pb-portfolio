import PointerText from '../components/PointerText'
import { Link } from 'react-router'
import { projects } from '../data/portfolio'
import ProjectCover from '../components/ProjectCover'

export default function Projects() {
  return (
    <section tabIndex={-1} id="projects" className="works band" aria-labelledby="works-title">
      <h2 className="display" id="works-title" lang="en"><PointerText>Projects</PointerText><span className="display__dot"><PointerText>.</PointerText></span></h2>
      <ul className="works__grid">
        {projects.map(project => (
          <li key={project.id}>
            <Link id={`card-${project.slug}`} className="work" to={`/projects/${project.slug}`}>
              <ProjectCover project={project} />
              <div className="work__caption">
                <div><small><PointerText>{project.category}{project.contentStatus === 'sample' && ' · 샘플'}</PointerText></small>
                  <h3><PointerText>{project.title}</PointerText></h3>
                  {project.role && <p><PointerText>{project.role}</PointerText></p>}
                </div>
                <span aria-hidden="true"><PointerText>↗</PointerText></span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

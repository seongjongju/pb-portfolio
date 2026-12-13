import PointerText from '../components/PointerText'
import { Link } from 'react-router'
import { projects } from '../data/portfolio'
import ProjectCover from '../components/ProjectCover'

export default function Projects() {
  const publishing = projects.filter((project) => project.type === 'publishing')
  const development = projects.filter((project) => project.type === 'development')

  return (
    <>
      <div className="publishing-stage">
        <section tabIndex={-1} id="works" className="works band" aria-labelledby="works-title">
          <h2 className="display" id="works-title" lang="en" data-wave="title">
            <PointerText>WORKS</PointerText>
            <span className="display__dot">
              <PointerText>.</PointerText>
            </span>
          </h2>
          <section id="publishing" className="works__group" aria-labelledby="publishing-title">
            <h3 className="works__label" id="publishing-title" lang="en" data-wave="title">
              <PointerText>PUBLISHING</PointerText>
            </h3>
            <ul className="works__grid">
              {publishing.map((project, index) => (
                <li key={project.id} data-card-reveal data-index={index + 1}>
                  <Link id={`card-${project.slug}`} className="work" to={`/projects/${project.slug}`}>
                    <ProjectCover project={project} />
                    <div className="work__caption">
                      <div>
                        <small>
                          <PointerText>
                            {project.category}
                            {project.contentStatus === 'sample' && ' · 샘플'}
                          </PointerText>
                        </small>
                        <h4 data-wave="title">
                          <PointerText keepWords>{project.title}</PointerText>
                        </h4>
                        {project.role && (
                          <p data-wave="lines">
                            <PointerText>{project.role}</PointerText>
                          </p>
                        )}
                      </div>
                      <span aria-hidden="true">
                        <PointerText>↗</PointerText>
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </section>
      </div>
      <section tabIndex={-1} id="projects" className="works band" aria-labelledby="projects-title">
        <h2 className="display" id="projects-title" lang="en" data-wave="title">
          <PointerText>PROJECTS</PointerText>
          <span className="display__dot">
            <PointerText>.</PointerText>
          </span>
        </h2>
        <section id="development" className="works__group" aria-labelledby="development-title">
          <h3 className="works__label" id="development-title" lang="en" data-wave="title">
            <PointerText>DEVELOPMENT</PointerText>
          </h3>
          <ol className="project-index">
            {development.map((project, index) => (
              <li key={project.id} data-card-reveal>
                <Link
                  id={`card-${project.slug}`}
                  className="project-index__row"
                  to={`/projects/${project.slug}`}
                >
                  <span className="project-index__number" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="project-index__main">
                    <span className="project-index__title" data-wave="title">
                      <PointerText keepWords>{project.title}</PointerText>
                    </span>
                    <span className="project-index__description" data-wave="lines">
                      <PointerText>{project.summary}</PointerText>
                    </span>
                  </span>
                  <span className="project-index__technologies">
                    <PointerText>{project.technologies.join(' · ') || '기술 정보 확인 중'}</PointerText>
                  </span>
                  <span className="project-index__arrow" aria-hidden="true">
                    <PointerText>↗</PointerText>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </section>
    </>
  )
}

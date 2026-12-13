import MagneticLink from '../components/MagneticLink'
import PointerText from '../components/PointerText'
import { useParams } from 'react-router'
import { projects } from '../data/portfolio'
import ProjectCover from '../components/ProjectCover'
import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function ProjectPage() {
  const { slug } = useParams()
  const project = projects.find((entry) => entry.slug === slug)
  const pin = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const element = pin.current
    if (!element || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const context = gsap.context(() => {
      if (!document.documentElement.hasAttribute('data-project-transition')) {
        gsap.from('.detail__category, .detail__overlay h1, .detail__summary, .detail__back--thumbnail', {
          opacity: 0,
          y: 12,
          duration: 0.38,
          stagger: 0.06,
          clearProps: 'opacity,transform',
        })
      }
      ScrollTrigger.create({
        trigger: element,
        pin: element,
        pinSpacing: false,
        start: 'top top',
        end: () => `+=${innerHeight}`,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      })
    }, element)
    return () => context.revert()
  }, [slug])

  if (!project)
    return (
      <main className="detail detail--missing band">
        <h1 tabIndex={-1} data-wave="title">
          <PointerText>페이지를 찾을 수 없습니다</PointerText>
        </h1>
        <MagneticLink to="/#works">
          <PointerText>← Back to list</PointerText>
        </MagneticLink>
      </main>
    )

  const publishing = project.type === 'publishing'
  const process = publishing ? (project.process?.length ? project.process : ['확인 후 입력']) : []
  const facts: [string, string][] = publishing
    ? [
        ['작업 기간', project.period ?? '확인 후 입력'],
        ['기여도', project.contribution ?? '확인 후 입력'],
        ['담당 업무', project.role ?? '확인 후 입력'],
        ['반응형', project.responsiveness ?? '확인 후 입력'],
        ['사용 기술', project.technologies.join(' · ') || '확인 후 입력'],
        ['인터랙션', project.interactions?.join(' · ') ?? '확인 후 입력'],
        ['실제 사이트', project.liveUrl ?? '공개 여부 확인 후 입력'],
      ]
    : [
        ['개발 기간', project.period ?? '확인 후 입력'],
        ['기여도', project.contribution ?? '확인 후 입력'],
        ['기획 의도', project.intent ?? '확인 후 입력'],
        ['주요 기능', project.features?.join(' · ') ?? '확인 후 입력'],
        ['기술 스택', project.technologies.join(' · ') || '확인 후 입력'],
        ['기술적 의사결정', project.decisions?.join(' · ') ?? '확인 후 입력'],
        ['서비스 URL', project.liveUrl ?? '확인 후 입력'],
        ['GitHub', project.githubUrl ?? '확인 후 입력'],
        ['트러블슈팅', project.troubleshooting ?? '확인 후 입력'],
      ]

  return (
    <main className="detail">
      <section ref={pin} className="detail__pin" aria-label="프로젝트 대표 이미지">
        <div className="detail__visual">
          <ProjectCover project={project} />
          <div className="detail__shade" />
          <MagneticLink className="detail__back detail__back--thumbnail" to={`/#card-${project.slug}`}>
            <PointerText>← Back to list</PointerText>
          </MagneticLink>
          <div className="detail__overlay">
            <p className="detail__category">
              <PointerText>
                {project.category}
                {project.contentStatus === 'sample' && ' · 샘플 프로젝트'}
              </PointerText>
            </p>
            <h1 tabIndex={-1}>
              <PointerText keepWords>{project.title}</PointerText>
            </h1>
            <p className="detail__summary">
              <PointerText>{project.summary}</PointerText>
            </p>
          </div>
        </div>
      </section>
      <article className="detail__content band">
        <section className="detail__facts" aria-labelledby="detail-facts-title">
          <h2 id="detail-facts-title" data-wave="title">
            <PointerText>{publishing ? '작업 정보' : '개발 정보'}</PointerText>
          </h2>
          <dl>
            {facts.map(([label, value]) => (
              <div key={label} data-wave="lines">
                <dt>
                  <PointerText>{label}</PointerText>
                </dt>
                <dd>
                  <PointerText>{value}</PointerText>
                </dd>
              </div>
            ))}
          </dl>
        </section>
        {process.length ? (
          <section className="detail__process" aria-labelledby="detail-process-title">
            <h2 id="detail-process-title" data-wave="title">
              <PointerText>작업 과정</PointerText>
            </h2>
            <ol>
              {process.map((step, index) => (
                <li key={index} data-wave="lines">
                  <PointerText>{step}</PointerText>
                </li>
              ))}
            </ol>
          </section>
        ) : null}
        {project.images.map((picture) => (
          <img
            className="detail__image"
            key={picture.src}
            src={picture.src}
            alt={picture.alt}
            loading="lazy"
          />
        ))}
        <nav className="detail__links" aria-label="프로젝트 링크">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer">
              <PointerText>{publishing ? '실제 사이트' : '서비스 방문'} ↗</PointerText>
            </a>
          )}
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noreferrer">
              <PointerText>GitHub ↗</PointerText>
            </a>
          )}
        </nav>
        <MagneticLink className="detail__back" to={`/#card-${project.slug}`}>
          <PointerText>← Back to list</PointerText>
        </MagneticLink>
      </article>
    </main>
  )
}

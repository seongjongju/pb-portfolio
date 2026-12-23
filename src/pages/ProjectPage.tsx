import { useLayoutEffect, useRef } from 'react'
import { useParams } from 'react-router'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import MagneticLink, { MagneticAnchor } from '../components/MagneticLink'
import PointerText from '../components/PointerText'
import ProjectCover from '../components/ProjectCover'
import TestAccount from '../components/TestAccount'
import { projects } from '../data/portfolio'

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

  if (!project) return (
    <main className="detail detail--missing band">
      <h1 tabIndex={-1} data-wave="title"><PointerText>페이지를 찾을 수 없습니다</PointerText></h1>
      <MagneticLink className="detail__back" to="/#works">← Back to list</MagneticLink>
    </main>
  )

  const publishing = project.type === 'publishing'
  const detail = project.detail
  const facts: [string, string][] = publishing
    ? [
        ['제작 연도', project.year ?? ''],
        ['작업 기간', project.period ?? ''],
        ['담당 범위', project.workScope ?? ''],
        ['기술 스택', project.technologies.join(' · ')],
      ]
    : [
        ['담당 역할', detail?.role ?? ''],
        ['프로젝트 개요', detail?.tagEx ?? detail?.tagline ?? ''],
      ]

  return (
    <main className="detail">
      <section ref={pin} className="detail__pin" aria-label="프로젝트 대표 이미지">
        <div className="detail__visual">
          <ProjectCover project={project} />
          <div className="detail__shade" />
          <MagneticLink className="detail__back detail__back--thumbnail" to={`/#card-${project.slug}`}>← Back to list</MagneticLink>
          <div className="detail__overlay">
            <p className="detail__category"><PointerText>{project.category}</PointerText></p>
            <h1 tabIndex={-1} className={/^\S{10,}$/u.test(project.title) ? 'detail__title--long' : undefined}><PointerText keepWords>{project.title}</PointerText></h1>
            <p className="detail__summary"><PointerText>{detail?.tagline ?? project.summary}</PointerText></p>
          </div>
        </div>
      </section>
      <article className="detail__content band">
        <section className="detail__facts" aria-labelledby="detail-facts-title">
          <h2 id="detail-facts-title" data-wave="title"><PointerText>{publishing ? '작업 정보' : '프로젝트 정보'}</PointerText></h2>
          <dl>{facts.map(([label, value]) => (
            <div key={label} data-wave="lines"><dt>{label}</dt><dd>{value}</dd></div>
          ))}</dl>
        </section>

        {project.responsibilities?.length ? (
          <section className="detail__section" aria-labelledby="detail-responsibilities-title">
            <h2 id="detail-responsibilities-title" data-wave="title">주요 구현 내용</h2>
            <ul>{project.responsibilities.map((item) => <li key={item} data-wave="lines">{item}</li>)}</ul>
          </section>
        ) : null}

        {detail && <>
          <section className="detail__section" aria-labelledby="detail-stack-title">
            <h2 id="detail-stack-title" data-wave="title">기술 스택</h2>
            <dl>{Object.entries(detail.techStack).map(([category, items]) => (
              <div key={category} data-wave="lines"><dt>{category}</dt><dd>{items.join(' · ')}</dd></div>
            ))}</dl>
          </section>
          <section className="detail__section" aria-labelledby="detail-features-title">
            <h2 id="detail-features-title" data-wave="title">주요 기능</h2>
            {Object.entries(detail.features).map(([category, items]) => (
              <div key={category}><h3>{category}</h3><ul>{items.map((item) => <li key={item} data-wave="lines">{item}</li>)}</ul></div>
            ))}
          </section>
          {!!detail.keyDecisions?.length && <section className="detail__section" aria-labelledby="detail-decisions-title">
            <h2 id="detail-decisions-title" data-wave="title">기술 선택 이유</h2>
            {detail.keyDecisions.map((item) => <div key={item.title} data-wave="lines"><h3>{item.title}</h3><p>{item.description}</p></div>)}
          </section>}
          {!!detail.troubleshooting?.length && <section className="detail__section" aria-labelledby="detail-troubleshooting-title">
            <h2 id="detail-troubleshooting-title" data-wave="title">트러블슈팅</h2>
            {detail.troubleshooting.map((item) => <div key={item.problem} data-wave="lines">
              <h3>{item.problem}</h3>
              {item.situation && <p>{item.situation}</p>}
              {item.cause && <p>{item.cause}</p>}
              <p>{item.solution}</p>
            </div>)}
          </section>}
          {!!detail.retrospective?.regret?.length && <section className="detail__section" aria-labelledby="detail-retrospective-title">
            <h2 id="detail-retrospective-title" data-wave="title">회고</h2>
            {detail.retrospective.regret.map((item) => <div key={item.sorrow} data-wave="lines"><h3>{item.sorrow}</h3><p>{item.cause}</p></div>)}
          </section>}
          {!!detail.retrospective?.KeyTakeaways?.length && <section className="detail__section" aria-labelledby="detail-takeaways-title">
            <h2 id="detail-takeaways-title" data-wave="title">배운 점</h2>
            {detail.retrospective.KeyTakeaways.map((item) => <div key={item.take} data-wave="lines"><h3>{item.take}</h3><p>{item.keyAways}</p></div>)}
          </section>}
          {detail.aiWorkflow && <section className="detail__section" aria-labelledby="detail-ai-title">
            <h2 id="detail-ai-title" data-wave="title">AI 활용 과정</h2>
            <ol>{detail.aiWorkflow.process.map((item) => <li key={item} data-wave="lines">{item}</li>)}</ol>
            <p>{detail.aiWorkflow.roleSplit}</p>
          </section>}
          {!!detail.constraints?.length && <section className="detail__section" aria-labelledby="detail-constraints-title">
            <h2 id="detail-constraints-title" data-wave="title">제약 사항</h2>
            <ul>{detail.constraints.map((item) => <li key={item} data-wave="lines">{item}</li>)}</ul>
          </section>}
        </>}

        {project.images.map((picture) => <img className="detail__image" key={picture.src} src={picture.src} alt={picture.alt} loading="lazy" />)}
        {!!project.testAccounts?.some((account) => account.idOrEmail && account.password) && <section className="detail__section" aria-labelledby="detail-account-title">
          <h2 id="detail-account-title" data-wave="title">테스트 계정</h2>
          {project.testAccounts.map((account) => <TestAccount key={account.label} account={account} showLabel={project.slug !== 'project-admin'} />)}
        </section>}
        <nav className="detail__links" aria-label="프로젝트 링크">
          {project.liveUrl && <MagneticAnchor href={project.liveUrl} target="_blank" rel="noreferrer">Site ↗</MagneticAnchor>}
          {detail?.itchUrl && <MagneticAnchor href={detail.itchUrl} target="_blank" rel="noreferrer">itch.io ↗</MagneticAnchor>}
          {project.githubUrl && <MagneticAnchor href={project.githubUrl} target="_blank" rel="noreferrer">GitHub ↗</MagneticAnchor>}
        </nav>
        <MagneticLink className="detail__back" to={`/#card-${project.slug}`}>← Back to list</MagneticLink>
      </article>
    </main>
  )
}

import { useLayoutEffect, useState } from 'react'
import { mountCinema } from '../lib/heroMotion'
import PointerText from '../components/PointerText'
import MagneticLink from '../components/MagneticLink'
import Hero from '../sections/Hero'
import { Link } from 'react-router'
import PageNavigation from '../components/PageNavigation'
import Projects from '../sections/Projects'
import CaseStudies from '../sections/CaseStudies'
import { skillGroups, timeline } from '../data/about'

function SkillIcon({ name, icon }: { name: string; icon: string }) {
  const [failed, setFailed] = useState(false)
  return failed
    ? <span className="about__skill-icon" aria-hidden="true">{name.slice(0, 2).toUpperCase()}</span>
    : <img src={icon.startsWith('https://') ? icon : `https://cdn.simpleicons.org/${icon}`} alt="" loading="lazy" onError={() => setFailed(true)} />
}

export default function HomePage() {
  useLayoutEffect(mountCinema, [])
  useLayoutEffect(() => {
    const titles = document.querySelectorAll<HTMLElement>('.works__backdrop, .contact__title')
    const measureContext = document.createElement('canvas').getContext('2d')
    let frame = 0
    function fit() {
      frame = 0
      for (const title of titles) {
        const text = title.querySelector<HTMLElement>('.pointer-text') ?? title
        const isContact = title.matches('.contact__title')
        title.style.fontSize = '100px'
        const width = text.getBoundingClientRect().width
        if (!width) continue
        const fontSize = (100 * document.documentElement.clientWidth * 0.98) / width
        title.style.fontSize = `${fontSize}px`
        if (isContact && measureContext) {
          const style = getComputedStyle(title)
          measureContext.font = `${style.fontWeight} ${fontSize}px ${style.fontFamily}`
          const metrics = measureContext.measureText('CONTACT')
          const glyphHeight = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent
          const section = title.closest<HTMLElement>('.contact')
          const mask = section?.querySelector<HTMLElement>('.contact__title-mask')
          const footer = section?.querySelector<HTMLElement>('.contact__footer')
          if (!section || !mask || !glyphHeight) continue
          const sectionStyle = getComputedStyle(section)
          const padding = parseFloat(sectionStyle.paddingTop) + parseFloat(sectionStyle.paddingBottom)
          const availableHeight = Math.max(1, section.clientHeight - padding - (footer?.offsetHeight ?? 0))
          const viewportHeight = window.visualViewport?.height ?? document.documentElement.clientHeight
          const lineHeight = title.offsetHeight
          if (!lineHeight) continue
          const targetHeight = Math.min(
            viewportHeight * (matchMedia('(max-width: 47.99rem)').matches ? 0.4 : 0.58),
            (availableHeight * glyphHeight) / lineHeight,
          )
          const scaleY = targetHeight / glyphHeight
          mask.style.height = `${lineHeight * scaleY}px`
          title.style.setProperty('--contact-title-scale-y', String(scaleY))
        }
      }
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(fit)
    }
    const observer = new ResizeObserver(schedule)
    document.querySelectorAll<HTMLElement>('#works, #contact').forEach((section) => observer.observe(section))
    window.addEventListener('resize', schedule)
    document.fonts.addEventListener('loadingdone', schedule)
    void document.fonts.ready.then(schedule)
    fit()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', schedule)
      document.fonts.removeEventListener('loadingdone', schedule)
    }
  }, [])
  return (
    <>
      <Link className="skip" to="/#works">
        <PointerText>작업물 바로가기</PointerText>
      </Link>
      <main id="main">
        <div className="opening">
          <div className="scene">
            <Hero />
            <section tabIndex={-1} className="about band" id="about" aria-labelledby="about-title">
              <h2 className="display" lang="en" id="about-title">
                <PointerText>ABOUT</PointerText>
              </h2>
              <div className="about__body">
                <p className="about__intro"><PointerText>사용자 경험과 웹의 완성도를 고민하는 웹 퍼블리셔입니다.</PointerText></p>
                <p><PointerText>웹 퍼블리싱 실무 경험을 바탕으로 디자인 시안을 구현하고, HTML·CSS·JavaScript를 활용해 직관적이고 완성도 높은 웹 화면을 만듭니다.</PointerText></p>
                <p><PointerText>작업할 때는 화면 구현뿐 아니라 이후 수정과 관리도 고려합니다. BEM 규칙을 활용한 CSS 작성과 명확한 폴더 구조를 통해 코드를 알아보기 쉽고 유지보수하기 편하게 작성하려고 합니다.</PointerText></p>
                <p><PointerText>또한 React와 Next.js를 개인 프로젝트에 적용하며 프론트엔드 개발에 대한 이해도를 넓혀가고 있습니다.</PointerText></p>
                <h3>
                  <PointerText>경력 · 교육 · 자격증</PointerText>
                </h3>
                <ol className="about__timeline">
                  {timeline.map((item) => (
                    <li key={item.title}>
                      <time><PointerText>{item.date}</PointerText></time>
                      <strong><PointerText>{item.title}</PointerText></strong>
                      {item.subtitle && <p><PointerText>{item.subtitle}</PointerText></p>}
                      {item.details.length > 0 && <ul>{item.details.map((detail) => <li key={detail}><PointerText>{detail}</PointerText></li>)}</ul>}
                    </li>
                  ))}
                </ol>
                <h3 lang="en">
                  <PointerText>SKILLS</PointerText>
                </h3>
                <ul className="about__skill-groups">
                  {skillGroups.map((group) => (
                    <li key={group.title}>
                      <h4><PointerText>{group.title}</PointerText></h4>
                      <p><PointerText>{group.description}</PointerText></p>
                      <ul className="about__skills">
                        {group.skills.map(([name, icon]) => (
                          <li key={name}>
                            <SkillIcon name={name} icon={icon} />
                            <PointerText>{name}</PointerText>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        </div>
        <Projects />
        <div className="finale">
          <CaseStudies />
          <div className="closing">
            <div className="scene">
              <section tabIndex={-1} className="contact band" id="contact" aria-labelledby="contact-title">
                <div className="contact__title-mask">
                  <h2 id="contact-title" lang="en" className="display contact__title">
                    <PointerText>CONTACT</PointerText>
                  </h2>
                </div>
                <div className="contact__footer">
                  <address className="contact__info">
                    <a href="mailto:sjj990480@gmail.com"><PointerText>EMAIL: sjj990480@gmail.com</PointerText></a>
                    <a href="tel:01086903363"><PointerText>TEL: 010-8690-3363</PointerText></a>
                    <a href="https://github.com/seongjongju" target="_blank" rel="noreferrer"><PointerText>GITHUB: https://github.com/seongjongju</PointerText></a>
                  </address>
                  <p><PointerText>© 2026 SEONGJONGJU</PointerText></p>
                  <MagneticLink className="contact__back" to="/#hero">
                    Back to top
                    <span aria-hidden="true">↑</span>
                  </MagneticLink>
                </div>
              </section>
            </div>
          </div>
        </div>
        <canvas className="wind" hidden aria-hidden="true" />
      </main>
      <PageNavigation />
    </>
  )
}

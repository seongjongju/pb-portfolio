import { useLayoutEffect } from 'react'
import { mountCinema } from '../lib/heroMotion'
import PointerText from '../components/PointerText'
import MagneticLink from '../components/MagneticLink'
import Hero from '../sections/Hero'
import { Link } from 'react-router'
import PageNavigation from '../components/PageNavigation'
import Projects from '../sections/Projects'
import CaseStudies from '../sections/CaseStudies'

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
          const targetHeight = Math.min(viewportHeight * 0.58, (availableHeight * glyphHeight) / lineHeight)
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
                <p className="about__intro">
                  <PointerText>웹 퍼블리셔 성종주입니다.</PointerText>
                  <br />
                  <PointerText>작업한 화면과 구현 과정을 소개합니다.</PointerText>
                </p>
                <h3>
                  <PointerText>경력</PointerText>
                </h3>
                <ol className="about__timeline">
                  <li>
                    <PointerText>경력 상세는 공개 준비 중입니다.</PointerText>
                  </li>
                </ol>
                <h3 lang="en">
                  <PointerText>Skills</PointerText>
                </h3>
                <p>
                  <PointerText>포트폴리오 구현 기술</PointerText>
                </p>
                <ul className="about__skills">
                  {['HTML', 'SCSS', 'TypeScript', 'React'].map((skill) => (
                    <li key={skill}>
                      <PointerText>{skill}</PointerText>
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
                  <p>
                    <PointerText>성종주 · 웹 퍼블리셔</PointerText>
                  </p>
                  <p>
                    <PointerText>연락처는 공개 준비 중입니다.</PointerText>
                  </p>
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

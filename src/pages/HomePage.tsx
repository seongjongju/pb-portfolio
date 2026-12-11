import PointerText from '../components/PointerText'
import Hero from '../sections/Hero'
import { Link } from 'react-router'
import PageNavigation from '../components/PageNavigation'
import Projects from '../sections/Projects'
import CaseStudies from '../sections/CaseStudies'

export default function HomePage() {
  return (
    <>
      <Link className="skip" to="/#projects"><PointerText>작업물 바로가기</PointerText></Link>
      <main id="main">
        <Hero />
        <section tabIndex={-1} className="about band" id="about" aria-labelledby="about-title">
          <h2 className="display" lang="en" id="about-title"><PointerText>About</PointerText><span className="display__dot"><PointerText>.</PointerText></span></h2>
          <div className="about__body">
            <p className="about__intro"><PointerText>웹 퍼블리셔 성종주입니다.</PointerText><br /><PointerText>작업한 화면과 구현 과정을 소개합니다.</PointerText></p>
            <h3><PointerText>경력</PointerText></h3><ol className="about__timeline"><li><PointerText>경력 상세는 공개 준비 중입니다.</PointerText></li></ol>
            <h3 lang="en"><PointerText>Skills</PointerText></h3><p><PointerText>포트폴리오 구현 기술</PointerText></p>
            <ul className="about__skills">{['HTML', 'SCSS', 'TypeScript', 'React'].map(skill => <li key={skill}><PointerText>{skill}</PointerText></li>)}</ul>
          </div>
        </section>
        <Projects />
        <CaseStudies />
        <section tabIndex={-1} className="contact band" id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title" lang="en" className="display"><PointerText>Contact</PointerText><span className="display__dot"><PointerText>.</PointerText></span></h2>
          <div><p><PointerText>성종주 · 웹 퍼블리셔</PointerText></p><p><PointerText>연락처는 공개 준비 중입니다.</PointerText></p></div>
          <Link to="/#hero"><PointerText>맨 위로 </PointerText><span aria-hidden="true"><PointerText>↑</PointerText></span></Link>
        </section>
      </main>
      <PageNavigation />
    </>
  )
}

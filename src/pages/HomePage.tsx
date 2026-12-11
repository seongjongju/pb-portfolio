import Hero from '../sections/Hero'
import { Link } from 'react-router'
import PageNavigation from '../components/PageNavigation'
import Projects from '../sections/Projects'
import CaseStudies from '../sections/CaseStudies'

export default function HomePage() {
  return (
    <>
      <Link className="skip" to="/#projects">작업물 바로가기</Link>
      <main id="main">
        <Hero />
        <section tabIndex={-1} className="about band" id="about" aria-labelledby="about-title">
          <h2 className="display" lang="en" id="about-title">About<span>.</span></h2>
          <div className="about__body">
            <p className="about__intro">웹 퍼블리셔 성종주입니다.<br />작업한 화면과 구현 과정을 소개합니다.</p>
            <h3>경력</h3><ol className="about__timeline"><li>경력 상세는 공개 준비 중입니다.</li></ol>
            <h3 lang="en">Skills</h3><p>포트폴리오 구현 기술</p>
            <ul className="about__skills">{['HTML', 'SCSS', 'TypeScript', 'React'].map(skill => <li key={skill}>{skill}</li>)}</ul>
          </div>
        </section>
        <Projects />
        <CaseStudies />
        <section tabIndex={-1} className="contact band" id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title" lang="en" className="display">Contact<span>.</span></h2>
          <div><p>성종주 · 웹 퍼블리셔</p><p>연락처는 공개 준비 중입니다.</p></div>
          <Link to="/#hero">맨 위로 <span aria-hidden="true">↑</span></Link>
        </section>
      </main>
      <PageNavigation />
    </>
  )
}

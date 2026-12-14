import MagneticLink from '../components/MagneticLink'

const letters = (text: string) =>
  Array.from(text, (letter, index) => (
    <span className="hero__letter-mask" key={index}>
      <span className="hero__letter">{letter}</span>
    </span>
  ))

export default function Hero() {
  return (
    <section tabIndex={-1} className="hero" id="hero" aria-labelledby="hero-title">
      <header className="hero__header">
        <svg viewBox="0 0 48 48" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d="M21 2h6l-1 18h-4z" transform={`rotate(${i * 30} 24 24)`} />
          ))}
        </svg>
        <span>
          SEONGJONGJU
        </span>
      </header>
      <h1 id="hero-title" aria-label="MAKE THE WEB MOVE" lang="en">
        <span>{letters('MAKE THE')}</span>
        <span>
          {letters('WEB M')}
          <span className="hero__portal">
            <i />
            {letters('O')}
          </span>
          {letters('VE')}
        </span>
      </h1>
      <div className="hero__footer">
        <span>
          성종주 <span aria-hidden="true">/</span> 웹 퍼블리셔
        </span>
        <MagneticLink className="hero__work-link" to="/#works">
          View work <span aria-hidden="true">↘</span>
        </MagneticLink>
      </div>
    </section>
  )
}

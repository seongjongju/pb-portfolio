export default function HeroTitleLine({
  children,
  accentDot = false,
}: {
  children: string
  accentDot?: boolean
}) {
  // The two display titles contain ASCII letters and punctuation.
  return (
    <span className="hero__line">
      {Array.from(children, (letter, index) => (
        <span className="hero__slot" key={index}>
          <span className="hero__reveal">
            <span className={accentDot && letter === '.' ? 'hero__ink hero__dot' : 'hero__ink'}>
              {letter}
            </span>
          </span>
        </span>
      ))}
    </span>
  )
}

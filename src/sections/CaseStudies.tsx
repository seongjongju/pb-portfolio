import PointerText from '../components/PointerText'
import { caseStudies } from '../data/portfolio'

export default function CaseStudies() {
  return (
    <section tabIndex={-1} id="cases" className="cases band" aria-labelledby="cases-title">
      <h2 className="display" id="cases-title" lang="en" data-wave="title">
        <PointerText>CASE STUDIES</PointerText>
      </h2>
      {caseStudies.map((study) => (
        <article className="cases__study" key={study.id}>
          <div className="cases__comparison">
            {[
              { label: 'Before', picture: study.beforeImage },
              { label: 'After', picture: study.afterImage },
            ].map(({ label, picture }) => (
              <figure key={label}>
                <figcaption lang="en"><PointerText>{label}</PointerText></figcaption>
                {picture ? (
                  <img className="cases__image" src={picture.src} alt={picture.alt} loading="lazy" />
                ) : (
                  <div className="cases__image-placeholder" role="img" aria-label={`${label} 이미지 자리`} />
                )}
              </figure>
            ))}
          </div>
          <div className="cases__content">
            <h3 data-wave="lines">
              <PointerText>{study.title}</PointerText>
            </h3>
            <dl>
              {([
                ['Background', [study.background]],
                ['Problem', study.problem],
                ['Solution', study.solution],
                ['Result', study.outcome],
                ['Takeaways', study.takeaways],
              ] as const).map(([term, values]) => (
                <div key={term} data-wave="lines">
                  <dt><PointerText>{term}</PointerText></dt>
                  <dd><ul>{values.map((value) => <li key={value}><PointerText>{value}</PointerText></li>)}</ul></dd>
                </div>
              ))}
            </dl>
          </div>
        </article>
      ))}
    </section>
  )
}

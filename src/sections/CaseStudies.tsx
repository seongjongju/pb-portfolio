import CaseComparison from '../components/CaseComparison'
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
          <CaseComparison />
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

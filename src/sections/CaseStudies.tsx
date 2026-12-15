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
          <div>
            <h3 data-wave="title">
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
          <div className="cases__comparison">
            {[
              { label: 'Before', picture: study.beforeImage },
              { label: 'After', picture: study.afterImage },
            ].map(
              ({ label, picture }, index) =>
                (picture || study.id === 'sample-input-form') && (
                  <figure key={label}>
                    <figcaption lang="en">
                      <PointerText>{label}</PointerText>
                    </figcaption>
                    {picture ? (
                      <img src={picture.src} alt={picture.alt} />
                    ) : (
                      <div className="cases__field">
                        {index === 1 && (
                          <strong>
                            <PointerText>이메일</PointerText>
                          </strong>
                        )}
                        <span className="cases__value">
                          <PointerText>
                            {index === 0 ? '이메일을 입력하세요' : 'name@example.com'}
                          </PointerText>
                        </span>
                        {index === 1 && (
                          <small>
                            <PointerText>이메일 주소 형식으로 입력해 주세요.</PointerText>
                          </small>
                        )}
                      </div>
                    )}
                  </figure>
                ),
            )}
          </div>
        </article>
      ))}
    </section>
  )
}

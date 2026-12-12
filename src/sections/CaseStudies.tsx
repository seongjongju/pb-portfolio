import PointerText from '../components/PointerText'
import { caseStudies } from '../data/portfolio'

export default function CaseStudies() {
  return (
    <section tabIndex={-1} id="cases" className="cases band" aria-labelledby="cases-title">
      <h2 className="display" id="cases-title" lang="en" data-wave="title">
        <PointerText>CASE STUDIES</PointerText>
        <span className="display__dot">
          <PointerText>.</PointerText>
        </span>
      </h2>
      {caseStudies.map((study) => (
        <article className="cases__study" key={study.id}>
          <div>
            <small>
              <PointerText>{study.contentStatus === 'sample' && '샘플 사례'}</PointerText>
            </small>
            <h3 data-wave="title">
              <PointerText>{study.title}</PointerText>
            </h3>
            <dl>
              {[
                ['문제', study.problem],
                ['접근', study.approach],
                ['해결', study.solution],
                ['결과', study.outcome],
              ].map(
                ([term, value]) =>
                  value && (
                    <div key={term} data-wave="lines">
                      <dt>
                        <PointerText>{term}</PointerText>
                      </dt>
                      <dd>
                        <PointerText>{value}</PointerText>
                      </dd>
                    </div>
                  ),
              )}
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

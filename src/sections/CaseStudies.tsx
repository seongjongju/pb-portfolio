import { caseStudies } from '../data/portfolio'

export default function CaseStudies() {
  return (
    <section tabIndex={-1} id="cases" className="cases band" aria-labelledby="cases-title">
      <h2 className="display" id="cases-title" lang="en">Case Studies<span>.</span></h2>
      {caseStudies.map(study => (
        <article className="cases__study" key={study.id}>
          <div><small>{study.contentStatus === 'sample' && '샘플 사례'}</small><h3>{study.title}</h3>
            <dl>{[['문제', study.problem], ['접근', study.approach], ['해결', study.solution], ['결과', study.outcome]].map(([term, value]) =>
              value && <div key={term}><dt>{term}</dt><dd>{value}</dd></div>
            )}</dl>
          </div>
          <div className="cases__comparison">
            {([{ label: 'Before', picture: study.beforeImage }, { label: 'After', picture: study.afterImage }]).map(({ label, picture }, index) => (
              (picture || study.id === 'sample-input-form') && <figure key={label}>
                <figcaption lang="en">{label}</figcaption>
                {picture ? <img src={picture.src} alt={picture.alt} /> :
                  <div className="cases__field">
                    {index === 1 && <strong>이메일</strong>}
                    <span>{index === 0 ? '이메일을 입력하세요' : 'name@example.com'}</span>
                    {index === 1 && <small>이메일 주소 형식으로 입력해 주세요.</small>}
                  </div>}
              </figure>
            ))}
          </div>
        </article>
      ))}
    </section>
  )
}

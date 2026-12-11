import PointerText from './PointerText'
import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'

const sections = [
  ['hero', 'Home'], ['about', 'About'], ['projects', 'Projects'],
  ['cases', 'Cases'], ['contact', 'Contact'],
] as const

export default function PageNavigation() {
  const rail = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState<string>('hero')

  useLayoutEffect(() => {
    const bar = rail.current
    if (!bar) return
    const targets = sections.map(([id]) => document.getElementById(id))
    let frame = 0
    function update() {
      frame = 0
      const root = document.documentElement
      const limit = root.scrollHeight - root.clientHeight
      const progress = limit > 0 ? Math.min(1, Math.max(0, window.scrollY / limit)) : 0
      bar?.style.setProperty('--progress', String(progress))
      bar?.setAttribute('aria-valuenow', String(Math.round(progress * 100)))
      let active: string = 'hero'
      for (const target of targets) {
        if (target && target.getBoundingClientRect().top <= root.clientHeight * 0.38) active = target.id
      }
      setCurrent(limit > 0 && window.scrollY >= limit - 1 ? 'contact' : active)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    const sizes = new ResizeObserver(schedule)
    sizes.observe(document.body)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      sizes.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return <>
    <div ref={rail} className="progress" role="progressbar" aria-label="메인 페이지 스크롤 진행률" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
      <span />
    </div>
    <nav className="pill" aria-label="메인 섹션">{sections.map(([id, label]) =>
      <Link key={id} to={`/#${id}`} lang="en" aria-current={current === id ? 'location' : undefined}><PointerText>{label}</PointerText></Link>
    )}</nav>
  </>
}

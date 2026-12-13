import PointerText from './PointerText'
import { useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { Link } from 'react-router'

const sections = [
  ['hero', 'Home'],
  ['about', 'About'],
  ['works', 'Works'],
  ['projects', 'Projects'],
  ['cases', 'Cases'],
  ['contact', 'Contact'],
] as const

export default function PageNavigation() {
  const rail = useRef<HTMLElement>(null)
  const progress = useRef<HTMLDivElement>(null)
  const links = useRef(new Map<string, HTMLAnchorElement>())
  const mobile = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState<string>('hero')
  const [hovered, setHovered] = useState<string | null>(null)
  const highlighted = hovered ?? current

  useEffect(() => {
    const media = matchMedia('(max-width: 60.5rem)')
    function resized() {
      if (!media.matches) {
        if (mobile.current?.contains(document.activeElement)) links.current.get(current)?.focus()
        setOpen(false)
      }
    }
    media.addEventListener('change', resized)
    return () => media.removeEventListener('change', resized)
  }, [current])

  useEffect(() => {
    if (!open) return
    function outside(event: globalThis.PointerEvent) {
      if (event.target instanceof Node && !mobile.current?.contains(event.target)) {
        if (mobile.current?.contains(document.activeElement)) toggle.current?.focus()
        setOpen(false)
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  useLayoutEffect(() => {
    const bar = progress.current
    if (!bar) return
    const targets = sections.map(([id]) => document.getElementById(id))
    let frame = 0
    function update() {
      frame = 0
      const root = document.documentElement
      const limit = root.scrollHeight - root.clientHeight
      const progress = limit > 0 ? Math.min(1, Math.max(0, window.scrollY / limit)) : 0
      bar!.style.setProperty('--progress', String(progress))
      bar!.setAttribute('aria-valuenow', String(Math.round(progress * 100)))
      let active: string = 'hero'
      for (const target of targets)
        if (
          target &&
          (target.dataset.scroll
            ? Number(target.dataset.scroll) - window.scrollY <= 1
            : target.getBoundingClientRect().top <= root.clientHeight * 0.38)
        )
          active = target.id
      setCurrent(limit > 0 && window.scrollY >= limit - 1 ? 'contact' : active)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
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

  useLayoutEffect(() => {
    const bar = rail.current,
      link = links.current.get(highlighted)
    if (!bar || !link) return
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const nav = bar.getBoundingClientRect(),
          item = link.getBoundingClientRect()
        bar.style.setProperty('--indicator-x', `${item.left - nav.left - 1}px`)
        bar.style.setProperty('--indicator-y', `${item.top - nav.top - 1}px`)
        bar.style.setProperty('--indicator-width', `${item.width}px`)
        bar.style.setProperty('--indicator-height', `${item.height}px`)
      })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(bar)
    for (const item of links.current.values()) observer.observe(item)
    window.addEventListener('resize', update)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [highlighted])

  function enter(event: PointerEvent<HTMLAnchorElement>, id: string) {
    if (event.pointerType === 'mouse') setHovered(id)
  }

  return (
    <>
      <div
        ref={progress}
        className="progress"
        role="progressbar"
        aria-label="메인 페이지 스크롤 진행률"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
      >
        <span />
      </div>
      <nav ref={rail} className="pill" aria-label="메인 섹션">
        <span className="pill__indicator" aria-hidden="true" />
        {sections.map(([id, label]) => (
          <Link
            key={id}
            ref={(element) => {
              if (element) links.current.set(id, element)
              else links.current.delete(id)
            }}
            className="pill__link"
            to={`/#${id}`}
            lang="en"
            aria-current={current === id ? 'location' : undefined}
            data-indicator-active={highlighted === id || undefined}
            onPointerEnter={(event) => enter(event, id)}
            onPointerLeave={(event) => {
              if (event.pointerType === 'mouse') setHovered(null)
            }}
            onFocus={() => setHovered(id)}
            onBlur={() => setHovered(null)}
          >
            <PointerText>{label}</PointerText>
          </Link>
        ))}
      </nav>
      <div
        ref={mobile}
        className="mobile-nav"
        data-open={open || undefined}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
        }}
      >
        <button
          ref={toggle}
          type="button"
          className="mobile-nav__toggle"
          aria-label={open ? '메뉴 닫기' : '메뉴 열기'}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="mobile-nav__icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
        <nav
          id={panelId}
          className="mobile-nav__panel"
          aria-label="메인 섹션"
          aria-hidden={!open}
          inert={!open}
        >
          {sections.map(([id, label]) => (
            <Link
              key={id}
              className="mobile-nav__link"
              to={`/#${id}`}
              lang="en"
              aria-current={current === id ? 'location' : undefined}
              onClick={() => {
                toggle.current?.focus({ preventScroll: true })
                setOpen(false)
              }}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </>
  )
}

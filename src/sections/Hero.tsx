import PointerText from '../components/PointerText'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import HeroTitleLine from '../components/HeroTitleLine'
import { mountHeroTypography } from '../lib/heroTypography'

export default function Hero() {
  const hero = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const [loading, setLoading] = useState(true)
  const typography = useRef<ReturnType<typeof mountHeroTypography> | null>(null)
  useLayoutEffect(() => {
    if (!frame.current) return
    const controller = mountHeroTypography(frame.current)
    typography.current = controller
    return () => {
      controller.dispose()
      typography.current = null
    }
  }, [])
  useLayoutEffect(() => {
    if (!loading) typography.current?.start()
  }, [loading])
  useEffect(() => {
    let mounted = true
    const finish = () => {
      if (mounted) setLoading(false)
    }
    document.fonts.load('1em "Archivo Black"').then(finish, finish)
    const timeout = window.setTimeout(finish, 1500)
    return () => {
      mounted = false
      clearTimeout(timeout)
    }
  }, [])

  useEffect(() => {
    const section = hero.current,
      view = frame.current,
      canvasHost = host.current
    if (!section || !view || !canvasHost) return
    const media = matchMedia('(prefers-reduced-motion: no-preference)')
    const desktop = matchMedia('(min-width: 64rem) and (hover: hover) and (pointer: fine)')
    let generation = 0
    let dispose: (() => void) | undefined
    async function sync() {
      const request = ++generation
      dispose?.()
      dispose = undefined
      if (!media.matches || !section || !view || !canvasHost) return
      delete section.dataset.static
      try {
        const { mountHeroMotion } = await import('../lib/heroMotion')
        if (request !== generation) return
        dispose = mountHeroMotion(section, view, canvasHost, desktop.matches)
        if (!dispose) section.dataset.static = ''
      } catch {
        if (request === generation) section.dataset.static = ''
      }
    }
    void sync()
    media.addEventListener('change', sync)
    desktop.addEventListener('change', sync)
    return () => {
      generation++
      dispose?.()
      media.removeEventListener('change', sync)
      desktop.removeEventListener('change', sync)
    }
  }, [])

  return (
    <>
      <section ref={hero} tabIndex={-1} className="hero" id="hero" aria-labelledby="hero-title">
        <div className="hero__frame band" ref={frame}>
          <header className="hero__header">
            <strong>
              <PointerText>SEONG JONG JU</PointerText>
              <span aria-hidden="true">
                <PointerText>.</PointerText>
              </span>
            </strong>
            <span aria-hidden="true" />
          </header>
          <div className="hero__stage">
            <h1 id="hero-title" lang="en" aria-label="Web Publisher." data-revealing>
              <HeroTitleLine>Web</HeroTitleLine>
              <HeroTitleLine accentDot>Publisher.</HeroTitleLine>
            </h1>
            <div className="hero__next" aria-hidden="true" lang="en" data-revealing>
              <HeroTitleLine>Portfolio.</HeroTitleLine>
            </div>
          </div>
          <div className="hero__footer">
            <p>
              <PointerText>성종주 </PointerText>
              <span className="hero__separator">
                <PointerText>/</PointerText>
              </span>
              <PointerText> 웹 퍼블리셔</PointerText>
            </p>
            <Link to="/#works">
              <PointerText>View work </PointerText>
              <span aria-hidden="true">
                <PointerText>↓</PointerText>
              </span>
            </Link>
          </div>
          {loading && (
            <span className="hero__loading" role="status">
              <PointerText>불러오는 중</PointerText>
            </span>
          )}
        </div>
      </section>
      <div ref={host} className="glass" aria-hidden="true" />
    </>
  )
}

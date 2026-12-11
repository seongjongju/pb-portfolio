import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'

export default function Hero() {
  const hero = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let mounted = true
    const finish = () => { if (mounted) setLoading(false) }
    document.fonts.load('1em "Archivo Black"').then(finish, finish)
    const timeout = window.setTimeout(finish, 1500)
    return () => { mounted = false; clearTimeout(timeout) }
  }, [])

  useEffect(() => {
    const section = hero.current, view = frame.current, canvasHost = host.current
    if (!section || !view || !canvasHost) return
    const media = matchMedia('(min-width: 64rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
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
        dispose = mountHeroMotion(section, view, canvasHost)
        if (!dispose) section.dataset.static = ''
      } catch {
        if (request === generation) section.dataset.static = ''
      }
    }
    void sync()
    media.addEventListener('change', sync)
    return () => {
      generation++
      dispose?.()
      media.removeEventListener('change', sync)
    }
  }, [])

  return <section ref={hero} tabIndex={-1} className="hero" id="hero" aria-labelledby="hero-title">
    <div className="hero__frame band" ref={frame}>
      <header className="hero__header"><strong>성종주<span aria-hidden="true">.</span></strong>
        <Link to="/#projects">작업물 보기 <span aria-hidden="true">↘</span></Link>
      </header>
      <div className="hero__stage">
        <h1 id="hero-title" lang="en"><span>Web</span><span>Publisher<span className="hero__dot">.</span></span></h1>
        <div className="hero__next" aria-hidden="true" lang="en">About<br />Me.</div>
        <div className="glass" aria-hidden="true"><div ref={host} className="glass__canvas" /></div>
      </div>
      <div className="hero__footer"><p>성종주 <span>/</span> 웹 퍼블리셔</p><Link lang="en" to="/#about">About <span aria-hidden="true">↓</span></Link></div>
      {loading && <span className="hero__loading" role="status">불러오는 중</span>}
    </div>
  </section>
}

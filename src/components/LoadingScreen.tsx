import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export default function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = host.current!
    const root = document.documentElement
    const hero = document.getElementById('hero')
    hero?.setAttribute('data-intro-revealed', '')
    root.dataset.intro = 'loading'
    element.focus({ preventScroll: true })
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const small = matchMedia('(max-width: 60.5rem), (hover: none), (pointer: coarse)').matches
    const tracks = [...element.querySelectorAll<HTMLElement>('.intro__track')]
    const bar = element.querySelector<HTMLElement>('.intro__fill')!
    const status = element.querySelector<HTMLElement>('[role="status"]')!
    const state = { value: 0 }
    let settled = 0,
      disposed = false,
      exiting = false,
      raf = 0
    const began = performance.now()
    let exit: gsap.core.Timeline | undefined
    function complete() {
      if (disposed) return
      disposed = true
      try {
        sessionStorage.setItem('portfolio:intro:played', '1')
      } catch {
        /* Storage is optional. */
      }
      root.removeAttribute('data-intro')
      gsap.set('.pill, .mobile-nav, .hero__outline', { clearProps: 'opacity,visibility,transform' })
      document
        .querySelectorAll<HTMLElement>('.hero__letter')
        .forEach((letter) => letter.style.removeProperty('transform'))
      document.getElementById('hero')?.focus({ preventScroll: true })
      window.dispatchEvent(new Event('portfolio:intro-complete'))
      onComplete()
      ScrollTrigger.refresh()
    }
    function draw() {
      const value = reduced ? Math.floor(Math.min(100, state.value)) : Math.min(100, state.value)
      for (const [index, track] of tracks.entries()) {
        const divisor = 10 ** (2 - index)
        const base = Math.floor(value / divisor)
        const fraction = reduced
          ? 0
          : divisor === 1
            ? value % 1
            : gsap.utils.clamp(0, 1, (value % divisor) - divisor + 1)
        track.style.transform = `translateY(${-((base + fraction) % 10)}em)`
      }
      bar.style.transform = `scaleX(${value / 100})`
      element.dataset.progress = value.toFixed(2)
    }
    function finish() {
      if (exiting || disposed) return
      exiting = true
      state.value = 100
      draw()
      status.textContent = '준비 완료'
      const duration = reduced ? 0.15 : small ? 1 : 1.5
      if (!reduced) {
        gsap.set('.pill, .mobile-nav', { autoAlpha: 0, y: 20 })
        gsap.set('.hero__outline', { autoAlpha: 0 })
      }
      root.dataset.intro = 'reveal'
      if (reduced) {
        exit = gsap.timeline({ onComplete: complete }).to(element, { opacity: 0, duration })
        return
      }
      const letters = document.querySelectorAll('.hero__letter')
      exit = gsap
        .timeline({ onComplete: complete })
        .to('.intro__text', { yPercent: -115, duration: duration * 0.24, ease: 'power3.in' })
        .to(
          element,
          { clipPath: 'inset(0 0 100% 0)', duration: duration * 0.65, ease: 'power3.inOut' },
          duration * 0.16,
        )
        .to(
          '.intro__line',
          { y: () => -element.clientHeight, scaleY: 3, duration: duration * 0.65, ease: 'power3.inOut' },
          duration * 0.16,
        )
      if (!reduced)
        exit.fromTo(
          letters,
          { yPercent: 115 },
          { yPercent: 0, duration: duration * 0.4, stagger: duration * 0.012, ease: 'power3.out' },
          duration * 0.44,
        )
      exit
        .to('.hero__outline', { autoAlpha: 1, duration: 0.75, ease: 'power3.out' }, duration * 0.44)
        .to('.pill, .mobile-nav', { autoAlpha: 1, y: 0, duration: 0.75, ease: 'power3.out' }, duration * 0.55)
      exit.to({}, { duration: duration * 0.01 }, duration * 0.99)
    }
    function tick() {
      if (disposed) return
      const elapsed = performance.now() - began
      const target = Math.min(1, elapsed / 1200) * 100 * (settled / 4)
      const destination = elapsed >= 8000 ? 100 : target
      state.value += (destination - state.value) * 0.18
      draw()
      if (elapsed >= 1200 && destination === 100 && 100 - state.value < 0.025) finish()
    }
    const ready = () => {
      if (!disposed) settled++
    }
    const fonts = [
      document.fonts.load('1em "Archivo Black"', '0123456789SEONGJONGJU'),
      document.fonts.load('500 1em "Pretendard Variable"', '성종주 LOADING PORTFOLIO'),
    ]
    fonts.forEach((font) => {
      void font.then(ready, ready)
    })
    // Two paints include the parent effects that initialize Lenis and ScrollTrigger.
    raf = requestAnimationFrame(() => {
      ready()
      raf = requestAnimationFrame(ready)
    })
    gsap.ticker.add(tick)
    const safety = window.setTimeout(complete, 11000)
    const fallback = window.setTimeout(() => {
      settled = 4
      try {
        finish()
      } catch {
        complete()
      }
    }, 8000)
    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      clearTimeout(safety)
      clearTimeout(fallback)
      gsap.ticker.remove(tick)
      exit?.kill()
      gsap.set('.pill, .mobile-nav, .hero__outline', { clearProps: 'opacity,visibility,transform' })
      gsap.killTweensOf(document.querySelectorAll('.hero__letter'))
      root.removeAttribute('data-intro')
      window.dispatchEvent(new Event('portfolio:intro-complete'))
    }
  }, [onComplete])
  return (
    <div ref={host} className="intro" data-progress="0" tabIndex={-1}>
      <div className="intro__top">
        <span className="intro__mask">
          <span className="intro__text">SEONGJONGJU</span>
        </span>
        <span className="intro__mask">
          <span className="intro__text">
            <span className="intro__portfolio">PORTFOLIO </span>2026
          </span>
        </span>
      </div>
      <div className="intro__bottom">
        <span className="intro__mask">
          <span className="intro__text">LOADING...</span>
        </span>
        <div className="intro__mask" aria-hidden="true">
          <div className="intro__counter intro__text">
            {[2, 11, 11].map((count, index) => (
              <span className="intro__wheel" key={index}>
                <span className="intro__track">
                  {Array.from({ length: count }, (_, n) => (
                    <span key={n}>{n % 10}</span>
                  ))}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="intro__line" aria-hidden="true">
        <span className="intro__fill" />
      </div>
      <span className="intro__status" role="status" aria-live="polite">
        화면 준비 중
      </span>
    </div>
  )
}

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let introPlayed = false

export function mountHeroTypography(frame: HTMLElement) {
  const hero = frame.closest<HTMLElement>('.hero')!
  const first = frame.querySelector<HTMLElement>('h1')!
  const second = frame.querySelector<HTMLElement>('.hero__next')!
  const groups = [first, second].map((title) => ({
    title,
    letters: [...title.querySelectorAll<HTMLElement>('.hero__ink')].map((ink) => ({
      ink,
      slot: ink.closest<HTMLElement>('.hero__slot')!,
      cx: 0,
      cy: 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
    })),
  }))
  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  first.toggleAttribute('data-revealing', !introPlayed && motion.matches)
  const reflect = () => frame.dispatchEvent(new Event('hero-type-change'))
  let visible = true,
    measure = true,
    listening = false,
    started = false
  let firstReveal: gsap.core.Tween | undefined
  let pointer: { x: number; y: number } | null = null

  const animation = gsap.matchMedia()
  animation.add(motion.media, () => {
    function syncMask(progress: number) {
      const masked = progress < 1
      if (masked !== second.hasAttribute('data-revealing')) {
        second.toggleAttribute('data-revealing', masked)
        if (masked) neutral()
        else layout()
      }
      reflect()
    }
    gsap
      .timeline({
        onUpdate() {
          syncMask(this.progress())
        },
        scrollTrigger: {
          trigger: hero,
          start: '48% top',
          end: '58% top',
          scrub: 0.3,
          invalidateOnRefresh: true,
          onRefresh: (trigger) => syncMask(trigger.animation!.progress()),
        },
      })
      .fromTo(
        second.querySelectorAll('.hero__reveal'),
        { '--reveal-y': '115%' },
        {
          '--reveal-y': '0%',
          stagger: 0.035,
          ease: 'none',
          duration: 1,
        },
      )
  })

  function tick(_time: number, millis: number) {
    let changed = false,
      settling = false
    const seconds = Math.min(millis / 1000, 0.064)
    for (const group of groups) {
      const shown =
        !group.title.hasAttribute('data-revealing') && Number(getComputedStyle(group.title).opacity) > 0
      for (const char of group.letters) {
        if (!shown && char.x === 0 && char.y === 0 && char.vx === 0 && char.vy === 0) continue
        if (measure && pointer && shown) {
          const rect = char.slot.getBoundingClientRect()
          char.cx = rect.left + rect.width / 2
          char.cy = rect.top + rect.height / 2
        }
        const dx = pointer && shown ? pointer.x - char.cx : 0
        const dy = pointer && shown ? pointer.y - char.cy : 0
        const distance = Math.hypot(dx, dy)
        const attraction = Math.min(1, 40 / Math.max(distance, 1)) * Math.max(0, 1 - distance / 250)
        const tx = dx * attraction,
          ty = dy * attraction
        if (char.x === tx && char.y === ty && !char.vx && !char.vy) continue
        for (let left = seconds; left > 0; left -= 1 / 120) {
          const dt = Math.min(left, 1 / 120)
          char.vx += ((tx - char.x) * 230 - char.vx * 20) * dt
          char.vy += ((ty - char.y) * 230 - char.vy * 20) * dt
          char.x += char.vx * dt
          char.y += char.vy * dt
        }
        const limit = Math.max(1, Math.hypot(char.x, char.y) / 40)
        char.x /= limit
        char.y /= limit
        if (Math.hypot(char.x - tx, char.y - ty) + Math.hypot(char.vx, char.vy) < 0.04) {
          char.x = tx
          char.y = ty
          char.vx = char.vy = 0
        } else settling = true
        changed = true
      }
    }
    if (changed) {
      for (const group of groups)
        for (const char of group.letters) {
          char.ink.style.transform = char.x || char.y ? `translate(${char.x}px, ${char.y}px)` : ''
        }
      reflect()
    }
    measure = false
    if (!settling) stop()
  }
  function stop() {
    gsap.ticker.remove(tick)
    listening = false
  }
  function schedule() {
    if (listening || !visible || document.hidden || !motion.matches) return
    listening = true
    gsap.ticker.add(tick, false, true)
  }
  function layout() {
    measure = true
    if (pointer || listening) schedule()
  }
  function leave() {
    pointer = null
    schedule()
  }
  function move(event: PointerEvent) {
    if (
      (event.pointerType === 'mouse' && event.buttons) ||
      (event.pointerType === 'touch' && event.buttons === 0) ||
      !motion.matches
    )
      return leave()
    if (!pointer) measure = true
    pointer = { x: event.clientX, y: event.clientY }
    schedule()
  }
  function neutral() {
    stop()
    pointer = null
    for (const group of groups)
      for (const char of group.letters) {
        char.x = char.y = char.vx = char.vy = 0
        char.ink.style.removeProperty('transform')
      }
    reflect()
  }
  function sync() {
    neutral()
    if (!motion.matches) {
      firstReveal?.progress(1)
      first.removeAttribute('data-revealing')
    }
    if (motion.matches) ScrollTrigger.refresh()
  }
  const visibility = () => {
    if (document.hidden) neutral()
    else layout()
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (!visible) neutral()
    else layout()
  })
  const sizes = new ResizeObserver(layout)
  sizes.observe(frame)
  observer.observe(frame)
  frame.addEventListener('hero-scene-change', layout)
  frame.addEventListener('pointermove', move, { passive: true })
  frame.addEventListener('pointerleave', leave)
  frame.addEventListener('pointerdown', leave)
  window.addEventListener('scroll', layout, { passive: true })
  window.addEventListener('pointerup', leave)
  window.addEventListener('pointercancel', leave)
  window.addEventListener('blur', leave)
  document.addEventListener('visibilitychange', visibility)
  document.fonts.addEventListener('loadingdone', layout)
  motion.addEventListener('change', sync)
  return {
    start() {
      if (started) return
      started = true
      if (first.hasAttribute('data-revealing')) {
        introPlayed = true
        firstReveal = gsap.to(first.querySelectorAll('.hero__reveal'), {
          '--reveal-y': '0%',
          stagger: 0.035,
          ease: 'power2.out',
          duration: 0.8,
          onUpdate: reflect,
          onComplete() {
            first.removeAttribute('data-revealing')
            layout()
            reflect()
          },
        })
      }
      ScrollTrigger.refresh()
    },
    dispose() {
      neutral()
      firstReveal?.revert()
      animation.revert()
      observer.disconnect()
      sizes.disconnect()
      frame.removeEventListener('hero-scene-change', layout)
      frame.removeEventListener('pointermove', move)
      frame.removeEventListener('pointerleave', leave)
      frame.removeEventListener('pointerdown', leave)
      window.removeEventListener('scroll', layout)
      window.removeEventListener('pointerup', leave)
      window.removeEventListener('pointercancel', leave)
      window.removeEventListener('blur', leave)
      document.removeEventListener('visibilitychange', visibility)
      document.fonts.removeEventListener('loadingdone', layout)
      motion.removeEventListener('change', sync)
    },
  }
}

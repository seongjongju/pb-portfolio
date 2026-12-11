import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { createLiquidGlass } from './liquidGlass'

gsap.registerPlugin(ScrollTrigger)

export function mountHeroMotion(hero: HTMLElement, frame: HTMLElement, host: HTMLDivElement, desktop: boolean) {
  const glass = createLiquidGlass(frame, host)
  if (!glass) return
  let dirty = true, visible = true, disposed = false
  let width = 0, height = 0
  let x = 0, y = 0, targetX = 0, targetY = 0
  let vx = 0, vy = 0, energy = 0, angle = 0
  const pose = { opacity: 1 }
  const invalidate = () => { dirty = true }
  const lenis = desktop ? new Lenis({ autoRaf: false, smoothWheel: true, syncTouch: false }) : null
  lenis?.on('scroll', ScrollTrigger.update)
  const cancelGlide = () => lenis?.scrollTo(window.scrollY, { immediate: true, force: true })
  const onKey = (event: KeyboardEvent) => {
    if (['Tab', 'Home', 'End', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', ' '].includes(event.key)) cancelGlide()
  }

  hero.dataset.motion = 'active'
  const animation = gsap.context(() => {
    if (!desktop) return
    gsap.timeline({
      defaults: { ease: 'none' },
      onUpdate: () => {
        invalidate()
        frame.dispatchEvent(new Event('hero-scene-change'))
      },
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
    })
      .fromTo('h1', { yPercent: 4 }, { yPercent: 0, duration: .25 }, 0)
      .to('h1', { yPercent: -8, opacity: 0, duration: .18 }, .34)
      .set('.hero__next', { opacity: 1 }, .50)
      .call(() => { frame.dispatchEvent(new Event('hero-next-enter')) }, [], .50)
      .to(frame, { backgroundColor: '#f5f4f0', duration: .30 }, .70)
      .set(frame, { color: '#101010' }, .83)
      .to(pose, { opacity: 0, duration: .24, onUpdate: () => { host.style.opacity = String(pose.opacity) } }, .74)
  }, hero)

  function reset() {
    targetX = width * (desktop ? .56 : .62)
    targetY = height * .49
  }
  function resize() {
    width = frame.clientWidth
    height = frame.clientHeight
    glass?.resize(width, height, desktop)
    reset()
    x = targetX
    y = targetY
    vx = vy = energy = 0
    invalidate()
  }
  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return
    const rect = frame.getBoundingClientRect()
    targetX = event.clientX - rect.left
    targetY = event.clientY - rect.top
  }

  // CSS top transitions in the current typography continue after pointer input
  // stops. Repaint the source during these transitions, then reuse the texture.
  const transitioning = new Set<EventTarget>()
  function transition(event: TransitionEvent) {
    if (event.propertyName !== 'top' || !event.target) return
    if (event.type === 'transitionrun') transitioning.add(event.target)
    else transitioning.delete(event.target)
    invalidate()
  }
  function tick(time: number, delta: number) {
    if (document.hidden) return
    lenis?.raf(time * 1000)
    if (!visible || pose.opacity <= .001) return
    const moving = Math.hypot(targetX-x, targetY-y) + Math.hypot(vx, vy) + energy > .01
    const repaint = dirty || transitioning.size > 0
    if (!moving && !repaint) return
    // Small substeps preserve damping and overshoot even on slower frames.
    let remaining = Math.min(delta / 1000, .064)
    while (remaining > 0) {
      const dt = Math.min(remaining, 1 / 120)
      vx += ((targetX - x) * 125 - vx * 17) * dt
      vy += ((targetY - y) * 125 - vy * 17) * dt
      x += vx * dt
      y += vy * dt
      const speed = Math.hypot(vx, vy)
      if (speed > 8) angle = Math.atan2(vy, vx)
      energy += (Math.min(speed / 1800, 1) - energy) * (1 - Math.exp(-dt * 11))
      remaining -= dt
    }
    glass?.draw(x, y, angle, energy, repaint)
    dirty = false
  }
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (!visible) reset()
    invalidate()
  })
  intersection.observe(frame)
  const size = new ResizeObserver(resize)
  size.observe(frame)
  const contents = new MutationObserver(invalidate)
  contents.observe(frame, { subtree: true, characterData: true, childList: true })
  function fontsChanged() {
    if (disposed) return
    invalidate()
    if (desktop) ScrollTrigger.refresh()
  }
  void document.fonts.ready.then(fontsChanged)
  document.fonts.addEventListener('loadingdone', fontsChanged)
  frame.addEventListener('hero-type-change', invalidate)
  for (const type of ['transitionrun', 'transitionend', 'transitioncancel'] as const) frame.addEventListener(type, transition)
  frame.addEventListener('pointermove', move, { passive: true })
  frame.addEventListener('pointerleave', reset)
  window.addEventListener('blur', reset)
  window.addEventListener('keydown', onKey)
  document.addEventListener('click', cancelGlide, true)
  window.addEventListener('popstate', cancelGlide)
  resize()
  if (desktop) ScrollTrigger.refresh()
  gsap.ticker.add(tick)

  function dispose() {
    if (disposed) return
    disposed = true
    host.removeEventListener('webglcontextlost', dispose, true)
    gsap.ticker.remove(tick)
    intersection.disconnect()
    size.disconnect()
    contents.disconnect()
    document.fonts.removeEventListener('loadingdone', fontsChanged)
    frame.removeEventListener('hero-type-change', invalidate)
    for (const type of ['transitionrun', 'transitionend', 'transitioncancel'] as const) frame.removeEventListener(type, transition)
    frame.removeEventListener('pointermove', move)
    frame.removeEventListener('pointerleave', reset)
    window.removeEventListener('blur', reset)
    document.removeEventListener('click', cancelGlide, true)
    window.removeEventListener('popstate', cancelGlide)
    window.removeEventListener('keydown', onKey)
    lenis?.destroy()
    animation.revert()
    host.style.removeProperty('opacity')
    glass?.dispose()
    delete hero.dataset.motion
    hero.dataset.static = ''
  }
  host.addEventListener('webglcontextlost', dispose, true)
  return dispose
}

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { createLiquidGlass } from './liquidGlass'

gsap.registerPlugin(ScrollTrigger)

export function mountHeroMotion(
  hero: HTMLElement,
  frame: HTMLElement,
  host: HTMLDivElement,
  desktop: boolean,
) {
  const main = hero.closest('main')
  if (!main) return
  let dirty = true,
    disposed = false
  const invalidate = () => {
    dirty = true
  }
  const glass = createLiquidGlass(main, frame, host, invalidate)
  if (!glass) return
  let width = 0,
    height = 0,
    frameHeight = 0
  let shrinkStart = 0,
    heroEnd = 0,
    bodyRadius = 0
  let x = 0,
    y = 0,
    targetX = 0,
    targetY = 0
  let vx = 0,
    vy = 0
  const pose = { x: desktop ? 0.56 : 0.62, y: 0.49, turn: -0.22, scale: 1 }

  hero.dataset.motion = 'active'
  const animation = gsap.context(() => {
    gsap
      .timeline({
        defaults: { ease: 'none' },
        onUpdate: () => {
          invalidate()
          frame.dispatchEvent(new Event('hero-scene-change'))
        },
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
        },
      })
      .fromTo('h1', { yPercent: 4 }, { yPercent: 0, duration: 0.25 }, 0)
      .from(pose, { scale: 0.84, turn: -0.48, duration: 0.25 }, 0)
      .to(pose, { x: 0.71, y: 0.43, turn: 0.9, scale: 1.12, duration: 0.4 }, 0.25)
      .to(pose, { x: 0.76, y: 0.38, turn: 1.2, scale: 0.88, duration: 0.35 }, 0.65)
      .to('h1', { yPercent: -8, opacity: 0, duration: 0.18 }, 0.34)
      .set('.hero__next', { opacity: 1 }, 0.5)
      .to(frame, { backgroundColor: '#f5f4f0', duration: 0.3 }, 0.7)
      .set(frame, { color: '#101010' }, 0.83)
  }, hero)

  function reset() {
    targetX = 0
    targetY = 0
  }
  function resize() {
    width = host.clientWidth
    height = host.clientHeight
    frameHeight = frame.clientHeight
    const bounds = hero.getBoundingClientRect()
    heroEnd = bounds.bottom + window.scrollY
    shrinkStart = desktop ? heroEnd - height * 1.35 : bounds.top + window.scrollY
    bodyRadius = matchMedia('(min-width: 768px)').matches ? 48 : 40
    glass?.resize(width, height)
    invalidate()
  }
  function move(event: PointerEvent) {
    if (!event.isPrimary) return
    targetX = event.clientX - width / 2
    targetY = event.clientY - height / 2
  }
  function releaseTouch(event: PointerEvent) {
    if (event.pointerType !== 'mouse') reset()
  }

  function tick(_time: number, delta: number) {
    if (document.hidden) return
    const moving = Math.hypot(targetX - x, targetY - y) + Math.hypot(vx, vy) > 0.01
    const repaint = dirty
    if (!moving && !repaint) return
    // Small substeps preserve damping and overshoot even on slower frames.
    let remaining = Math.min(delta / 1000, 0.064)
    while (remaining > 0) {
      const dt = Math.min(remaining, 1 / 120)
      vx += ((targetX - x) * 125 - vx * 17) * dt
      vy += ((targetY - y) * 125 - vy * 17) * dt
      x += vx * dt
      y += vy * dt
      remaining -= dt
    }
    const exit = gsap.utils.clamp(0, 1, (window.scrollY - shrinkStart) / Math.max(1, heroEnd - shrinkStart))
    const blend = exit * exit * (3 - 2 * exit)
    const mix = gsap.utils.interpolate
    const heroRadius = Math.min(width * (desktop ? 0.19 : 0.24), frameHeight * 0.38) * pose.scale
    glass?.draw(
      {
        x: mix(pose.x * width + x * 0.55, width / 2 + x, blend),
        y: mix(pose.y * frameHeight + y * 0.55, height / 2 + y, blend),
        radius: mix(heroRadius, bodyRadius, blend),
        bodyBlend: blend,
        turn: pose.turn,
        velocityX: Math.tanh((vx * mix(0.55, 1, blend)) / 900),
        velocityY: Math.tanh((vy * mix(0.55, 1, blend)) / 900),
      },
      repaint,
    )
    dirty = false
  }
  const size = new ResizeObserver(resize)
  size.observe(frame)
  size.observe(host)
  size.observe(main)
  const contents = new MutationObserver(invalidate)
  contents.observe(main, { subtree: true, characterData: true, childList: true })
  function fontsChanged() {
    if (disposed) return
    invalidate()
    ScrollTrigger.refresh()
  }
  void document.fonts.ready.then(fontsChanged)
  document.fonts.addEventListener('loadingdone', fontsChanged)
  frame.addEventListener('hero-type-change', invalidate)
  main.addEventListener('pointer-text-motion', invalidate)
  for (const type of ['pointerover', 'pointerout', 'focusin', 'focusout'] as const)
    main.addEventListener(type, invalidate)
  window.addEventListener('scroll', invalidate, { passive: true })
  document.addEventListener('visibilitychange', invalidate)
  window.addEventListener('pointermove', move, { passive: true })
  window.addEventListener('pointerdown', move, { passive: true })
  window.addEventListener('pointerup', releaseTouch)
  window.addEventListener('pointercancel', reset)
  document.documentElement.addEventListener('pointerleave', reset)
  window.addEventListener('blur', reset)
  resize()
  ScrollTrigger.refresh()
  gsap.ticker.add(tick)

  function dispose() {
    if (disposed) return
    disposed = true
    host.removeEventListener('webglcontextlost', dispose, true)
    gsap.ticker.remove(tick)
    size.disconnect()
    contents.disconnect()
    document.fonts.removeEventListener('loadingdone', fontsChanged)
    frame.removeEventListener('hero-type-change', invalidate)
    main?.removeEventListener('pointer-text-motion', invalidate)
    for (const type of ['pointerover', 'pointerout', 'focusin', 'focusout'] as const)
      main?.removeEventListener(type, invalidate)
    window.removeEventListener('scroll', invalidate)
    document.removeEventListener('visibilitychange', invalidate)
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerdown', move)
    window.removeEventListener('pointerup', releaseTouch)
    window.removeEventListener('pointercancel', reset)
    document.documentElement.removeEventListener('pointerleave', reset)
    window.removeEventListener('blur', reset)
    animation.revert()
    glass?.dispose()
    delete hero.dataset.motion
    hero.dataset.static = ''
  }
  host.addEventListener('webglcontextlost', dispose, true)
  return dispose
}

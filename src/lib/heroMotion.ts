import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { createLiquidGlass } from './liquidGlass'

gsap.registerPlugin(ScrollTrigger)

export function mountHeroMotion(hero: HTMLElement, stage: HTMLElement, host: HTMLDivElement) {
  const glass = createLiquidGlass(host)
  if (!glass) return
  const title = hero.querySelector('h1')
  const second = hero.querySelector('.hero__next')
  const pose = { turn: -.42, scale: .84 }
  hero.dataset.motion = 'active'
  const lenis = new Lenis({ autoRaf: false, smoothWheel: true, syncTouch: false })
  lenis.on('scroll', ScrollTrigger.update)
  const cancelGlide = () => lenis.scrollTo(window.scrollY, { immediate: true, force: true })
  const onKey = (event: KeyboardEvent) => {
    if (['Tab', 'Home', 'End', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', ' '].includes(event.key)) cancelGlide()
  }
  window.addEventListener('keydown', onKey)
  document.addEventListener('click', cancelGlide, true)
  window.addEventListener('popstate', cancelGlide)

  const animation = gsap.context(() => {
    const timeline = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
    })
    timeline.to(pose, { turn: -.15, scale: .98, duration: .25 }, 0)
      .fromTo(title, { yPercent: 4 }, { yPercent: 0, duration: .25 }, 0)
      .to(pose, { turn: 1.12, scale: 1.04, duration: .40 }, .25)
      .to(title, { yPercent: -8, opacity: 0, duration: .18 }, .34)
      .fromTo(second, { opacity: 0, yPercent: 9 }, { opacity: 1, yPercent: 0, duration: .17 }, .50)
      .to(pose, { turn: 1.46, scale: .82, duration: .35 }, .65)
      .to(host, { xPercent: -16, yPercent: 6, duration: .60 }, .25)
      .to(stage, { backgroundColor: '#f5f4f0', duration: .30 }, .70)
      .set(stage, { color: '#101010' }, .83)
  }, hero)

  let x = 0, y = 0, targetX = 0, targetY = 0
  let dirty = true, visible = true, lastTurn = NaN, lastScale = NaN
  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return
    const rect = stage.getBoundingClientRect()
    targetX = Math.max(-1, Math.min(1, 2 * (event.clientX - rect.left) / rect.width - 1))
    targetY = Math.max(-1, Math.min(1, 2 * (event.clientY - rect.top) / rect.height - 1))
  }
  function reset() { targetX = targetY = 0 }
  function resize() { glass?.resize(); dirty = true }
  function tick(time: number, delta: number) {
    if (document.hidden) return
    lenis.raf(time * 1000)
    if (!visible) return
    const moving = Math.abs(x - targetX) + Math.abs(y - targetY) > .0003
    if (!moving && !dirty && lastTurn === pose.turn && lastScale === pose.scale) return
    const weight = 1 - Math.exp(-Math.min(delta, 80) / 120)
    x += (targetX - x) * weight
    y += (targetY - y) * weight
    glass?.draw(pose.turn, pose.scale, x, y)
    lastTurn = pose.turn
    lastScale = pose.scale
    dirty = false
  }
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (!visible) reset()
    dirty = true
  })
  intersection.observe(stage)
  const size = new ResizeObserver(resize)
  size.observe(host)
  stage.addEventListener('pointermove', move, { passive: true })
  stage.addEventListener('pointerleave', reset)
  window.addEventListener('blur', reset)
  resize()
  ScrollTrigger.refresh()
  gsap.ticker.add(tick)
  let disposed = false
  function dispose() {
    if (disposed) return
    disposed = true
    host.removeEventListener('webglcontextlost', dispose, true)
    gsap.ticker.remove(tick)
    intersection.disconnect()
    size.disconnect()
    stage.removeEventListener('pointermove', move)
    stage.removeEventListener('pointerleave', reset)
    window.removeEventListener('blur', reset)
    document.removeEventListener('click', cancelGlide, true)
    window.removeEventListener('popstate', cancelGlide)
    window.removeEventListener('keydown', onKey)
    lenis.destroy()
    animation.revert()
    glass?.dispose()
    delete hero.dataset.motion
    hero.dataset.static = ''
  }
  host.addEventListener('webglcontextlost', dispose, true)
  return dispose
}

type MagneticLetter = {
  element: HTMLElement
  x: number
  y: number
  vx: number
  vy: number
  cx: number
  cy: number
  radius: number
  max: number
  visible: boolean
}

function strength(element: HTMLElement) {
  if (element.closest('.pill')) return [80, 3]
  if (element.closest('.work h4, .project-index__title')) return [150, 15]
  if (element.closest('.display, [data-wave="title"]')) return [200, 25]
  if (element.closest('.hero__header, .hero__footer, .page-nav, button, a')) return [80, 5]
  return [100, 5]
}

export function mountPointerText(root: HTMLElement) {
  const media = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
  const letters = new Map<HTMLElement, MagneticLetter>()
  let point: { x: number; y: number } | null = null
  let frame = 0
  let last = 0
  let measureFrame = 0

  function measure() {
    measureFrame = 0
    for (const item of letters.values()) {
      const rect = item.element.getBoundingClientRect()
      item.cx = rect.left + rect.width / 2
      item.cy = rect.top + rect.height / 2
      item.visible =
        rect.width > 0 &&
        rect.height > 0 &&
        rect.right > 0 &&
        rect.left < innerWidth &&
        rect.bottom > 0 &&
        rect.top < innerHeight
    }
  }

  function scheduleMeasure() {
    if (!measureFrame) measureFrame = requestAnimationFrame(measure)
  }

  function refresh() {
    for (const element of root.querySelectorAll<HTMLElement>('.pointer-text__letter')) {
      if (letters.has(element)) continue
      if (element.closest('.pill')) continue
      const [radius, max] = strength(element)
      letters.set(element, { element, x: 0, y: 0, vx: 0, vy: 0, cx: 0, cy: 0, radius, max, visible: false })
    }
    scheduleMeasure()
  }

  function tick(time: number) {
    frame = 0
    const dt = Math.min((time - (last || time)) / 1000, 0.032)
    last = time
    let settling = false
    for (const item of letters.values()) {
      if (!item.visible) continue
      const dx = point ? point.x - item.cx : 0
      const dy = point ? point.y - item.cy : 0
      const distance = Math.hypot(dx, dy)
      const pull =
        point && distance < item.radius
          ? (Math.min(item.max, distance) * (1 - distance / item.radius) ** 2) / Math.max(distance, 1)
          : 0
      const tx = dx * pull,
        ty = dy * pull
      const steps = Math.max(1, Math.ceil(dt * 120))
      const step = dt / steps
      for (let i = 0; i < steps; i++) {
        item.vx += ((tx - item.x) * 230 - item.vx * 20) * step
        item.vy += ((ty - item.y) * 230 - item.vy * 20) * step
        item.x += item.vx * step
        item.y += item.vy * step
      }
      const length = Math.hypot(item.x, item.y)
      if (length > item.max) {
        item.x *= item.max / length
        item.y *= item.max / length
      }
      if (Math.hypot(item.x - tx, item.y - ty) + Math.hypot(item.vx, item.vy) < 0.035) {
        item.x = tx
        item.y = ty
        item.vx = item.vy = 0
      } else settling = true
      item.element.style.translate = item.x || item.y ? `${item.x.toFixed(2)}px ${item.y.toFixed(2)}px` : ''
    }
    root.dispatchEvent(new Event('pointer-text-motion'))
    if (settling) frame = requestAnimationFrame(tick)
    else last = 0
  }

  function schedule() {
    if (!frame && media.matches) frame = requestAnimationFrame(tick)
  }
  function move(event: PointerEvent) {
    if (!media.matches || event.pointerType === 'touch') return
    point = { x: event.clientX, y: event.clientY }
    schedule()
  }
  function leave() {
    point = null
    schedule()
  }
  const sizeObserver = new ResizeObserver(scheduleMeasure)
  sizeObserver.observe(root)
  const mutations = new MutationObserver(() => {
    refresh()
    schedule()
  })
  mutations.observe(root, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['data-revealed'],
  })
  refresh()
  window.addEventListener('pointermove', move, { passive: true })
  window.addEventListener('pointerdown', leave, { passive: true })
  window.addEventListener('pointerup', leave, { passive: true })
  window.addEventListener('scroll', scheduleMeasure, { passive: true })
  window.addEventListener('resize', scheduleMeasure)
  document.fonts.addEventListener('loadingdone', scheduleMeasure)
  window.addEventListener('blur', leave)
  document.documentElement.addEventListener('pointerleave', leave)
  document.addEventListener('visibilitychange', leave)
  media.addEventListener('change', leave)
  return () => {
    cancelAnimationFrame(frame)
    cancelAnimationFrame(measureFrame)
    sizeObserver.disconnect()
    mutations.disconnect()
    for (const item of letters.values()) item.element.style.removeProperty('translate')
    letters.clear()
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerdown', leave)
    window.removeEventListener('pointerup', leave)
    window.removeEventListener('scroll', scheduleMeasure)
    window.removeEventListener('resize', scheduleMeasure)
    document.fonts.removeEventListener('loadingdone', scheduleMeasure)
    window.removeEventListener('blur', leave)
    document.documentElement.removeEventListener('pointerleave', leave)
    document.removeEventListener('visibilitychange', leave)
    media.removeEventListener('change', leave)
  }
}

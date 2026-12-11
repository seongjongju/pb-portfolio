export function mountPointerText(root: HTMLElement) {
  const media = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
  let active = new Set<HTMLElement>()
  let frame = 0
  let release = 0
  let point: PointerEvent | undefined

  function reset() {
    cancelAnimationFrame(frame)
    clearTimeout(release)
    frame = 0
    point = undefined
    for (const text of active) text.style.removeProperty('--pointer-lift')
    active.clear()
  }

  function update() {
    frame = 0
    if (!point || window.getSelection()?.type === 'Range') {
      reset()
      return
    }
    const next = new Map<HTMLElement, number>()
    const { clientX: x, clientY: y } = point
    for (const text of root.querySelectorAll<HTMLElement>('.pointer-text')) {
      const letter = text.classList.contains('pointer-text--letter')
      const radius = letter ? 110 : 28
      let distance = radius
      for (const rect of text.getClientRects()) {
        const dx = letter ? Math.abs(x - (rect.left + rect.right) / 2)
          : Math.max(rect.left - x, x - rect.right, 0)
        const dy = Math.max(rect.top - y, y - rect.bottom, 0)
        distance = Math.min(distance, Math.hypot(dx, dy))
      }
      if (distance < radius) next.set(text, -(letter ? 12 : 3) * (1 - distance / radius) ** 2)
    }
    for (const text of active) if (!next.has(text)) text.style.removeProperty('--pointer-lift')
    for (const [text, lift] of next) text.style.setProperty('--pointer-lift', `${lift.toFixed(2)}px`)
    active = new Set(next.keys())
  }

  function move(event: PointerEvent) {
    if (!media.matches || event.pointerType !== 'mouse') return
    if (event.buttons) {
      reset()
      return
    }
    point = event
    if (!frame) frame = requestAnimationFrame(update)
    clearTimeout(release)
    release = window.setTimeout(reset, 170)
  }

  window.addEventListener('pointermove', move, { passive: true })
  document.documentElement.addEventListener('pointerleave', reset)
  window.addEventListener('pointerdown', reset)
  window.addEventListener('blur', reset)
  window.addEventListener('scroll', reset, { passive: true })
  document.addEventListener('visibilitychange', reset)
  media.addEventListener('change', reset)
  return () => {
    reset()
    window.removeEventListener('pointermove', move)
    document.documentElement.removeEventListener('pointerleave', reset)
    window.removeEventListener('pointerdown', reset)
    window.removeEventListener('blur', reset)
    window.removeEventListener('scroll', reset)
    document.removeEventListener('visibilitychange', reset)
    media.removeEventListener('change', reset)
  }
}

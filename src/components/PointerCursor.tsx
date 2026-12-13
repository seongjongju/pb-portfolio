import { useEffect, useRef } from 'react'

export default function PointerCursor() {
  const cursor = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const element = cursor.current
    const media = matchMedia('(hover: hover) and (pointer: fine)')
    if (!element) return
    let present = false

    function update() {
      const visible = media.matches && present
      element!.dataset.visible = String(visible)
      document.documentElement.toggleAttribute('data-custom-cursor', visible)
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return
      present = true
      element!.style.left = `${event.clientX}px`
      element!.style.top = `${event.clientY}px`
      update()
    }
    function hover(event: PointerEvent) {
      const target = event.type === 'pointerout' ? event.relatedTarget : event.target
      element!.dataset.hover = String(
        target instanceof Element && !!target.closest('a, button, [role="button"]'),
      )
    }
    function leave() {
      present = false
      update()
    }

    media.addEventListener('change', leave)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    document.addEventListener('pointerover', hover)
    document.addEventListener('pointerout', hover)
    document.documentElement.addEventListener('pointerleave', leave)
    update()
    return () => {
      media.removeEventListener('change', leave)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      document.removeEventListener('pointerover', hover)
      document.removeEventListener('pointerout', hover)
      document.documentElement.removeEventListener('pointerleave', leave)
      document.documentElement.removeAttribute('data-custom-cursor')
    }
  }, [])

  return <span ref={cursor} className="pointer-cursor" aria-hidden="true" />
}

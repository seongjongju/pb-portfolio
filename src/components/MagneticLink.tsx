import { useEffect, useRef } from 'react'
import { Link, type LinkProps } from 'react-router'
import gsap from 'gsap'

export default function MagneticLink({ className = '', ...props }: LinkProps) {
  const ref = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    const element = ref.current!
    const media = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
    const x = gsap.quickTo(element, 'x', { duration: 0.35, ease: 'power3.out' })
    const y = gsap.quickTo(element, 'y', { duration: 0.35, ease: 'power3.out' })
    let bounds: DOMRect | undefined
    function enter(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || !media.matches) return
      bounds = element.getBoundingClientRect()
    }
    function move(event: PointerEvent) {
      if (!bounds || event.pointerType !== 'mouse' || !media.matches) return
      const clamp = gsap.utils.clamp(-10, 10)
      x(clamp((event.clientX - bounds.left - bounds.width / 2) * 0.24))
      y(clamp((event.clientY - bounds.top - bounds.height / 2) * 0.24))
    }
    function reset() {
      if (!bounds) return
      bounds = undefined
      x(0)
      y(0)
    }
    element.addEventListener('pointerenter', enter)
    element.addEventListener('pointermove', move)
    element.addEventListener('pointerleave', reset)
    element.addEventListener('pointerdown', reset)
    element.addEventListener('blur', reset)
    window.addEventListener('scroll', reset, { passive: true })
    window.addEventListener('resize', reset)
    media.addEventListener('change', reset)
    return () => {
      element.removeEventListener('pointerenter', enter)
      element.removeEventListener('pointermove', move)
      element.removeEventListener('pointerleave', reset)
      element.removeEventListener('pointerdown', reset)
      element.removeEventListener('blur', reset)
      window.removeEventListener('scroll', reset)
      window.removeEventListener('resize', reset)
      media.removeEventListener('change', reset)
      x.tween.kill()
      y.tween.kill()
      element.style.removeProperty('transform')
    }
  }, [])
  return <Link ref={ref} className={`action-button ${className}`} {...props} />
}

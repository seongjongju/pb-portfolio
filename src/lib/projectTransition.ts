import gsap from 'gsap'
import { Flip } from 'gsap/Flip'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type Lenis from 'lenis'
import { projects } from '../data/portfolio'

gsap.registerPlugin(Flip, ScrollTrigger)

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function pieces(slug: string, detail: boolean, cover: boolean) {
  const root = detail ? document.querySelector('.detail__visual') : document.getElementById('card-' + slug)
  return Array.from(
    root?.querySelectorAll<HTMLElement>(
      cover ? '.cover' : detail ? 'h1 .pointer-text__word' : '.project-index__title .pointer-text__word',
    ) ?? [],
  )
}

function copyPiece(element: HTMLElement, layer: HTMLElement) {
  const copy = element.cloneNode(true) as HTMLElement
  const css = getComputedStyle(element)
  copy.removeAttribute('style')
  for (const letter of copy.querySelectorAll('[style]')) letter.removeAttribute('style')
  Object.assign(copy.style, {
    position: 'absolute',
    left: '0',
    top: '0',
    margin: '0',
    maxWidth: 'none',
    width: css.width,
    height: css.height,
    aspectRatio: 'auto',
    transformOrigin: '0 0',
    fontFamily: css.fontFamily,
    fontSize: css.fontSize,
    fontWeight: css.fontWeight,
    lineHeight: css.lineHeight,
    letterSpacing: css.letterSpacing,
    color: css.color,
    borderRadius: css.borderRadius,
    objectFit: css.objectFit,
    filter: css.filter,
  })
  layer.append(copy)
  Flip.fit(copy, element)
  return copy
}

// The outgoing route stays mounted until its field covers the viewport. The copies
// survive the router commit so both ends can be measured in their actual layouts.
export function startProjectTransition(
  slug: string,
  entering: boolean,
  scroll: Lenis | undefined,
  swap: () => void,
) {
  const cover = projects.find((project) => project.slug === slug)?.type === 'publishing'
  const layer = document.createElement('div')
  layer.className = 'project-transition'
  layer.setAttribute('aria-hidden', 'true')
  const field = layer.appendChild(document.createElement('div'))
  field.className = 'project-transition__field'
  field.style.background = entering ? getComputedStyle(document.body).backgroundColor : '#151515'
  document.body.append(layer)
  const root = document.documentElement
  root.dataset.projectTransition = slug
  scroll?.stop()
  const block = (event: Event) => event.preventDefault()
  const blockKeys = (event: KeyboardEvent) => {
    if (
      ['Tab', ' ', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', 'Enter'].includes(event.key)
    )
      block(event)
  }
  window.addEventListener('wheel', block, { passive: false })
  window.addEventListener('touchmove', block, { passive: false })
  window.addEventListener('keydown', blockKeys)

  const context = gsap.context(() => {})
  let timeline = gsap.timeline()
  let copies: HTMLElement[] = []
  let arrived = false
  let finished = false
  let resized = false
  const duration = innerWidth <= 968 ? 0.56 : 0.72
  function capture() {
    const source = pieces(slug, !entering, cover)
    if (
      !source.some((el) => {
        const r = el.getBoundingClientRect()
        return r.width && r.height && r.bottom > 0 && r.top < innerHeight
      })
    )
      return
    copies = source.map((el) => copyPiece(el, layer))
    if (cover && entering) {
      // Round the moving surface without changing the resting bento card.
      timeline.to(
        copies,
        {
          borderRadius: Math.max(8, parseFloat(getComputedStyle(source[0]).borderRadius) || 0),
          duration: 0.16,
        },
        0,
      )
    }
    if (cover && !entering) {
      gsap.set(copies, { filter: 'brightness(0.48)' })
      if (!deepReturn) timeline.from(copies, { opacity: 0, duration: 0.16 }, 0)
    } else gsap.set(source, { visibility: 'hidden' })
  }
  function finish() {
    if (finished) return
    finished = true
    timeline.kill()
    context.revert()
    copies = []
    timeline.clear()
    layer.replaceChildren()
    layer.remove()
    delete root.dataset.projectTransition
    window.removeEventListener('wheel', block)
    window.removeEventListener('touchmove', block)
    window.removeEventListener('keydown', blockKeys)
    window.removeEventListener('resize', resize)
    scroll?.resize()
    scroll?.start()
    ScrollTrigger.refresh()
    if (arrived && document.activeElement === document.body) {
      const focusTarget = entering
        ? document.querySelector<HTMLElement>('.detail h1')
        : document.getElementById('card-' + slug)
      focusTarget?.focus({ preventScroll: true })
    }
  }
  function resize() {
    resized = true
    if (arrived) finish()
    else timeline.progress(1)
  }
  window.addEventListener('resize', resize)
  const deepReturn = !entering && window.scrollY > 1
  context.add(() => {
    if (!deepReturn && !reduced()) capture()
    if (entering && !cover && !reduced()) {
      const peers = Array.from(document.querySelectorAll('.project-index__row')).filter(
        (el) => el.id !== 'card-' + slug,
      )
      if (peers.length) timeline.to(peers, { opacity: 0, duration: 0.16, stagger: 0.035 }, 0)
    }
    timeline.fromTo(
      field,
      { opacity: 0 },
      { opacity: 1, duration: reduced() ? 0.09 : 0.22 },
      copies.length && !cover ? 0.06 : 0,
    )
    timeline.call(() => {
      if (deepReturn && !resized && !reduced()) {
        if (scroll) scroll.scrollTo(0, { immediate: true, force: true })
        else window.scrollTo(0, 0)
        ScrollTrigger.update()
        context.add(capture)
      }
      swap()
    })
  })
  return {
    finish,
    arrive() {
      if (arrived || finished) return
      arrived = true
      // Restore the horizontal track before measuring the returning cover.
      ScrollTrigger.update()
      const target = pieces(slug, entering, cover)
      const shared = !resized && !reduced() && copies.length > 0 && target.length === copies.length
      timeline = gsap.timeline({ onComplete: finish })
      context.add(() => {
        if (shared) {
          target.forEach((el, i) => {
            const copy = copies[i]
            const fit = Flip.fit(copy, el, { getVars: true, scale: !cover })
            timeline.to(
              copy,
              {
                ...fit,
                borderRadius: getComputedStyle(el).borderRadius,
                color: getComputedStyle(el).color,
                filter: cover && entering ? 'brightness(0.48)' : getComputedStyle(el).filter,
                duration,
                ease: 'power3.inOut',
              },
              0,
            )
            // Both fonts and word wrapping can change between the list and H1.
            // Hand off one word at a time at its measured final position.
            timeline.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.14 }, duration - 0.06)
          })
          timeline.to(copies, { opacity: 0, duration: 0.14 }, duration - 0.06)
        } else if (copies.length) timeline.to(copies, { opacity: 0, duration: 0.15 }, 0)
        timeline.to(
          field,
          { opacity: 0, duration: shared ? 0.32 : 0.16 },
          shared && cover ? duration - 0.26 : 0,
        )
        if (entering && !reduced()) {
          const content = document.querySelectorAll(
            shared && !cover
              ? '.detail__category, .detail__summary, .detail__back--thumbnail'
              : '.detail__category, .detail__overlay h1, .detail__summary, .detail__back--thumbnail',
          )
          if (content.length)
            timeline.from(
              content,
              { opacity: 0, y: 12, duration: 0.32, stagger: 0.055 },
              shared ? duration - 0.02 : 0,
            )
        } else if (!entering && !cover && !reduced()) {
          const rows = document.querySelectorAll('.project-index__row')
          if (rows.length)
            timeline.from(rows, { opacity: 0, duration: 0.26, stagger: 0.045 }, shared ? duration - 0.18 : 0)
        }
      })
    },
  }
}

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect } from 'react'

gsap.registerPlugin(ScrollTrigger)

function horizontalCard(target: HTMLElement) {
  return (
    target.closest<HTMLElement>('.work[data-reveal-start]') ??
    target.querySelector<HTMLElement>(':scope > .work[data-reveal-start]')
  )
}

// Sticky content moves in document coordinates. Measure from its scroll anchor.
function revealTop(target: HTMLElement) {
  const section = target.closest<HTMLElement>('#works, #cases')
  const top = target.getBoundingClientRect().top
  if (!section?.dataset.scroll) return top + window.scrollY
  const offset = top - section.getBoundingClientRect().top
  const anchor = Number(section.dataset.scroll)
  if (section.id === 'works' && offset < innerHeight * 0.88)
    return section.parentElement!.getBoundingClientRect().top + window.scrollY + offset
  return anchor + offset
}

export function useSectionMotion(routeKey: string) {
  useLayoutEffect(() => {
    const root = document.querySelector<HTMLElement>('#main, .detail')
    if (!root) return
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    const desktop = matchMedia('(min-width:64rem) and (hover:hover) and (pointer:fine)')
    let context: gsap.Context | undefined
    let entering = true
    let frame = 0
    let width = innerWidth

    function build() {
      context?.revert()
      if (!motion.matches) return
      context = gsap.context(() => {
        for (const target of root!.querySelectorAll<HTMLElement>('[data-wave]')) {
          const body = target.dataset.wave === 'lines'
          const letters = body ? [] : [...target.querySelectorAll<HTMLElement>('.pointer-text__reveal')]
          if (!body && !letters.length) continue
          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: target,
              start: () => {
                const card = horizontalCard(target)
                return card ? Number(card.dataset.revealStart) : revealTop(target) - innerHeight * 0.88
              },
              end: () => {
                const card = horizontalCard(target)
                if (card) return Number(card.dataset.revealEnd)
                const top = revealTop(target)
                const maxScroll = Math.max(
                  0,
                  document.documentElement.scrollHeight - document.documentElement.clientHeight,
                )
                const start = top - window.innerHeight * 0.88
                const end = Math.min(top - window.innerHeight * 0.46, maxScroll)
                return `+=${Math.max(1, end - start)}`
              },
              scrub: 0.35,
              invalidateOnRefresh: true,
              onRefresh(trigger) {
                // A new route can open partway through a scrubbed reveal.
                if (!entering || !trigger.progress) return
                trigger.animation!.totalProgress(0)
                trigger.getTween().resetTo('totalProgress', trigger.progress, 0)
              },
            },
          })
          if (body) {
            timeline.fromTo(
              target,
              { autoAlpha: 0, y: 18 },
              { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power3.out' },
            )
          } else {
            timeline.to(letters, {
              '--reveal-y': '0%',
              duration: 0.55,
              stagger: 0.014,
              ease: 'power3.out',
            })
            timeline.set(target, { '--wave-overflow': 'visible' })
          }
        }
        for (const card of root!.querySelectorAll<HTMLElement>('[data-card-reveal]')) {
          const reveal = gsap.fromTo(
            card,
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: card,
                start: () => {
                  const link = horizontalCard(card)
                  return link ? Number(link.dataset.revealStart) : revealTop(card) - innerHeight * 0.88
                },
                toggleActions: 'play none none reverse',
              },
            },
          )
          // Flip measures the returning card in its final layout before the next paint.
          const selected = document.documentElement.dataset.projectTransition
          if (entering && selected && card.firstElementChild?.id === 'card-' + selected) reveal.progress(1)
        }
        const backdrop = root!.querySelector<HTMLElement>('.works__backdrop')
        if (backdrop && !backdrop.closest('.publishing-stage[data-horizontal]'))
          gsap
            .timeline({
              scrollTrigger: {
                trigger: '#works',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.35,
                invalidateOnRefresh: true,
              },
            })
            .fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.1, ease: 'none' })
            .to(backdrop, { opacity: 1, duration: 0.8, ease: 'none' })
            .to(backdrop, { opacity: 0, duration: 0.1, ease: 'none' })
      }, root!)
      ScrollTrigger.refresh()
    }
    function resized() {
      if (width === innerWidth || frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        width = innerWidth
        build()
      })
    }
    function fontsChanged() {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        build()
      })
    }
    build()
    const entryFrame = requestAnimationFrame(() => {
      entering = false
    })
    motion.addEventListener('change', build)
    desktop.addEventListener('change', fontsChanged)
    const observer = new ResizeObserver(resized)
    observer.observe(root)
    document.fonts.addEventListener('loadingdone', fontsChanged)
    window.addEventListener('resize', resized)
    return () => {
      cancelAnimationFrame(entryFrame)
      cancelAnimationFrame(frame)
      observer.disconnect()
      motion.removeEventListener('change', build)
      desktop.removeEventListener('change', fontsChanged)
      document.fonts.removeEventListener('loadingdone', fontsChanged)
      window.removeEventListener('resize', resized)
      context?.revert()
    }
  }, [routeKey])
}

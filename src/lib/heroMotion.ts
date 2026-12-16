import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const clamp = gsap.utils.clamp(0, 1)

// Scan the transparent counter at the actual font baseline, independent of tracking.
function counter(title: HTMLElement) {
  const ctx = document.createElement('canvas').getContext('2d')!
  const size = 256
  ctx.canvas.width = ctx.canvas.height = size
  ctx.font = `${size}px ${getComputedStyle(title).fontFamily}`
  const metrics = ctx.measureText('O')
  const x = Math.round(metrics.width / 2)
  const y = Math.round(size - (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2)
  ctx.fillText('O', 0, size)
  const pixels = ctx.getImageData(0, 0, size, size).data
  function edge(dx: number, dy: number) {
    for (let r = 1; r < size / 2; r++) {
      if (pixels[((y + r * dy) * size + x + r * dx) * 4 + 3] > 128) return r
    }
    return size * 0.14
  }
  const factor = parseFloat(getComputedStyle(title).fontSize) / size
  const mark = title.querySelector<HTMLElement>('i')!
  const rx = (edge(-1, 0) + edge(1, 0)) * 0.5 * factor
  const ry = (edge(0, -1) + edge(0, 1)) * 0.5 * factor
  let left = 0,
    top = 0
  for (
    let node: HTMLElement | null = mark;
    node && node !== title;
    node = node.offsetParent as HTMLElement | null
  ) {
    left += node.offsetLeft
    top += node.offsetTop
  }
  return { x: left + x * factor, y: top + (y - size) * factor, rx, ry }
}

export function mountCinema() {
  const opening = document.querySelector<HTMLElement>('.opening')!
  const frame = opening.querySelector<HTMLElement>('.scene')!
  const hero = document.getElementById('hero')!
  const title = hero.querySelector('h1')!
  const about = document.getElementById('about')!
  const works = document.getElementById('works')!
  const worksStage = works.parentElement!
  const worksGrid = works.querySelector<HTMLElement>('.works__grid')!
  const worksBackdrop = works.querySelector<HTMLElement>('.works__backdrop')!
  const workLinks = [...works.querySelectorAll<HTMLAnchorElement>('.work')]
  const cases = document.getElementById('cases')!
  const contact = document.getElementById('contact')!
  const closing = document.querySelector<HTMLElement>('.closing')!
  const canvas = document.querySelector<HTMLCanvasElement>('.wind')!
  const viewport = window.visualViewport ?? window
  const media = gsap.matchMedia()
  media.add(
    { motion: '(prefers-reduced-motion: no-preference)', reduced: '(prefers-reduced-motion: reduce)' },
    (ctx) => {
      const motion = ctx.conditions!.motion
      let disposed = false
      let read = 0,
        view = 0,
        zoom = 0,
        wind = 0,
        aboutFadeLength = 0,
        end = 0,
        scale = 1,
        closingStart = 0,
        contactRead = 0,
        contactRevealDistance = 0,
        worksDistance = 0,
        backdropDistance = 0
      const mobile = matchMedia('(max-width:60.5rem),(hover:none),(pointer:coarse)')
      const desktop = matchMedia('(min-width:64rem) and (hover:hover) and (pointer:fine)')
      const fadeEase = gsap.parseEase('power2.inOut')
      let lastLimit = 0,
        restoreFrame = 0
      let prepare: typeof import('./wind').createWind | undefined
      let engine: ReturnType<typeof import('./wind').createWind>
      let requested = false
      let previous: HTMLElement | undefined
      let hole: ReturnType<typeof counter>
      let contactReveal: gsap.core.Timeline | undefined
      const contactTitleMask = contact.querySelector<HTMLElement>('.contact__title-mask')!
      const contactFooter = contact.querySelector<HTMLElement>('.contact__footer')!
      const aboutContent = [
        about.querySelector<HTMLElement>(':scope > .display')!,
        about.querySelector<HTMLElement>(':scope > .about__body')!,
      ]
      if (motion) {
        gsap.set(contactTitleMask, { yPercent: -110 })
        gsap.set(contactFooter, { autoAlpha: 0 })
        contactReveal = gsap
          .timeline({ paused: true })
          .to(contactTitleMask, { yPercent: 0, duration: 1.2, ease: 'power3.out' })
          .to(contactFooter, { autoAlpha: 1, duration: 0.45, ease: 'power3.out' }, 1.2)
      }
      function measure() {
        title.style.fontSize = '100px'
        const width = frame.clientWidth
        const height = hero.clientHeight
        const header = hero.querySelector<HTMLElement>('.hero__header')!
        const footer = hero.querySelector<HTMLElement>('.hero__footer')!
        const top = header.offsetTop + header.offsetHeight + 20
        const bottom = footer.offsetTop - 24
        const wordWidth = Math.max(
          ...Array.from(title.querySelectorAll<HTMLElement>('.hero__word'), (word) => word.offsetWidth),
        )
        const fit = Math.min(
          (title.clientWidth - 6) / (wordWidth + 6),
          Math.max(80, bottom - top) / (title.offsetHeight + 10),
          width > 968 ? width * 0.0018 : Infinity,
        )
        title.style.fontSize = 100 * fit + 'px'
        title.style.top = (top + bottom) / 2 - height / 2 + 1 + 'px'
        if (!motion) return
        hole = counter(title)
        scale = 1.08 * Math.hypot(width / (2 * hole.rx), height / (2 * hole.ry))
        read = Math.max(0, about.offsetHeight - height)
        opening.style.setProperty('--read', read + 'px')
        end = opening.offsetHeight - height
        const small = mobile.matches
        const unit = (end - read) / (small ? 4.5 : 6.5)
        view = unit * (small ? 0.5 : 1)
        zoom = unit * (small ? 1.5 : 2)
        wind = unit * (small ? 1 : 1.5)
        opening.dataset.wind = String(wind)
        aboutFadeLength = height * 0.75
        about.dataset.scroll = String(Math.ceil(view + zoom))
        works.dataset.scroll = String(end)
        const horizontal = desktop.matches
        const wasHorizontal = worksStage.hasAttribute('data-horizontal')
        worksStage.toggleAttribute('data-horizontal', horizontal)
        if (horizontal) {
          const style = getComputedStyle(works)
          const viewport = works.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
          worksDistance = Math.max(0, worksGrid.offsetWidth - viewport)
          backdropDistance = Math.min(worksDistance, width * 0.22)
          worksStage.style.setProperty('--works-distance', `${worksDistance}px`)
          for (const link of workLinks) {
            const card = link.parentElement!
            const start = end + Math.max(-height * 0.65, card.offsetLeft - viewport * 0.92)
            link.dataset.scroll = String(
              end + Math.min(worksDistance, Math.max(0, card.offsetLeft + (card.offsetWidth - viewport) / 2)),
            )
            link.dataset.revealStart = String(start)
            link.dataset.revealEnd = String(
              Math.max(start + 1, Math.min(end + worksDistance, start + height * 0.4)),
            )
          }
        } else {
          worksDistance = 0
          worksStage.style.removeProperty('--works-distance')
          if (wasHorizontal) {
            worksGrid.style.removeProperty('translate')
            worksBackdrop.style.removeProperty('translate')
            worksBackdrop.style.removeProperty('opacity')
          }
          for (const link of workLinks) {
            delete link.dataset.scroll
            delete link.dataset.revealStart
            delete link.dataset.revealEnd
          }
        }
        cases.parentElement!.style.setProperty('--cases-height', cases.offsetHeight + 'px')
        cases.dataset.scroll = String(
          Math.round(cases.parentElement!.getBoundingClientRect().top + window.scrollY),
        )
        closingStart = Math.round(closing.getBoundingClientRect().top + window.scrollY)
        closing.dataset.scroll = String(closingStart)
        contactRead = Math.max(0, contact.offsetHeight - height)
        contactRevealDistance = innerHeight * 0.6
        closing.style.setProperty('--read', contactRead + 'px')
        contact.dataset.scroll = String(Math.ceil(closingStart + wind + contactRevealDistance))
        engine?.invalidate()
      }
      function renderOpening(y: number) {
        const p = clamp((y - view) / zoom)
        const stage = y >= end ? 'done' : p === 1 ? 'about' : p > 0.2 ? 'zoom' : 'hero'
        if (opening.dataset.stage !== stage) opening.dataset.stage = stage
        const z = Math.pow(scale, p * p * (3 - 2 * p))
        const cx = frame.clientWidth / 2,
          cy = frame.clientHeight / 2
        const x = cx + (title.offsetLeft + hole.x - cx) * (1 - p) ** 3
        const vertical = cy + (title.offsetTop + hole.y - cy) * (1 - p) ** 3
        title.style.transform = `translate(${x - hole.x * z - title.offsetLeft}px,${vertical - hole.y * z - title.offsetTop}px) scale(${z})`
        hero.style.setProperty('--caption', String(clamp(1 - 5 * p)))
        const offset = Math.min(read, Math.max(0, y - view - zoom))
        about.style.transform = `translateY(${-offset}px)`
        about.style.clipPath =
          p === 1 ? 'none' : `ellipse(${hole.rx * z}px ${hole.ry * z}px at ${x}px ${vertical}px)`
        about.style.opacity = String(clamp((p - 0.24) / 0.3))
      }
      function render() {
        if (!motion || disposed || document.documentElement.hasAttribute('data-intro')) return
        const y = window.scrollY
        // Fetch Three during the zoom. Create the WebGL context only on the first wind frame.
        if (!requested && y > view && navigator.hardwareConcurrency > 2) {
          requested = true
          void import('./wind')
            .then(({ createWind }) => {
              if (disposed) return
              prepare = createWind
              render()
            })
            .catch(() => {
              canvas.hidden = true
            })
        }
        if (y <= end || opening.dataset.stage !== 'done') renderOpening(y)
        if (worksStage.hasAttribute('data-horizontal')) {
          const progress = clamp((y - end) / Math.max(1, worksDistance))
          worksGrid.style.translate = `${-progress * worksDistance}px 0`
          worksBackdrop.style.translate = `${-progress * backdropDistance}px 0`
          const appear = clamp((y - end + wind) / Math.min(wind, innerHeight * 0.5))
          worksBackdrop.style.opacity = String(appear * (1 - fadeEase(clamp((progress - 0.78) / 0.22))))
        }
        const aboutFade = clamp((y - (end - wind - aboutFadeLength)) / aboutFadeLength)
        for (const element of aboutContent) element.style.opacity = String(1 - aboutFade)
        const dissolve = clamp((y - end + wind) / wind)
        opening.toggleAttribute('data-dissolving', dissolve > 0)
        const assembly = clamp((y - closingStart) / wind)
        const reveal = clamp((y - closingStart - wind) / contactRevealDistance)
        closing.toggleAttribute('data-ready', assembly === 1)
        contactReveal?.progress(reveal, true)
        contact.style.transform = `translateY(${-Math.min(contactRead, Math.max(0, y - closingStart - wind - contactRevealDistance))}px)`
        const target =
          dissolve > 0 && dissolve < 1 ? about : assembly > 0 && assembly < 1 ? contact : undefined
        if (previous && previous !== target) {
          previous.parentElement!.removeAttribute('data-mask')
          previous.parentElement!.style.removeProperty('--edge')
          previous.style.removeProperty('opacity')
        }
        previous = target
        if (!target) {
          if (!canvas.hidden) canvas.hidden = true
          return
        }
        const progress = target === about ? dissolve : 1 - assembly
        const scene = target.parentElement!
        if ((prepare || engine) && !document.hidden) {
          if (canvas.hidden) canvas.hidden = false
          try {
            if (prepare) {
              const create = prepare
              prepare = undefined
              engine = create(canvas)
            }
            if (engine?.draw(target, progress, mobile.matches)) {
              target.style.opacity = '0'
              scene.removeAttribute('data-mask')
              return
            }
          } catch {
            engine?.dispose()
            engine = undefined
          }
        }
        canvas.hidden = true
        target.style.opacity = '1'
        scene.dataset.mask = ''
        scene.style.setProperty('--edge', 100 - progress * 109 + '%')
      }
      function refreshed() {
        const limit = ScrollTrigger.maxScroll(window)
        if (lastLimit > 0 && Math.abs(window.scrollY - lastLimit) < 2 && limit > lastLimit + 1) {
          window.scrollTo(0, limit)
        }
        lastLimit = limit
        render()
      }
      function scheduleRender() {
        cancelAnimationFrame(restoreFrame)
        restoreFrame = requestAnimationFrame(render)
      }
      function focusLink(event: FocusEvent) {
        const link = event.target
        if (!(link instanceof HTMLAnchorElement) || !link.matches(':focus-visible')) return
        if (contact.contains(link) && window.scrollY < Number(contact.dataset.scroll))
          window.scrollTo(0, Number(contact.dataset.scroll) + contactRead)
        if (works.contains(link)) {
          const box = link.getBoundingClientRect()
          if (link.dataset.scroll && (window.scrollY < end || box.left < 0 || box.right > innerWidth)) {
            window.scrollTo(0, Number(link.dataset.scroll))
            ScrollTrigger.update()
            render()
          } else if (window.scrollY < end) window.scrollTo(0, end)
        }
        if (hero.contains(link) && window.scrollY > view) window.scrollTo(0, 0)
      }
      measure()
      if (motion) {
        ScrollTrigger.create({
          trigger: opening,
          start: 0,
          end: 'max',
          onUpdate: render,
          onRefresh: refreshed,
          onRefreshInit: measure,
        })
        canvas.addEventListener('webglcontextlost', render)
        canvas.addEventListener('webglcontextrestored', scheduleRender)
        viewport.addEventListener('resize', scheduleRender)
        document.addEventListener('visibilitychange', render)
        window.addEventListener('portfolio:intro-complete', render)
        document.addEventListener('focusin', focusLink)
      }
      render()
      const loaded = () => {
        if (!disposed) {
          if (motion) ScrollTrigger.refresh()
          else measure()
        }
      }
      document.fonts.load('100px "Archivo Black"', 'MAKE THE WEB MOVE').then(loaded, loaded)
      document.fonts.addEventListener('loadingdone', loaded)
      mobile.addEventListener('change', loaded)
      desktop.addEventListener('change', loaded)
      if (!motion) window.addEventListener('resize', measure)
      return () => {
        disposed = true
        document.fonts.removeEventListener('loadingdone', loaded)
        mobile.removeEventListener('change', loaded)
        desktop.removeEventListener('change', loaded)
        window.removeEventListener('resize', measure)
        canvas.removeEventListener('webglcontextlost', render)
        canvas.removeEventListener('webglcontextrestored', scheduleRender)
        viewport.removeEventListener('resize', scheduleRender)
        cancelAnimationFrame(restoreFrame)
        document.removeEventListener('visibilitychange', render)
        window.removeEventListener('portfolio:intro-complete', render)
        document.removeEventListener('focusin', focusLink)
        contactReveal?.kill()
        canvas.hidden = true
        engine?.dispose()
        for (const element of [title, hero, opening, about, closing, contact])
          element.removeAttribute('style')
        for (const element of aboutContent) element.style.removeProperty('opacity')
        previous?.parentElement!.removeAttribute('data-mask')
        cases.parentElement!.style.removeProperty('--cases-height')
        delete closing.dataset.ready
        delete opening.dataset.stage
        delete opening.dataset.wind
        opening.removeAttribute('data-dissolving')
        delete closing.dataset.scroll
        worksStage.removeAttribute('data-horizontal')
        worksStage.style.removeProperty('--works-distance')
        worksGrid.style.removeProperty('translate')
        worksBackdrop.style.removeProperty('translate')
        worksBackdrop.style.removeProperty('opacity')
        for (const link of workLinks) {
          delete link.dataset.scroll
          delete link.dataset.revealStart
          delete link.dataset.revealEnd
        }
        for (const element of [about, works, cases, contact]) delete element.dataset.scroll
      }
    },
  )
  return () => media.revert()
}

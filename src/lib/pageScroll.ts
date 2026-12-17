import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

function foregroundFor(background: string) {
  let channels: number[] | undefined
  if (background.startsWith('#')) {
    const hex = background.slice(1)
    if (hex.length === 3 || hex.length === 4) {
      channels = [0, 2, 4].map((index) => parseInt(hex[index] + hex[index], 16))
    } else if (hex.length === 6 || hex.length === 8) {
      channels = [0, 2, 4].map((index) => parseInt(hex.slice(index, index + 2), 16))
    }
  } else {
    const rgb = background.match(/rgba?\(([^)]+)\)/i)?.[1]
    if (rgb)
      channels = rgb
        .split(/[\s,/]+/)
        .filter(Boolean)
        .slice(0, 3)
        .map(Number)
  }
  if (!channels || channels.length < 3) return '#000000'
  const luminance = channels.map((value) => {
    const channel = value / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  const lightness = luminance[0] * 0.2126 + luminance[1] * 0.7152 + luminance[2] * 0.0722
  return (lightness + 0.05) / 0.05 > 1.05 / (lightness + 0.05) ? '#000000' : '#ffffff'
}

export function mountPageScroll() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null
  const lenis = new Lenis({ autoRaf: false, smoothWheel: true, lerp: 0.05, syncTouch: false })
  const unlock = () => lenis.start()
  if (document.documentElement.hasAttribute('data-intro')) lenis.stop()
  window.addEventListener('portfolio:intro-complete', unlock)
  let viewportTimer = 0
  let viewportHeight = window.visualViewport?.height ?? innerHeight
  function viewportResized() {
    if (!matchMedia('(max-width: 60.5rem), (hover: none), (pointer: coarse)').matches) return
    clearTimeout(viewportTimer)
    viewportTimer = window.setTimeout(() => {
      if (ScrollTrigger.isScrolling()) {
        viewportResized()
        return
      }
      const height = window.visualViewport?.height ?? innerHeight
      if (Math.abs(height - viewportHeight) < 2) return
      viewportHeight = height
      lenis.resize()
      ScrollTrigger.refresh()
      ScrollTrigger.update()
    }, 200)
  }
  window.visualViewport?.addEventListener('resize', viewportResized)
  const tick = (time: number) => {
    if (!document.hidden) lenis.raf(time * 1000)
  }
  const cancelGlide = () => lenis.scrollTo(window.scrollY, { immediate: true, force: true })
  const onKey = (event: KeyboardEvent) => {
    if (['Tab', 'Home', 'End', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', ' '].includes(event.key))
      cancelGlide()
  }
  lenis.on('scroll', ScrollTrigger.update)
  window.addEventListener('portfolio:comparison-grab', cancelGlide)
  gsap.ticker.add(tick)
  document.addEventListener('click', cancelGlide, true)
  window.addEventListener('popstate', cancelGlide)
  window.addEventListener('keydown', onKey)
  ScrollTrigger.refresh()
  return {
    lenis,
    dispose() {
      window.removeEventListener('portfolio:intro-complete', unlock)
      window.removeEventListener('portfolio:comparison-grab', cancelGlide)
      clearTimeout(viewportTimer)
      window.visualViewport?.removeEventListener('resize', viewportResized)
      gsap.ticker.remove(tick)
      document.removeEventListener('click', cancelGlide, true)
      window.removeEventListener('popstate', cancelGlide)
      window.removeEventListener('keydown', onKey)
      lenis.destroy()
    },
  }
}

export function mountPageBackground(main: HTMLElement) {
  const root = document.documentElement
  const opening = main.querySelector<HTMLElement>('.opening')
  const closing = main.querySelector<HTMLElement>('.closing')
  const works = main.querySelector<HTMLElement>('#works')
  const theme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  const previousTheme = theme?.content
  const previousBackground = root.style.getPropertyValue('background-color')
  const previousBackgroundPriority = root.style.getPropertyPriority('background-color')
  const targets = [
    { id: 'projects', background: '#000' },
    { id: 'cases', background: '#e2e1d9' },
  ].flatMap((stage) => {
    const element = main.querySelector<HTMLElement>(`#${stage.id}`)
    return element ? [{ ...stage, element }] : []
  })
  const previousForeground = root.style.getPropertyValue('--page-foreground')
  const previousForegroundPriority = root.style.getPropertyPriority('--page-foreground')
  const surfaces = [
    document.body,
    ...targets.filter((stage) => stage.id === 'cases').map((stage) => stage.element),
  ].map((element) => ({
    style: element.style,
    background: element.style.getPropertyValue('background-color'),
    priority: element.style.getPropertyPriority('background-color'),
  }))
  let currentBackground = ''
  let currentViewportBackground = ''
  let currentForeground = previousForeground

  function applyBackground(background: string) {
    if (background !== currentBackground) {
      // Keep frame-by-frame color changes off inherited custom properties.
      for (const surface of surfaces) surface.style.backgroundColor = background
      currentBackground = background
    }
    // Keep the white reveal surface below the scene while browser chrome follows its color.
    let viewportBackground = background
    const wind = Number(opening?.dataset.wind)
    const end = Number(works?.dataset.scroll)
    const closingStart = Number(closing?.dataset.scroll)
    if (opening) {
      if (wind > 0 && window.scrollY < end) {
        const progress = gsap.utils.clamp(0, 1, (window.scrollY - end + wind) / wind)
        viewportBackground = gsap.utils.interpolate('#000', background, progress)
      } else if (!wind && opening.getBoundingClientRect().bottom > 0) viewportBackground = '#000'
      if (wind > 0 && window.scrollY >= closingStart) {
        const progress = gsap.utils.clamp(0, 1, (window.scrollY - closingStart) / wind)
        viewportBackground = gsap.utils.interpolate(background, '#000', progress)
      } else if (!wind && closing && closing.getBoundingClientRect().top <= 0) viewportBackground = '#000'
    }
    if (root.hasAttribute('data-intro')) viewportBackground = '#0a0a0a'
    if (viewportBackground !== currentViewportBackground) {
      root.style.backgroundColor = viewportBackground
      if (theme) theme.content = viewportBackground
      currentViewportBackground = viewportBackground
    }
    const foreground = foregroundFor(background)
    if (foreground !== currentForeground) {
      root.style.setProperty('--page-foreground', foreground)
      currentForeground = foreground
    }
  }

  function update() {
    const y = window.scrollY
    const maxScroll = Math.max(0, root.scrollHeight - root.clientHeight)
    const ranges = targets.map((stage) => {
      const top =
        stage.id === 'cases'
          ? stage.element.parentElement!.getBoundingClientRect().top + y
          : stage.element.getBoundingClientRect().top + y
      const height = stage.element.offsetHeight
      const duration = Math.min(innerHeight * 0.52, Math.max(1, height * 0.55))
      const lead = innerHeight * 0.78
      const start = top - lead
      return { ...stage, top, start, duration, endLimit: top }
    })

    let previous = { background: '#fff' }
    let previousEnd = 0
    for (const [index, stage] of ranges.entries()) {
      const start = Math.max(stage.start, previousEnd)
      const nextStart = ranges[index + 1]?.start ?? maxScroll
      const duration = Math.max(
        1,
        Math.min(stage.duration, nextStart - start, maxScroll - start, stage.endLimit - start),
      )
      const end = start + duration
      if (y < start) break
      if (y < end) {
        const progress = gsap.utils.clamp(0, 1, (y - start) / Math.max(1, end - start))
        const background = gsap.utils.interpolate(previous.background, stage.background, progress)
        applyBackground(background)
        return
      }
      previous = stage
      previousEnd = end
    }
    applyBackground(previous.background)
  }

  const trigger = ScrollTrigger.create({
    trigger: main,
    start: 'top top',
    end: () => `+=${Math.max(root.scrollHeight, main.offsetTop + main.offsetHeight)}`,
    onUpdate: update,
    onRefresh: update,
  })
  update()
  return () => {
    trigger.kill()
    for (const surface of surfaces) {
      if (surface.background)
        surface.style.setProperty('background-color', surface.background, surface.priority)
      else surface.style.removeProperty('background-color')
    }
    if (previousForeground)
      root.style.setProperty('--page-foreground', previousForeground, previousForegroundPriority)
    else root.style.removeProperty('--page-foreground')
    if (previousBackground)
      root.style.setProperty('background-color', previousBackground, previousBackgroundPriority)
    else root.style.removeProperty('background-color')
    if (theme && previousTheme !== undefined) theme.content = previousTheme
  }
}

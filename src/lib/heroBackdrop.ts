import { CanvasTexture, LinearFilter } from 'three'
import { createPagePainter } from './pageBackdrop'

export function createHeroBackdrop(main: HTMLElement, frame: HTMLElement, invalidate: () => void) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D unavailable')
  const texture = new CanvasTexture(canvas)
  texture.generateMipmaps = false
  texture.minFilter = LinearFilter
  const page = createPagePainter(ctx, invalidate)
  const titles = [...frame.querySelectorAll<HTMLElement>('h1, .hero__next')]
  const rules = [...frame.querySelectorAll<HTMLElement>('.hero__header, .hero__footer')]
  main.addEventListener('load', invalidate, true)

  function paintHero() {
    if (!ctx) return
    const bounds = frame.getBoundingClientRect()
    ctx.save()
    ctx.beginPath()
    ctx.rect(bounds.left, bounds.top, bounds.width, bounds.height)
    ctx.clip()
    ctx.fillStyle = getComputedStyle(frame).backgroundColor
    ctx.fillRect(bounds.left, bounds.top, bounds.width, bounds.height)
    for (const rule of rules) {
      const rect = rule.getBoundingClientRect()
      const top = rule.classList.contains('hero__footer')
      ctx.fillStyle = top ? getComputedStyle(rule).borderTopColor : getComputedStyle(rule).borderBottomColor
      ctx.fillRect(rect.left, top ? rect.top : rect.bottom - 1, rect.width, 1)
    }
    const opacity = titles.map((title) => Number(getComputedStyle(title).opacity))
    const clips = new Map(
      [...frame.querySelectorAll<HTMLElement>('[data-revealing] .hero__line')].map(
        (line) => [line, line.getBoundingClientRect()] as const,
      ),
    )
    for (const element of frame.querySelectorAll<HTMLElement>('.pointer-text__letter, .hero__ink')) {
      const group = titles.findIndex((title) => title.contains(element))
      ctx.globalAlpha = group < 0 ? 1 : opacity[group]
      if (ctx.globalAlpha === 0) continue
      const style = getComputedStyle(element)
      const line = element.closest<HTMLElement>('.hero__line')
      const clip = line && clips.get(line)
      if (clip) {
        ctx.save()
        ctx.beginPath()
        ctx.rect(clip.left, clip.top, clip.width, clip.height)
        ctx.clip()
      }
      for (const node of element.childNodes) {
        if (node instanceof Text) page.drawText(node, style, !!element.closest('.hero__footer a'))
      }
      if (clip) ctx.restore()
    }
    ctx.restore()
  }
  return {
    texture,
    paint(tile: DOMRect, density: number) {
      const width = Math.max(1, Math.round(tile.width * density))
      const height = Math.max(1, Math.round(tile.height * density))
      if (canvas.width !== width || canvas.height !== height) {
        texture.dispose()
        canvas.width = width
        canvas.height = height
      }
      ctx.setTransform(density, 0, 0, density, -tile.left * density, -tile.top * density)
      ctx.fillStyle = getComputedStyle(document.body).backgroundColor
      ctx.fillRect(tile.left, tile.top, tile.width, tile.height)
      for (const section of main.children) {
        if (!(section instanceof HTMLElement) || section.tagName !== 'SECTION') continue
        if (section.contains(frame)) {
          const bounds = frame.getBoundingClientRect()
          if (bounds.bottom > tile.top && bounds.top < tile.bottom) paintHero()
        } else page.paint(section, tile)
      }
      texture.needsUpdate = true
    },
    dispose() {
      main.removeEventListener('load', invalidate, true)
      page.dispose()
      texture.dispose()
    },
  }
}

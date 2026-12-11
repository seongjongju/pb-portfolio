import { CanvasTexture, LinearFilter } from 'three'

// Only the sticky hero is painted into this texture. DOM ranges provide the
// browser's shaped text positions, including the current pointer/scroll offsets.
export function createHeroBackdrop(frame: HTMLElement) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D unavailable')
  const texture = new CanvasTexture(canvas)
  texture.generateMipmaps = false
  texture.minFilter = LinearFilter
  const range = document.createRange()
  const titles = [...frame.querySelectorAll<HTMLElement>('h1, .hero__next')]
  const rules = [...frame.querySelectorAll<HTMLElement>('.hero__header, .hero__footer')]
  let density = 1

  function paint() {
    if (!ctx) return
    const bounds = frame.getBoundingClientRect()
    ctx.setTransform(density, 0, 0, density, 0, 0)
    ctx.fillStyle = getComputedStyle(frame).backgroundColor
    ctx.fillRect(0, 0, bounds.width, bounds.height)
    for (const rule of rules) {
      const rect = rule.getBoundingClientRect()
      const top = rule.classList.contains('hero__footer')
      ctx.fillStyle = top ? getComputedStyle(rule).borderTopColor : getComputedStyle(rule).borderBottomColor
      ctx.fillRect(rect.left - bounds.left, (top ? rect.top : rect.bottom - 1) - bounds.top, rect.width, 1)
    }
    const opacity = titles.map(title => Number(getComputedStyle(title).opacity))
    const clips = new Map([...frame.querySelectorAll<HTMLElement>('[data-revealing] .hero__line')]
      .map(line => [line, line.getBoundingClientRect()] as const))
    for (const element of frame.querySelectorAll<HTMLElement>('.pointer-text, .hero__ink')) {
      const group = titles.findIndex(title => title.contains(element))
      ctx.globalAlpha = group < 0 ? 1 : opacity[group]
      if (ctx.globalAlpha === 0) continue
      const style = getComputedStyle(element)
      range.selectNodeContents(element)
      const rect = range.getBoundingClientRect()
      const text = element.textContent ?? ''
      const value = style.textTransform === 'uppercase' ? text.toUpperCase() : text
      ctx.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily
      ctx.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing
      ctx.fillStyle = style.color
      const metrics = ctx.measureText(value)
      const baseline = rect.top - bounds.top + (rect.height + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2
      const line = element.closest<HTMLElement>('.hero__line')
      const clip = line && clips.get(line)
      if (clip) {
        ctx.save()
        ctx.beginPath()
        ctx.rect(clip.left - bounds.left, clip.top - bounds.top, clip.width, clip.height)
        ctx.clip()
      }
      ctx.fillText(value, rect.left - bounds.left, baseline)
      if (clip) ctx.restore()
      if (element.closest('.hero__footer a')) {
        ctx.fillRect(rect.left - bounds.left, baseline + parseFloat(style.fontSize) * .24, rect.width, 1)
      }
    }
    ctx.globalAlpha = 1
    texture.needsUpdate = true
  }
  return {
    texture, paint,
    resize(width: number, height: number, ratio: number) {
      density = ratio
      canvas.width = Math.max(1, Math.round(width * ratio))
      canvas.height = Math.max(1, Math.round(height * ratio))
    },
  }
}

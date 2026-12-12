// Read the rendered page in viewport coordinates, including browser line
// breaks. The same coordinates are used for the sticky Hero and for the lens.
export function createPagePainter(ctx: CanvasRenderingContext2D, invalidate: () => void) {
  const range = document.createRange()
  const artwork = new Map<
    HTMLElement,
    { width: number; height: number; image: HTMLImageElement; readable: boolean }
  >()

  function drawText(node: Text, style: CSSStyleDeclaration, underline: boolean) {
    if (!node.data.trim()) return
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    ctx.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing
    ctx.fillStyle = style.color
    let start = 0
    while (start < node.length) {
      range.setStart(node, start)
      range.setEnd(node, node.length)
      let end = node.length
      if (range.getClientRects().length > 1) {
        let low = start + 1,
          high = end
        while (low < high) {
          const mid = Math.ceil((low + high) / 2)
          range.setEnd(node, mid)
          if (range.getClientRects().length > 1) high = mid - 1
          else low = mid
        }
        end = low
        range.setEnd(node, end)
      }
      const box = range.getBoundingClientRect()
      const raw = node.substringData(start, end - start)
      const value = style.textTransform === 'uppercase' ? raw.toUpperCase() : raw
      const metrics = ctx.measureText(value)
      const baseline =
        box.top + (box.height + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2
      ctx.fillText(value, box.left, baseline)
      if (underline) ctx.fillRect(box.left, baseline + parseFloat(style.fontSize) * 0.24, box.width, 1)
      start = end
    }
  }

  function drawArtwork(element: HTMLElement, box: DOMRect) {
    // Let the browser rasterize the actual gradients, rotations and shadows.
    // A cover needs a new bitmap only when its layout size changes.
    const width = Math.ceil(box.width),
      height = Math.ceil(box.height)
    let cached = artwork.get(element)
    if (!cached || cached.width !== width || cached.height !== height) {
      const copy = element.cloneNode(true) as HTMLElement
      const originals = [element, ...element.querySelectorAll('i')]
      const copies = [copy, ...copy.querySelectorAll('i')]
      originals.forEach((original, index) => {
        const style = getComputedStyle(original)
        for (const prop of [
          'display',
          'box-sizing',
          'position',
          'overflow',
          'width',
          'height',
          'top',
          'left',
          'background',
          'border-radius',
          'box-shadow',
          'translate',
          'transform',
          'transform-origin',
        ]) {
          copies[index].style.setProperty(prop, style.getPropertyValue(prop))
        }
      })
      const html = new XMLSerializer().serializeToString(copy)
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><foreignObject width="100%" height="100%">${html}</foreignObject></svg>`
      const image = new Image()
      const entry = { width, height, image, readable: false }
      image.onload = () => {
        // Some browsers restrict pixel access to SVG containing styled HTML.
        // Check once, away from the shared WebGL texture.
        const probe = document.createElement('canvas')
        probe.width = probe.height = 1
        const sample = probe.getContext('2d')
        if (!sample) return
        try {
          sample.drawImage(image, 0, 0, 1, 1)
          entry.readable = sample.getImageData(0, 0, 1, 1).data[3] > 0
        } catch {
          entry.readable = false
        }
        invalidate()
      }
      image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
      cached = entry
      artwork.set(element, cached)
    }
    if (cached.readable) ctx.drawImage(cached.image, box.left, box.top)
    else ctx.clearRect(box.left, box.top, box.width, box.height)
  }

  function paint(element: HTMLElement, tile: DOMRect, underlined = false) {
    const box = element.getBoundingClientRect()
    if (box.right <= tile.left || box.left >= tile.right || box.bottom <= tile.top || box.top >= tile.bottom)
      return
    const style = getComputedStyle(element)
    if (style.visibility === 'hidden' || Number(style.opacity) === 0) return
    const { left, top, width, height } = box
    if (style.backgroundColor !== 'rgba(0, 0, 0, 0)') {
      ctx.fillStyle = style.backgroundColor
      ctx.fillRect(left, top, width, height)
    }
    for (const side of ['top', 'right', 'bottom', 'left']) {
      const size = parseFloat(style.getPropertyValue(`border-${side}-width`))
      if (!size) continue
      ctx.fillStyle = style.getPropertyValue(`border-${side}-color`)
      if (side === 'top' || side === 'bottom')
        ctx.fillRect(left, side === 'top' ? top : box.bottom - size, width, size)
      else ctx.fillRect(side === 'left' ? left : box.right - size, top, size, height)
    }
    if (element.matches('.cover[data-art]')) {
      drawArtwork(element, box)
      return
    }
    if (element instanceof HTMLImageElement) {
      if (!element.naturalWidth || !element.complete) return
      const source = new URL(element.currentSrc, document.baseURI)
      if (source.protocol !== 'data:' && source.origin !== location.origin && !element.crossOrigin) {
        ctx.clearRect(left, top, width, height)
        return
      }
      const scale = Math.max(width / element.naturalWidth, height / element.naturalHeight)
      const sw = style.objectFit === 'cover' ? width / scale : element.naturalWidth
      const sh = style.objectFit === 'cover' ? height / scale : element.naturalHeight
      ctx.drawImage(
        element,
        (element.naturalWidth - sw) / 2,
        (element.naturalHeight - sh) / 2,
        sw,
        sh,
        left,
        top,
        width,
        height,
      )
      return
    }
    if (element.tagName === 'LI' && style.listStyleType === 'disc') {
      const em = parseFloat(style.fontSize)
      ctx.fillStyle = style.color
      ctx.beginPath()
      ctx.arc(left - em * 0.65, top + parseFloat(style.lineHeight) / 2, em * 0.14, 0, 2 * Math.PI)
      ctx.fill()
    }
    const underline = underlined || style.textDecorationLine.includes('underline')
    for (const child of element.childNodes) {
      if (child instanceof Text) drawText(child, style, underline)
      else if (child instanceof HTMLElement) paint(child, tile, underline)
    }
  }
  return {
    paint,
    drawText,
    dispose() {
      for (const { image } of artwork.values()) image.onload = null
      artwork.clear()
    },
  }
}

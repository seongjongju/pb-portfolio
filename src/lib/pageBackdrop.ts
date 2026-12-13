export function paintSurface(ctx: CanvasRenderingContext2D, element: HTMLElement, tile: DOMRect) {
  const range = document.createRange()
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

  function paint(element: HTMLElement, tile: DOMRect, underlined = false) {
    const box = element.getBoundingClientRect()
    if (box.right <= tile.left || box.left >= tile.right || box.bottom <= tile.top || box.top >= tile.bottom)
      return
    const style = getComputedStyle(element)
    if (style.visibility === 'hidden') return
    const { left, top, width, height } = box
    const radius = Math.min(parseFloat(style.borderTopLeftRadius) || 0, width / 2, height / 2)
    if (radius) {
      ctx.beginPath()
      ctx.roundRect(left, top, width, height, radius)
      ctx.fillStyle = style.backgroundColor
      ctx.fill()
      const border = parseFloat(style.borderTopWidth)
      if (border) {
        ctx.beginPath()
        ctx.roundRect(left + border / 2, top + border / 2, width - border, height - border, radius)
        ctx.strokeStyle = style.borderTopColor
        ctx.lineWidth = border
        ctx.stroke()
      }
    } else if (style.backgroundColor !== 'rgba(0, 0, 0, 0)') {
      ctx.fillStyle = style.backgroundColor
      ctx.fillRect(left, top, width, height)
    }
    for (const side of radius ? [] : ['top', 'right', 'bottom', 'left']) {
      const size = parseFloat(style.getPropertyValue(`border-${side}-width`))
      if (!size) continue
      ctx.fillStyle = style.getPropertyValue(`border-${side}-color`)
      if (side === 'top' || side === 'bottom')
        ctx.fillRect(left, side === 'top' ? top : box.bottom - size, width, size)
      else ctx.fillRect(side === 'left' ? left : box.right - size, top, size, height)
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
  paint(element, tile)
}

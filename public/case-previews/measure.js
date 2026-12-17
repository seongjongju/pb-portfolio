// #wrap follows the content even when the original body fills the iframe.
const content = document.getElementById('wrap')
if (window.parent !== window && content) {
  const measure = () => {
    const height = Math.ceil(Math.max(content.scrollHeight, content.getBoundingClientRect().height))
    window.parent.postMessage({ type: 'case-preview-height', height }, location.origin)
  }
  measure()
  const observer = new ResizeObserver(measure)
  observer.observe(content)
  window.addEventListener('pagehide', () => observer.disconnect(), { once: true })
}

import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { caseComparisons, noticeLayouts } from '../data/caseComparisons'

function ComparisonSlider({ before, after, label }: { before: string; after: string; label: string }) {
  const stage = useRef<HTMLDivElement>(null)
  const scrollport = useRef<HTMLDivElement>(null)
  const scrollbar = useRef<HTMLDivElement>(null)
  const handle = useRef<HTMLButtonElement>(null)
  const [position, setPosition] = useState(0)
  const [height, setHeight] = useState(0)
  const [scrollable, setScrollable] = useState(false)
  const [scrollValue, setScrollValue] = useState(0)
  const guide = useId()

  useLayoutEffect(() => {
    const frames = [...stage.current!.querySelectorAll('iframe')]
    const heights = [0, 0]
    const button = handle.current!
    const port = scrollport.current!
    const canvas = port.querySelector<HTMLElement>('.comparison__canvas')!
    const syncScrollbar = () => {
      const viewport = port.clientHeight
      const remaining = port.scrollHeight - viewport
      const canScroll = remaining > 1
      setScrollable(canScroll)
      setScrollValue(canScroll ? Math.round((port.scrollTop / remaining) * 100) : 0)
      if (!canScroll) return
      const thumb = scrollbar.current!
      const thumbHeight = Math.max(28, (viewport * viewport) / port.scrollHeight)
      thumb.style.height = `${thumbHeight}px`
      thumb.style.translate = `0 ${(port.scrollTop / remaining) * (viewport - thumbHeight)}px`
    }
    const sizes = new ResizeObserver(syncScrollbar)
    sizes.observe(port)
    sizes.observe(canvas)
    port.addEventListener('scroll', syncScrollbar, { passive: true })
    const scrollInside = (event: WheelEvent) => {
      if (event.ctrlKey || !event.deltaY) return
      const remaining = port.scrollHeight - port.clientHeight - port.scrollTop
      if (event.deltaY > 0 ? remaining < 1 : port.scrollTop <= 0) return
      event.stopPropagation()
      window.dispatchEvent(new Event('portfolio:comparison-grab'))
    }
    const measure = (event: MessageEvent) => {
      if (event.origin !== 'null' || event.data?.type !== 'case-preview-height') return
      const index = frames.findIndex((frame) => frame.contentWindow === event.source)
      const size = event.data.height
      if (index < 0 || !Number.isSafeInteger(size) || size <= 0) return
      heights[index] = size
      setHeight(Math.max(...heights))
    }
    const wheel = (event: WheelEvent) => {
      if (button.hasAttribute('data-lenis-prevent')) {
        event.preventDefault()
        event.stopImmediatePropagation()
      }
    }
    window.addEventListener('message', measure)
    port.addEventListener('wheel', scrollInside, { passive: true })
    window.addEventListener('wheel', wheel, { passive: false, capture: true })
    return () => {
      window.removeEventListener('message', measure)
      port.removeEventListener('wheel', scrollInside)
      port.removeEventListener('scroll', syncScrollbar)
      sizes.disconnect()
      window.removeEventListener('wheel', wheel, true)
    }
  }, [])

  function move(event: PointerEvent<HTMLButtonElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    const bounds = stage.current!.getBoundingClientRect()
    setPosition(Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100)))
  }
  function keyboard(event: KeyboardEvent<HTMLButtonElement>) {
    const step = event.shiftKey ? 10 : 1
    const next: Record<string, number> = {
      ArrowRight: position + step,
      ArrowUp: position + step,
      ArrowLeft: position - step,
      ArrowDown: position - step,
      Home: 0,
      End: 100,
    }
    if (!(event.key in next)) return
    event.preventDefault()
    setPosition(Math.max(0, Math.min(100, next[event.key])))
  }
  function moveScrollbar(event: PointerEvent<HTMLDivElement>) {
    const track = event.currentTarget
    if (!track.hasPointerCapture(event.pointerId)) return
    const port = scrollport.current!
    const bounds = track.getBoundingClientRect()
    const thumbHeight = scrollbar.current!.getBoundingClientRect().height
    const range = bounds.height - thumbHeight
    if (range <= 0) return
    const thumbTop = Math.max(0, Math.min(range, event.clientY - bounds.top - thumbHeight / 2))
    port.scrollTop = (thumbTop / range) * (port.scrollHeight - port.clientHeight)
  }
  return (
    <>
      <div
        ref={stage}
        className="comparison__stage"
        data-edge={position === 0 ? 'before' : position === 100 ? 'after' : undefined}
        style={
          {
            '--reveal': `${position}%`,
            '--document-height': height ? `${height}px` : undefined,
          } as CSSProperties
        }
      >
        <div
          ref={scrollport}
          className="comparison__scroll"
          role="region"
          aria-label={`${label} 전후 비교 화면`}
          tabIndex={scrollable ? 0 : -1}
        >
          <div className="comparison__controls">
            <div className="comparison__blur" aria-hidden="true" />
            <button
              type="button"
              ref={handle}
              className="comparison__handle"
              role="slider"
              aria-label={`${label} 개선 후 화면 노출 비율`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(position)}
              aria-valuetext={`After ${Math.round(position)}%`}
              aria-describedby={guide}
              onKeyDown={keyboard}
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0) return
                event.currentTarget.setPointerCapture(event.pointerId)
                event.currentTarget.dataset.lenisPrevent = ''
                window.dispatchEvent(new Event('portfolio:comparison-grab'))
              }}
              onPointerMove={move}
              onLostPointerCapture={(event) => {
                delete event.currentTarget.dataset.lenisPrevent
              }}
            >
              <span aria-hidden="true">‹ ›</span>
            </button>
          </div>
          <div className="comparison__canvas">
            {(['before', 'after'] as const).map((side) => (
              <iframe
                key={side}
                className={`comparison__frame comparison__frame--${side}`}
                title={`${label} ${side}`}
                tabIndex={-1}
                sandbox="allow-scripts"
                src={`${import.meta.env.BASE_URL}case-previews/${side}/${side === 'before' ? before : after}.html`}
              />
            ))}
          </div>
        </div>
        <div
          className="comparison__scrollbar"
          data-visible={scrollable}
          role="scrollbar"
          aria-label={`${label} 비교 화면 세로 스크롤`}
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={scrollValue}
          tabIndex={scrollable ? 0 : -1}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return
            event.currentTarget.setPointerCapture(event.pointerId)
            window.dispatchEvent(new Event('portfolio:comparison-grab'))
            moveScrollbar(event)
          }}
          onPointerMove={moveScrollbar}
          onKeyDown={(event) => {
            const port = scrollport.current!
            const steps: Record<string, number> = {
              ArrowUp: -40,
              ArrowDown: 40,
              PageUp: -port.clientHeight,
              PageDown: port.clientHeight,
              Home: -port.scrollHeight,
              End: port.scrollHeight,
            }
            if (!(event.key in steps)) return
            event.preventDefault()
            port.scrollTop += steps[event.key]
          }}
        >
          <div ref={scrollbar} className="comparison__scrollbar-thumb" />
        </div>
      </div>
      <p id={guide} className="comparison__guide" lang="en">
        DRAG TO EXPLORE THE DIFFERENCE
      </p>
    </>
  )
}

export default function CaseComparison() {
  const id = useId()
  const comparison = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    let previousHeight = 0
    let frame = 0
    const observer = new ResizeObserver(([entry]) => {
      const height = entry.contentRect.height
      if (height === previousHeight) return
      previousHeight = height
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => ScrollTrigger.refresh())
    })
    observer.observe(comparison.current!)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])
  const [selected, setSelected] = useState(0)
  const [layout, setLayout] = useState(0)
  const [mobile, setMobile] = useState(false)
  useLayoutEffect(() => {
    const breakpoint = matchMedia('(max-width: 40rem)')
    const update = () => setMobile(breakpoint.matches)
    update()
    breakpoint.addEventListener('change', update)
    return () => breakpoint.removeEventListener('change', update)
  }, [])
  const category = caseComparisons[selected]
  const notice = category.before === 'notice'
  const after = notice ? noticeLayouts[layout].after : category.after

  function select(index: number) {
    if (index !== selected) {
      setSelected(index)
      setLayout(0)
    }
  }
  return (
    <div ref={comparison} className="comparison">
      <div className="comparison__toolbar">
        <div className="comparison__tabs" role="tablist" aria-label="비교 화면">
          {caseComparisons.map(({ label }, index) => (
            <button
              type="button"
              role="tab"
              id={`${id}-${index}`}
              key={label}
              lang="en"
              aria-controls={id}
              aria-selected={selected === index}
              tabIndex={selected === index ? 0 : -1}
              onClick={() => select(index)}
              onKeyDown={(event) => {
                const count = caseComparisons.length
                const keys: Record<string, number> = {
                  Home: 0,
                  End: count - 1,
                  ArrowLeft: (index + count - 1) % count,
                  ArrowRight: (index + 1) % count,
                }
                if (!(event.key in keys)) return
                event.preventDefault()
                select(keys[event.key])
                document.getElementById(`${id}-${keys[event.key]}`)?.focus()
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="comparison__options" role="group" aria-label="미리보기 너비">
          {['Desktop', 'Mobile'].map((label, index) => (
            <button
              type="button"
              key={label}
              lang="en"
              aria-pressed={mobile === Boolean(index)}
              onClick={() => setMobile(Boolean(index))}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div id={id} role="tabpanel" aria-labelledby={`${id}-${selected}`}>
        {notice && (
          <div
            className="comparison__options comparison__options--notice"
            role="group"
            aria-label="개선 후 보기"
          >
            <span>개선 후 보기</span>
            {noticeLayouts.map(({ label }, index) => (
              <button
                key={label}
                type="button"
                aria-pressed={layout === index}
                onClick={() => setLayout(index)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        <div className="comparison__viewport" data-mobile={mobile}>
          <div className="comparison__legend" lang="en">
            <span>Before</span>
            <span>After</span>
          </div>
          <ComparisonSlider key={after} before={category.before} after={after} label={category.label} />
        </div>
      </div>
    </div>
  )
}

import { useEffect, useLayoutEffect, useRef } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router'
import HomePage from './pages/HomePage'
import ProjectPage from './pages/ProjectPage'
import { mountPointerText } from './lib/pointerText'
import { useSectionMotion } from './lib/sectionMotion'
import { mountPageBackground, mountPageScroll } from './lib/pageScroll'
import PointerCursor from './components/PointerCursor'

const scrollKey = 'portfolio:main-scroll'

function savePosition() {
  try {
    sessionStorage.setItem(scrollKey, String(window.scrollY))
  } catch {
    // Private browsing may only allow native scroll restoration.
  }
}

function reloadPosition() {
  const entry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (entry?.type !== 'reload' || location.pathname !== '/') return null
  try {
    const saved = sessionStorage.getItem(scrollKey)
    return saved !== null && Number.isFinite(Number(saved)) ? Number(saved) : null
  } catch {
    return null
  }
}

export default function App() {
  const { pathname, hash, key } = useLocation()
  const navigation = useNavigationType()
  const previous = useRef('')
  const restore = useRef<number | null | undefined>(undefined)
  if (restore.current === undefined) restore.current = reloadPosition()
  const smooth = useRef<ReturnType<typeof mountPageScroll>>(null)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      smooth.current?.dispose()
      smooth.current = mountPageScroll()
    }
    update()
    media.addEventListener('change', update)
    return () => {
      media.removeEventListener('change', update)
      smooth.current?.dispose()
      smooth.current = null
    }
  }, [])
  useEffect(() => {
    const root = document.getElementById('root')
    if (root) return mountPointerText(root)
  }, [pathname])
  useEffect(() => {
    const main = pathname === '/' ? document.getElementById('main') : null
    if (!main) return
    const dispose = mountPageBackground(main)
    window.addEventListener('pagehide', savePosition)
    return () => {
      window.removeEventListener('pagehide', savePosition)
      dispose()
    }
  }, [pathname])
  useLayoutEffect(() => {
    const lastPath = previous.current
    previous.current = pathname
    if (pathname === '/') {
      document.title = '성종주 | 웹 퍼블리셔 포트폴리오'
      const returnId =
        navigation === 'POP' && lastPath.startsWith('/projects/')
          ? 'card-' + lastPath.slice('/projects/'.length)
          : ''
      const target = document.getElementById(returnId) ?? document.getElementById(hash.slice(1))
      const saved = restore.current
      if (saved != null) {
        const frame = requestAnimationFrame(() => {
          restore.current = null
          if (smooth.current) smooth.current.lenis.scrollTo(saved, { immediate: true })
          else window.scrollTo(0, saved)
        })
        return () => cancelAnimationFrame(frame)
      }
      if (target) {
        const frame = requestAnimationFrame(() => {
          const isProject =
            target.classList.contains('work') || target.classList.contains('project-index__row')
          const section = target.closest<HTMLElement>('[data-scroll]')
          let destination: HTMLElement | number = target
          if (target.id === 'hero') destination = 0
          else if (section) {
            const offset = target.getBoundingClientRect().top - section.getBoundingClientRect().top
            destination =
              Number(section.dataset.scroll) + Math.max(0, offset - (isProject ? innerHeight * 0.45 : 0))
          }
          const focus = () => target.focus({ preventScroll: true })
          if (smooth.current) {
            if (lastPath !== pathname) smooth.current.lenis.resize()
            smooth.current.lenis.scrollTo(destination, {
              offset: isProject && !section ? -innerHeight * 0.45 : 0,
              immediate: lastPath !== pathname,
              duration: 0.9,
              onComplete: focus,
            })
            return
          }
          if (typeof destination === 'number') window.scrollTo(0, destination)
          else
            target.scrollIntoView({
              block: isProject ? 'center' : 'start',
              behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
            })
          focus()
        })
        return () => cancelAnimationFrame(frame)
      } else if (lastPath && lastPath !== '/') {
        if (smooth.current) smooth.current.lenis.scrollTo(0, { immediate: true })
        else window.scrollTo(0, 0)
      }
    } else {
      const heading = document.querySelector('main h1')
      document.title = `${heading?.textContent ?? '프로젝트'} | 성종주`
      if (smooth.current) smooth.current.lenis.scrollTo(0, { immediate: true })
      else window.scrollTo(0, 0)
      if (heading instanceof HTMLElement) heading.focus({ preventScroll: true })
    }
  }, [pathname, hash, key, navigation])
  // Measure reveal triggers after restoring the route's scroll position.
  useSectionMotion(pathname)

  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects/:slug" element={<ProjectPage />} />
        <Route path="*" element={<ProjectPage />} />
      </Routes>
      <PointerCursor detailPage={pathname !== '/'} />
    </>
  )
}

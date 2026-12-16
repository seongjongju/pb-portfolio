import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router'
import HomePage from './pages/HomePage'
import ProjectPage from './pages/ProjectPage'
import { useSectionMotion } from './lib/sectionMotion'
import { mountPageBackground, mountPageScroll } from './lib/pageScroll'
import PointerCursor from './components/PointerCursor'
import LoadingScreen from './components/LoadingScreen'
import { startProjectTransition } from './lib/projectTransition'

const scrollKey = 'portfolio:main-scroll'
type ListPosition = { y: number; width: number; height: number; horizontal: boolean }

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

export default function App({ intro = false }: { intro?: boolean }) {
  const [loading, setLoading] = useState(intro)
  const finishIntro = useCallback(() => setLoading(false), [])
  const requested = useLocation()
  const requestedNavigation = useNavigationType()
  const [{ location: displayed, navigation }, setScreen] = useState({
    location: requested,
    navigation: requestedNavigation,
  })
  const { pathname, hash, key } = displayed
  const active = useRef<ReturnType<typeof startProjectTransition> | null>(null)
  const mounted = useRef(displayed)
  const positions = useRef(new Map<string, ListPosition>())
  const returnPosition = useRef<ListPosition | undefined>(undefined)
  const clicked = useRef(false)
  const previous = useRef('')
  const restore = useRef<number | null | undefined>(undefined)
  if (restore.current === undefined) restore.current = reloadPosition()
  const smooth = useRef<ReturnType<typeof mountPageScroll>>(null)
  useLayoutEffect(() => {
    mounted.current = displayed
    clicked.current = false
    const position = history.state?.portfolioList
    if (
      displayed.pathname.startsWith('/projects/') &&
      Number.isFinite(position?.y) &&
      Number.isFinite(position?.width) &&
      Number.isFinite(position?.height) &&
      typeof position?.horizontal === 'boolean'
    ) {
      positions.current.set(displayed.key, position)
    }
  }, [displayed])
  useLayoutEffect(() => {
    const original = history.scrollRestoration
    history.scrollRestoration = 'manual'
    return () => {
      history.scrollRestoration = original
    }
  }, [])
  useLayoutEffect(() => {
    const from = mounted.current
    if (requested.key === from.key) return
    const showRequested = () => setScreen({ location: requested, navigation: requestedNavigation })
    const entering = from.pathname === '/' && requested.pathname.startsWith('/projects/')
    const returning = requested.pathname === '/' && from.pathname.startsWith('/projects/')
    if (!entering && !returning) {
      showRequested()
      return
    }
    if (entering) {
      const position = {
        y: window.scrollY,
        width: innerWidth,
        height: innerHeight,
        horizontal: !!document.querySelector('.publishing-stage[data-horizontal]'),
      }
      positions.current.set(from.key, position)
      positions.current.set(requested.key, position)
      // Keep the origin with this detail entry across a detail-page refresh.
      try {
        history.replaceState({ ...history.state, portfolioList: position }, '')
      } catch {
        // In-memory restoration still works if the browser limits history writes.
      }
    } else {
      returnPosition.current = positions.current.get(requested.key) ?? positions.current.get(from.key)
    }
    const slug = (entering ? requested : from).pathname.slice('/projects/'.length)
    const transition = startProjectTransition(slug, entering, smooth.current?.lenis, showRequested)
    active.current = transition
    return () => {
      transition.finish()
      active.current = null
      clicked.current = false
      returnPosition.current = undefined
    }
  }, [requested, requestedNavigation])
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
    if (pathname !== '/') return
    const main = document.querySelector<HTMLElement>('main')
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
    if (loading) {
      restore.current = null
      window.scrollTo(0, 0)
      return
    }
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
        const move = () => {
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
          if (returnPosition.current && isProject) {
            const saved = returnPosition.current
            if (
              saved.width === innerWidth &&
              saved.height === innerHeight &&
              saved.horizontal === !!document.querySelector('.publishing-stage[data-horizontal]')
            )
              destination = saved.y
            returnPosition.current = undefined
          }
          if (smooth.current) {
            if (lastPath !== pathname) smooth.current.lenis.resize()
            smooth.current.lenis.scrollTo(destination, {
              offset: isProject && !section && typeof destination !== 'number' ? -innerHeight * 0.45 : 0,
              force: lastPath !== pathname,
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
              behavior:
                lastPath !== pathname || matchMedia('(prefers-reduced-motion: reduce)').matches
                  ? 'instant'
                  : 'smooth',
            })
          focus()
        }
        if (lastPath !== pathname) {
          move()
          return
        }
        const frame = requestAnimationFrame(move)
        return () => cancelAnimationFrame(frame)
      } else if (lastPath && lastPath !== '/') {
        if (smooth.current) smooth.current.lenis.scrollTo(0, { immediate: true })
        else window.scrollTo(0, 0)
      }
    } else {
      const heading = document.querySelector('main h1')
      document.title = `${heading?.textContent ?? '프로젝트'} | 성종주`
      if (smooth.current) smooth.current.lenis.scrollTo(0, { immediate: true, force: true })
      else window.scrollTo(0, 0)
      if (heading instanceof HTMLElement) heading.focus({ preventScroll: true })
    }
  }, [pathname, hash, key, navigation, loading])
  // Measure reveal triggers after restoring the route's scroll position.
  useSectionMotion(pathname)
  useLayoutEffect(() => {
    if (displayed.key === requested.key) active.current?.arrive()
  }, [displayed, requested])

  return (
    <>
      <div
        className="site"
        inert={loading}
        aria-busy={loading}
        onClickCapture={(event) => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return
          const link = event.target instanceof Element && event.target.closest('a[href]')
          if (!link) return
          if (clicked.current || document.documentElement.hasAttribute('data-project-transition')) {
            event.preventDefault()
            event.stopPropagation()
          } else if (link.matches('.work, .project-index__row, .detail__back')) clicked.current = true
        }}
      >
        <Routes location={displayed}>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects/:slug" element={<ProjectPage />} />
          <Route path="*" element={<ProjectPage />} />
        </Routes>
        <PointerCursor />
      </div>
      {loading && <LoadingScreen onComplete={finishIntro} />}
    </>
  )
}

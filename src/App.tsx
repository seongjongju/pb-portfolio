import { useEffect, useLayoutEffect, useRef } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router'
import HomePage from './pages/HomePage'
import ProjectPage from './pages/ProjectPage'
import { mountPointerText } from './lib/pointerText'
import { useSectionMotion } from './lib/sectionMotion'
import { mountPageBackground, mountPageScroll } from './lib/pageScroll'
import PointerCursor from './components/PointerCursor'

export default function App() {
  const { pathname, hash, key } = useLocation()
  const navigation = useNavigationType()
  const previous = useRef('')
  const smooth = useRef<ReturnType<typeof mountPageScroll>>(null)
  useEffect(() => {
    smooth.current = mountPageScroll()
    return () => {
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
    return main ? mountPageBackground(main) : undefined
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
      if (target) {
        const frame = requestAnimationFrame(() => {
          const isProject =
            target.classList.contains('work') || target.classList.contains('project-index__row')
          if (smooth.current)
            smooth.current.lenis.scrollTo(target, {
              offset: isProject ? -innerHeight * 0.45 : 0,
              duration: 0.9,
            })
          else
            target.scrollIntoView({
              block: isProject ? 'center' : 'start',
              behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
            })
          target.focus({ preventScroll: true })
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

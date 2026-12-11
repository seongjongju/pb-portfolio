import { useEffect, useLayoutEffect, useRef } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router'
import HomePage from './pages/HomePage'
import ProjectPage from './pages/ProjectPage'
import { mountPointerText } from './lib/pointerText'

export default function App() {
  const { pathname, hash, key } = useLocation()
  const navigation = useNavigationType()
  const previous = useRef('')
  useEffect(() => {
    const root = document.getElementById('root')
    if (root) return mountPointerText(root)
  }, [pathname])
  useLayoutEffect(() => {
    const lastPath = previous.current
    previous.current = pathname
    if (pathname === '/') {
      document.title = '성종주 | 웹 퍼블리셔 포트폴리오'
      const returnId = navigation === 'POP' && lastPath.startsWith('/projects/')
        ? 'card-' + lastPath.slice('/projects/'.length) : ''
      const target = document.getElementById(returnId) ?? document.getElementById(hash.slice(1))
      if (target) {
        const frame = requestAnimationFrame(() => {
          target.scrollIntoView({ block: target.classList.contains('work') ? 'center' : 'start' })
          target.focus({ preventScroll: true })
        })
        return () => cancelAnimationFrame(frame)
      } else if (lastPath && lastPath !== '/') window.scrollTo(0, 0)
    } else {
      const heading = document.querySelector('main h1')
      document.title = `${heading?.textContent ?? '프로젝트'} | 성종주`
      window.scrollTo(0, 0)
      if (heading instanceof HTMLElement) heading.focus({ preventScroll: true })
    }
  }, [pathname, hash, key, navigation])

  return <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/projects/:slug" element={<ProjectPage />} />
    <Route path="*" element={<ProjectPage />} />
  </Routes>
}

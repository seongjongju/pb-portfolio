import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import './styles/main.scss'
import App from './App.tsx'

let intro = location.pathname === '/'
const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
try {
  intro = intro && (navigation?.type === 'reload' || sessionStorage.getItem('portfolio:intro:played') !== '1')
} catch {
  /* The intro can run without session storage. */
}
if (intro) document.documentElement.dataset.intro = 'loading'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App intro={intro} />
    </BrowserRouter>
  </StrictMode>,
)

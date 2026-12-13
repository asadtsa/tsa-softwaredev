import { useEffect } from 'react'
import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import Categories from './pages/Categories'
import CategoryDetail from './pages/CategoryDetail'
import ScenarioPage from './pages/Scenario'
import Feedback from './pages/Feedback'
import Progress from './pages/Progress'
import ChallengeResults from './pages/ChallengeResults'
import './App.css'

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <NavLink to="/" className="brand" aria-label="Driving Practice Simulator, home">
            <span className="brand-plate">
              <span>Driving Practice</span>
              <span>Simulator</span>
            </span>
          </NavLink>
          <nav className="mainnav" aria-label="Main">
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/categories">Categories</NavLink>
            <NavLink to="/progress">Progress</NavLink>
          </nav>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/categories/:categoryId" element={<CategoryDetail />} />
          <Route path="/scenario/:scenarioId" element={<ScenarioPage />} />
          <Route path="/scenario/:scenarioId/feedback/:choiceId" element={<Feedback />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/challenge/results" element={<ChallengeResults />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="foot wrap muted">
        An educational simulator. It does not replace supervised driving practice or official driver training.
      </footer>
    </>
  )
}

function NotFound() {
  return (
    <div className="wrap page">
      <h1>This road doesn't go anywhere</h1>
      <p className="muted" style={{ marginTop: '0.75rem' }}>
        The page you opened doesn't exist. <NavLink to="/">Go back home</NavLink>.
      </p>
    </div>
  )
}

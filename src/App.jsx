import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import './App.css'

function AppLayout() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="app-shell">
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="container nav">
          <div className="brand">Prof. Placeholder</div>
          <nav className="nav-links">
            <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to="/">Home</NavLink>
            <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to="/about">About</NavLink>
            <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to="/papers">Published Papers</NavLink>
            <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to="/activities">Activities</NavLink>
          </nav>
        </div>
      </header>

      <main className="container app-main">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-title">Prof. Placeholder • 2025</div>
          <nav className="footer-links">
            <NavLink to="/about" className="footer-link">About</NavLink>
            <span className="sep">•</span>
            <NavLink to="/papers" className="footer-link">Publications</NavLink>
            <span className="sep">•</span>
            <NavLink to="/activities" className="footer-link">Activities</NavLink>
            <span className="sep">•</span>
            <a href="mailto:prof.placeholder@university.edu" className="footer-link">Contact</a>
          </nav>
        </div>
      </footer>
    </div>
  )
}

export default AppLayout

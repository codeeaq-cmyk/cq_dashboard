import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { pseudoEmailToPhoneDisplay } from '../utils/phone'
import ThemeToggle from './ThemeToggle'
import { IconActivity, IconGraduationCap, IconLogOut, IconMail, IconMenu, IconMic, IconPresentation, IconX } from './icons'

const NAV_ITEMS = [
  { to: '/', label: 'Contact Submissions', end: true, Icon: IconMail },
  { to: '/voice-leads', label: 'Voice Leads', Icon: IconMic },
  { to: '/demo-requests', label: 'Demo Requests', Icon: IconPresentation },
  { to: '/tutor-contacts', label: 'Tutor Contacts', Icon: IconGraduationCap },
  { to: '/voice-rate-limits', label: 'Voice Rate Limits', Icon: IconActivity },
]

export default function Layout() {
  const { currentUser, logout } = useAuth()
  const [navOpen, setNavOpen] = useState(false)
  const location = useLocation()

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setNavOpen(false)
  }, [location.pathname])

  const phoneDisplay = pseudoEmailToPhoneDisplay(currentUser?.email)

  return (
    <div className="app-shell">
      <header className="mobile-topbar">
        <button
          type="button"
          className="icon-button"
          onClick={() => setNavOpen(true)}
          aria-label="Open navigation"
          aria-expanded={navOpen}
        >
          <IconMenu />
        </button>
        <span className="brand">
          <img
            src="/logo-codeeaq-desktop.svg"
            alt="CodeEAQ"
            className="brand-logo-wordmark"
          />
        </span>
        <ThemeToggle iconOnly />
      </header>

      {navOpen && (
        <div
          className="nav-backdrop"
          onClick={() => setNavOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${navOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-top">
          <div className="sidebar-top-brand">
            <div className="brand">
              <img
                src="/logo-codeeaq-desktop.svg"
                alt="CodeEAQ"
                className="brand-logo-wordmark"
              />
            </div>
            <ThemeToggle iconOnly />
          </div>
          <button
            type="button"
            className="icon-button sidebar-close"
            onClick={() => setNavOpen(false)}
            aria-label="Close navigation"
          >
            <IconX />
          </button>
        </div>

        <nav>
          {NAV_ITEMS.map(({ to, label, end, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                isActive ? 'nav-link nav-link-active' : 'nav-link'
              }
            >
              <Icon className="nav-icon" size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <span className="user-avatar" aria-hidden="true">
              <img src="/logo-cq.svg" alt="" className="user-avatar-icon" />
            </span>
            <span className="user-email" title={phoneDisplay}>
              {phoneDisplay}
            </span>
          </div>
          <button type="button" className="logout-button" onClick={logout}>
            <IconLogOut size={16} />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}

import { useEffect } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Activity, CloudSun, Compass, GitCompareArrows, History, Map, Moon, Plane, Settings2, Sun } from 'lucide-react'
import { useSettingsStore } from '../../stores/settingsStore'
import { useLocationStore } from '../../stores/locationStore'
import { formatLocalTime } from '../../utils/format'

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: CloudSun, end: true },
  { to: '/compare', label: 'Compare', icon: GitCompareArrows },
  { to: '/air-quality', label: 'Air quality', icon: Activity },
  { to: '/planner', label: 'Activity planner', icon: Compass },
  { to: '/travel', label: 'Travel planner', icon: Plane },
  { to: '/history', label: 'History', icon: History },
  { to: '/map', label: 'Weather map', icon: Map },
  { to: '/settings', label: 'Settings', icon: Settings2 },
]

export default function AppShell() {
  const theme = useSettingsStore((state) => state.theme)
  const setTheme = useSettingsStore((state) => state.setTheme)
  const timeFormat = useSettingsStore((state) => state.timeFormat)
  const location = useLocationStore((state) => state.selectedLocation)

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: light)')
    const apply = () => {
      const effective = theme === 'system' ? (media.matches ? 'light' : 'dark') : theme
      document.documentElement.dataset.theme = effective
      document.documentElement.style.colorScheme = effective
    }
    apply()
    media.addEventListener?.('change', apply)
    return () => media.removeEventListener?.('change', apply)
  }, [theme])

  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark')

  return <div className="sky-app">
    <a className="skip-link" href="#main-content">Skip to main content</a>
    <div className="app-shell">
      <aside className="sidebar" aria-label="Main navigation">
        <NavLink to="/" className="brand-lockup" aria-label="SkyPulse overview">
          <span className="brand-mark"><CloudSun size={24} /></span>
          <span><strong className="brand-title">SkyPulse</strong><small className="brand-caption">Weather intelligence</small></span>
        </NavLink>
        <p className="nav-section-label">Workspace</p>
        <nav className="side-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end}>
            <Icon size={17} strokeWidth={1.8} /><span>{label}</span>
          </NavLink>)}
        </nav>
        <div className="sidebar-bottom"><p className="data-source"><strong>Forecasts by Open-Meteo</strong><br />Modelled estimates · not official warnings</p></div>
      </aside>

      <div className="main-frame">
        <header className="topbar">
          <div className="topbar-left"><div className="mobile-brand"><span className="brand-mark"><CloudSun size={19} /></span><strong className="brand-title">SkyPulse</strong></div><span className="topbar-kicker">Weather that helps you plan your day.</span></div>
          <div className="topbar-actions">
            {location && <span className="topbar-status"><i className="status-dot" />{location.name} · {formatLocalTime(new Date().toISOString(), location.timezone, timeFormat)}</span>}
            <button type="button" className="icon-button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} title="Toggle theme">{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
          </div>
        </header>
        <main id="main-content" className="page-content"><Outlet /></main>
      </div>
    </div>
    <nav className="mobile-nav" aria-label="Mobile navigation">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end}><Icon size={19} /><span>{label}</span></NavLink>)}
    </nav>
  </div>
}

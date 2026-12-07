
import { lazy, Suspense, useState } from 'react'
import {
  Users,
  LayoutDashboard,
  Wallet,
  BarChart3,
  Menu,
  X,
} from 'lucide-react'
import {
  NavLink,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom'

import './App.css'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Employees = lazy(() => import('./pages/Employees'))
const SalaryManagement = lazy(() => import('./pages/SalaryManagement'))
const Analytics = lazy(() => import('./pages/Analytics'))

function PageLoading() {
  return (
    <div className="loading-state">
      Loading page...
    </div>
  )
}

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const location = useLocation()

  const pageTitles = {
    '/': 'Overview',
    '/employees': 'Employees',
    '/salary-management': 'Salary Management',
    '/analytics': 'Analytics',
  }

  const currentPage = pageTitles[location.pathname] || 'Overview'

  const navigation = [
    { label: 'Overview', icon: LayoutDashboard, path: '/' },
    { label: 'Employees', icon: Users, path: '/employees' },
    {
      label: 'Salary Management',
      icon: Wallet,
      path: '/salary-management',
    },
    { label: 'Analytics', icon: BarChart3, path: '/analytics' },
  ]

  return (
    <div className="app-layout">
      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">A</div>

          <div>
            <h2>ACME</h2>
            <span>HR Management</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="nav-heading">MAIN MENU</div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.label}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `nav-item ${isActive ? 'active' : ''}`
                }
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="profile-avatar">HR</div>

          <div className="profile-info">
            <strong>HR Manager</strong>
            <span>Administrator</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <div className="breadcrumb">
                Dashboard / {currentPage}
              </div>

              <h1>{currentPage}</h1>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Users size={17} />
              <span>Search employees...</span>
            </div>

            <button className="icon-button" aria-label="Notifications">
              <span className="notification-dot" />
            </button>

            <div className="header-avatar">HR</div>
          </div>
        </header>

        <section className="dashboard-content">
          <Suspense fallback={<PageLoading />}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/employees" element={<Employees />} />
              <Route
                path="/salary-management"
                element={<SalaryManagement />}
              />
              <Route path="/analytics" element={<Analytics />} />
            </Routes>
          </Suspense>
        </section>
      </main>
    </div>
  )
}

export default App

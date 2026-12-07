
import { useCallback, useEffect, useState } from 'react'
import {
  Users,
  UserCheck,
  UserX,
  LayoutDashboard,
  BriefcaseBusiness,
  Wallet,
  BarChart3,
  Search,
  Bell,
  RefreshCw,
  Menu,
  X,
} from 'lucide-react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'
import api from './services/api'
import './App.css'

const COLORS = ['#2563eb', '#f59e0b']

function formatNumber(value) {
  return Number(value || 0).toLocaleString('en-IN')
}

function App() {
  const [employees, setEmployees] = useState(null)
  const [countries, setCountries] = useState([])
  const [departments, setDepartments] = useState([])
  const [salaries, setSalaries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const fetchDashboardData = useCallback(async () => {
    try {
      const [
        employeeResponse,
        countryResponse,
        departmentResponse,
        salaryResponse,
      ] = await Promise.all([
        api.get('/analytics/employees'),
        api.get('/analytics/countries'),
        api.get('/analytics/departments'),
        api.get('/analytics/salaries'),
      ])

      setEmployees(employeeResponse.data.data)
      setCountries(countryResponse.data.data)
      setDepartments(departmentResponse.data.data)
      setSalaries(salaryResponse.data.data)
      setError('')
    } catch (err) {
      console.error('Dashboard API error:', err)
      setError(
        'Unable to load dashboard data. Please check that the Rails backend is running.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    const loadDashboard = async () => {
      if (!cancelled) {
        await fetchDashboardData()
      }
    }

    Promise.resolve().then(loadDashboard)

    return () => {
      cancelled = true
    }
  }, [fetchDashboardData])

  const handleRefresh = () => {
    setLoading(true)
    setError('')
    fetchDashboardData()
  }

  const statusData = employees
    ? [
        { name: 'Active', value: employees.active_employees },
        { name: 'Inactive', value: employees.inactive_employees },
      ]
    : []

  const navigation = [
    { label: 'Overview', icon: LayoutDashboard, active: true },
    { label: 'Employees', icon: Users },
    { label: 'Salary Management', icon: Wallet },
    { label: 'Analytics', icon: BarChart3 },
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
              <button
                key={item.label}
                className={`nav-item ${item.active ? 'active' : ''}`}
                onClick={() => {
                  setSidebarOpen(false)
                  if (!item.active) {
                    alert(`${item.label} section will be implemented next.`)
                  }
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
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
              <div className="breadcrumb">Dashboard / Overview</div>
              <h1>Overview</h1>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Search size={17} />
              <span>Search employees...</span>
            </div>
            <button className="icon-button" aria-label="Notifications">
              <Bell size={20} />
              <span className="notification-dot" />
            </button>
            <div className="header-avatar">HR</div>
          </div>
        </header>

        <section className="dashboard-content">
          <div className="welcome-section">
            <div>
              <h2>Welcome back, HR Manager!</h2>
              <p>Here's what's happening with your workforce today.</p>
            </div>

            <button
              className="refresh-button"
              onClick={handleRefresh}
              disabled={loading}
            >
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              Refresh data
            </button>
          </div>

          {error && (
            <div className="error-message">
              {error}
              <button onClick={handleRefresh}>Try again</button>
            </div>
          )}

          <div className="section-heading">
            <h3>Workforce Overview</h3>
            <span>Live data from your employee database</span>
          </div>

          <div className="stats-grid">
            <StatCard
              title="Total Employees"
              value={employees ? formatNumber(employees.total_employees) : '—'}
              subtitle="Across all countries"
              icon={Users}
              color="blue"
              loading={loading}
            />
            <StatCard
              title="Active Employees"
              value={employees ? formatNumber(employees.active_employees) : '—'}
              subtitle={
                employees ? `${employees.active_percentage}% of workforce` : '—'
              }
              icon={UserCheck}
              color="green"
              loading={loading}
            />
            <StatCard
              title="Inactive Employees"
              value={employees ? formatNumber(employees.inactive_employees) : '—'}
              subtitle={
                employees ? `${employees.inactive_percentage}% of workforce` : '—'
              }
              icon={UserX}
              color="orange"
              loading={loading}
            />
            <StatCard
              title="Departments"
              value={loading ? '—' : formatNumber(departments.length)}
              subtitle="Across the organization"
              icon={BriefcaseBusiness}
              color="purple"
              loading={loading}
            />
          </div>

          <div className="charts-grid">
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h3>Employee Status</h3>
                  <p>Active and inactive employee distribution</p>
                </div>
              </div>

              {loading ? (
                <LoadingState />
              ) : employees ? (
                <div className="status-chart">
                  <div className="pie-wrapper">
                    <ResponsiveContainer width="100%" height={230}>
                      <PieChart>
                        <Pie
                          data={statusData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={65}
                          outerRadius={90}
                          paddingAngle={4}
                        >
                          {statusData.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={COLORS[index]}
                            />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => formatNumber(value)} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pie-center">
                      <strong>{formatNumber(employees.total_employees)}</strong>
                      <span>Employees</span>
                    </div>
                  </div>

                  <div className="chart-legend">
                    {statusData.map((item, index) => (
                      <div className="legend-item" key={item.name}>
                        <span
                          className="legend-dot"
                          style={{ backgroundColor: COLORS[index] }}
                        />
                        <div>
                          <strong>{item.name}</strong>
                          <span>{formatNumber(item.value)} employees</span>
                        </div>
                        <b>
                          {index === 0
                            ? employees.active_percentage
                            : employees.inactive_percentage}
                          %
                        </b>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <EmptyState />
              )}
            </section>

            <section className="panel">
              <div className="panel-header">
                <div>
                  <h3>Employees by Country</h3>
                  <p>Workforce distribution across countries</p>
                </div>
              </div>

              {loading ? (
                <LoadingState />
              ) : countries.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart
                    data={countries}
                    margin={{ top: 10, right: 10, left: -15, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="country"
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip formatter={(value) => formatNumber(value)} />
                    <Bar
                      dataKey="total_employees"
                      name="Employees"
                      fill="#2563eb"
                      radius={[5, 5, 0, 0]}
                      maxBarSize={42}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState />
              )}
            </section>
          </div>

          <div className="bottom-grid">
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h3>Department Overview</h3>
                  <p>Employee count by department</p>
                </div>
              </div>

              {loading ? (
                <LoadingState />
              ) : departments.length > 0 ? (
                <div className="department-list">
                  {departments.map((department) => (
                    <div className="department-row" key={department.department}>
                      <div className="department-name">
                        <span>{department.department}</span>
                        <strong>{formatNumber(department.total_employees)}</strong>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${
                              employees
                                ? (department.total_employees /
                                    employees.total_employees) *
                                  100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState />
              )}
            </section>

            <section className="panel">
              <div className="panel-header">
                <div>
                  <h3>Salary Summary</h3>
                  <p>Latest monthly payroll by currency</p>
                </div>
              </div>

              {loading ? (
                <LoadingState />
              ) : salaries.length > 0 ? (
                <div className="salary-table-wrapper">
                  <table className="salary-table">
                    <thead>
                      <tr>
                        <th>Currency</th>
                        <th>Employees</th>
                        <th>Average salary</th>
                      </tr>
                    </thead>
                    <tbody>
                      {salaries.map((salary) => (
                        <tr key={salary.currency}>
                          <td>
                            <span className="currency-badge">
                              {salary.currency}
                            </span>
                          </td>
                          <td>{formatNumber(salary.employee_count)}</td>
                          <td>
                            {Number(
                              salary.average_monthly_salary
                            ).toLocaleString('en-IN', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <EmptyState />
              )}
            </section>
          </div>

          <footer className="dashboard-footer">
            <span>ACME Salary Management System</span>
            <span>Powered by Rails API & React</span>
          </footer>
        </section>
      </main>
    </div>
  )
}

function StatCard({ title, value, subtitle, icon: Icon, color, loading }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span>{title}</span>
        <div className={`stat-icon ${color}`}>
          <Icon size={20} />
        </div>
      </div>
      <div className="stat-value">{loading ? '...' : value}</div>
      <div className="stat-subtitle">{loading ? 'Loading data' : subtitle}</div>
    </div>
  )
}

function LoadingState() {
  return <div className="loading-state">Loading analytics...</div>
}

function EmptyState() {
  return <div className="loading-state">No data available.</div>
}

export default App

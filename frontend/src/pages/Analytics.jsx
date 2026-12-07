
import { useCallback, useEffect, useState } from 'react'
import {
  Users,
  UserCheck,
  UserX,
  RefreshCw,
  AlertCircle,
  Globe,
  BriefcaseBusiness,
  Wallet,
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
  Legend,
} from 'recharts'
import api from '../services/api'
import './Analytics.css'

const COLORS = ['#2563eb', '#f59e0b']
const BAR_COLORS = ['#2563eb', '#10b981']

function formatNumber(value) {
  return Number(value || 0).toLocaleString('en-IN')
}

function formatAmount(value) {
  return Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function Analytics() {
  const [employees, setEmployees] = useState(null)
  const [countries, setCountries] = useState([])
  const [departments, setDepartments] = useState([])
  const [salaries, setSalaries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchAnalytics = useCallback(async () => {
    try {
      setError('')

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
    } catch (err) {
      console.error('Analytics API error:', err)
      setError(
        'Unable to load analytics. Please check that the Rails backend is running.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    Promise.resolve().then(fetchAnalytics)
  }, [fetchAnalytics])

  const handleRefresh = () => {
    setLoading(true)
    fetchAnalytics()
  }

  const statusData = employees
    ? [
        {
          name: 'Active',
          value: employees.active_employees,
        },
        {
          name: 'Inactive',
          value: employees.inactive_employees,
        },
      ]
    : []

  const employeesWithSalary = salaries.reduce(
    (total, salary) =>
      total + Number(salary.employee_count || 0),
    0
  )

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <div>
          <h2>Workforce Analytics</h2>
          <p>
            Understand employee distribution and salary information
            across your organization.
          </p>
        </div>

        <button
          className="analytics-refresh"
          onClick={handleRefresh}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? 'spin' : ''}
          />
          Refresh analytics
        </button>
      </div>

      {error && (
        <div className="analytics-error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={handleRefresh}>Try again</button>
        </div>
      )}

      <div className="analytics-section-heading">
        <h3>Workforce Summary</h3>
        <span>Employee statistics across all locations</span>
      </div>

      <div className="analytics-stats-grid">
        <AnalyticsCard
          title="Total Employees"
          value={
            employees
              ? formatNumber(employees.total_employees)
              : '—'
          }
          description="Across all countries"
          icon={Users}
          color="blue"
          loading={loading}
        />

        <AnalyticsCard
          title="Active Employees"
          value={
            employees
              ? formatNumber(employees.active_employees)
              : '—'
          }
          description={
            employees
              ? `${employees.active_percentage}% of workforce`
              : '—'
          }
          icon={UserCheck}
          color="green"
          loading={loading}
        />

        <AnalyticsCard
          title="Inactive Employees"
          value={
            employees
              ? formatNumber(employees.inactive_employees)
              : '—'
          }
          description={
            employees
              ? `${employees.inactive_percentage}% of workforce`
              : '—'
          }
          icon={UserX}
          color="orange"
          loading={loading}
        />

        <AnalyticsCard
          title="Countries"
          value={formatNumber(countries.length)}
          description="Employee locations"
          icon={Globe}
          color="purple"
          loading={loading}
        />

        <AnalyticsCard
          title="Departments"
          value={formatNumber(departments.length)}
          description="Across the organization"
          icon={BriefcaseBusiness}
          color="blue"
          loading={loading}
        />

        <AnalyticsCard
          title="Currencies"
          value={formatNumber(salaries.length)}
          description="Salary currencies"
          icon={Wallet}
          color="green"
          loading={loading}
        />
      </div>

      <div className="analytics-section-heading">
        <h3>Employee Distribution</h3>
        <span>Workforce breakdown by status, country and department</span>
      </div>

      <div className="analytics-charts-grid">
        <section className="analytics-panel">
          <div className="analytics-panel-header">
            <div>
              <h3>Employee Status</h3>
              <p>Active and inactive employees</p>
            </div>
          </div>

          {loading ? (
            <AnalyticsLoading />
          ) : employees ? (
            <div className="analytics-pie-layout">
              <div className="analytics-pie-chart">
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={4}
                    >
                      {statusData.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={COLORS[index]}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value) => formatNumber(value)}
                    />
                  </PieChart>
                </ResponsiveContainer>

                <div className="analytics-pie-center">
                  <strong>
                    {formatNumber(employees.total_employees)}
                  </strong>
                  <span>Total</span>
                </div>
              </div>

              <div className="analytics-legend">
                {statusData.map((item, index) => (
                  <div className="analytics-legend-item" key={item.name}>
                    <span
                      className="analytics-legend-dot"
                      style={{
                        backgroundColor: COLORS[index],
                      }}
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
            <AnalyticsEmpty />
          )}
        </section>

        <section className="analytics-panel">
          <div className="analytics-panel-header">
            <div>
              <h3>Employees by Country</h3>
              <p>Workforce distribution by location</p>
            </div>
          </div>

          {loading ? (
            <AnalyticsLoading />
          ) : countries.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={countries}
                margin={{
                  top: 10,
                  right: 10,
                  left: -15,
                  bottom: 5,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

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

                <Tooltip
                  formatter={(value) => formatNumber(value)}
                />

                <Legend />

                <Bar
                  dataKey="active_employees"
                  name="Active"
                  fill="#2563eb"
                  radius={[4, 4, 0, 0]}
                />

                <Bar
                  dataKey="inactive_employees"
                  name="Inactive"
                  fill="#f59e0b"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <AnalyticsEmpty />
          )}
        </section>
      </div>

      <section className="analytics-panel analytics-department-panel">
        <div className="analytics-panel-header">
          <div>
            <h3>Employees by Department</h3>
            <p>Active and inactive employee count in each department</p>
          </div>
        </div>

        {loading ? (
          <AnalyticsLoading />
        ) : departments.length > 0 ? (
          <ResponsiveContainer
            width="100%"
            height={Math.max(300, departments.length * 48)}
          >
            <BarChart
              data={departments}
              layout="vertical"
              margin={{
                top: 5,
                right: 30,
                left: 25,
                bottom: 5,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
              />

              <XAxis
                type="number"
                tick={{ fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                type="category"
                dataKey="department"
                width={120}
                tick={{ fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                formatter={(value) => formatNumber(value)}
              />

              <Legend />

              <Bar
                dataKey="active_employees"
                name="Active"
                fill={BAR_COLORS[0]}
                radius={[0, 4, 4, 0]}
              />

              <Bar
                dataKey="inactive_employees"
                name="Inactive"
                fill="#f59e0b"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <AnalyticsEmpty />
        )}
      </section>

      <div className="analytics-section-heading">
        <h3>Salary Analytics</h3>
        <span>Latest monthly salary information grouped by currency</span>
      </div>

      <div className="analytics-salary-summary">
        <div className="analytics-salary-summary-card">
          <span>Salary currencies</span>
          <strong>{formatNumber(salaries.length)}</strong>
        </div>

        <div className="analytics-salary-summary-card">
          <span>Employees with salary records</span>
          <strong>{formatNumber(employeesWithSalary)}</strong>
        </div>
      </div>

      <section className="analytics-panel analytics-salary-panel">
        <div className="analytics-panel-header">
          <div>
            <h3>Salary Breakdown by Currency</h3>
            <p>
              Average, minimum, maximum and total monthly payroll
              for each currency
            </p>
          </div>
        </div>

        {loading ? (
          <AnalyticsLoading />
        ) : salaries.length > 0 ? (
          <div className="analytics-table-wrapper">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>Currency</th>
                  <th>Employees</th>
                  <th>Average Salary</th>
                  <th>Minimum Salary</th>
                  <th>Maximum Salary</th>
                  <th>Total Payroll</th>
                </tr>
              </thead>

              <tbody>
                {salaries.map((salary) => (
                  <tr key={salary.currency}>
                    <td>
                      <span className="analytics-currency-badge">
                        {salary.currency}
                      </span>
                    </td>

                    <td>{formatNumber(salary.employee_count)}</td>

                    <td>
                      {formatAmount(salary.average_monthly_salary)}
                    </td>

                    <td>
                      {formatAmount(salary.minimum_monthly_salary)}
                    </td>

                    <td>
                      {formatAmount(salary.maximum_monthly_salary)}
                    </td>

                    <td>
                      <strong>
                        {formatAmount(salary.total_monthly_payroll)}
                      </strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <AnalyticsEmpty />
        )}
      </section>

      <footer className="analytics-footer">
        <span>ACME Salary Management System</span>
        <span>Analytics powered by Rails API & React</span>
      </footer>
    </div>
  )
}

function AnalyticsCard({
  title,
  value,
  description,
  icon: Icon,
  color,
  loading,
}) {
  return (
    <div className="analytics-stat-card">
      <div className="analytics-stat-top">
        <span>{title}</span>

        <div className={`analytics-stat-icon ${color}`}>
          <Icon size={20} />
        </div>
      </div>

      <strong className="analytics-stat-value">
        {loading ? '...' : value}
      </strong>

      <span className="analytics-stat-description">
        {loading ? 'Loading data' : description}
      </span>
    </div>
  )
}

function AnalyticsLoading() {
  return (
    <div className="analytics-loading">
      Loading analytics...
    </div>
  )
}

function AnalyticsEmpty() {
  return (
    <div className="analytics-loading">
      No data available.
    </div>
  )
}

export default Analytics

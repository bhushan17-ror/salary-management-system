
import { useCallback, useEffect, useState } from 'react'
import {
  Search,
  RefreshCw,
  Wallet,
  Plus,
  AlertCircle,
  CheckCircle,
  CalendarDays,
} from 'lucide-react'
import api from '../services/api'
import './SalaryManagement.css'

const EMPTY_FORM = {
  monthly_salary: '',
  currency: 'USD',
  effective_from: '',
  components: '{\n  "basic": 0,\n  "allowances": 0,\n  "bonus": 0,\n  "deductions": 0\n}',
}

function formatAmount(value) {
  return Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function formatDate(value) {
  if (!value) return '-'

  return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function SalaryManagement() {
  const [employees, setEmployees] = useState([])
  const [searchInput, setSearchInput] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [salaryHistory, setSalaryHistory] = useState([])

  const [formData, setFormData] = useState({ ...EMPTY_FORM })
  const [loadingEmployees, setLoadingEmployees] = useState(true)
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [saving, setSaving] = useState(false)

  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const fetchEmployees = useCallback(async () => {
    setLoadingEmployees(true)
    setError('')

    try {
      const response = await api.get('/employees', {
        params: {
          page: 1,
          per_page: 10,
          search: searchTerm,
        },
      })

      setEmployees(response.data.data || [])
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Unable to load employees. Please try again.'
      )
    } finally {
      setLoadingEmployees(false)
    }
  }, [searchTerm])

  const fetchSalaryHistory = useCallback(async () => {
    if (!selectedEmployee) {
      setSalaryHistory([])
      return
    }

    setLoadingHistory(true)
    setError('')

    try {
      const response = await api.get(
        `/employees/${selectedEmployee.id}/salaries`
      )

      setSalaryHistory(response.data.data || [])
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Unable to load salary history. Please try again.'
      )
      setSalaryHistory([])
    } finally {
      setLoadingHistory(false)
    }
  }, [selectedEmployee])

  useEffect(() => {
    let active = true

    Promise.resolve().then(() => {
      if (active) {
        fetchEmployees()
      }
    })

    return () => {
      active = false
    }
  }, [fetchEmployees])

  useEffect(() => {
    let active = true

    Promise.resolve().then(() => {
      if (active) {
        fetchSalaryHistory()
      }
    })

    return () => {
      active = false
    }
  }, [fetchSalaryHistory])

  const handleSearch = (event) => {
    event.preventDefault()
    setSearchTerm(searchInput.trim())
    setSelectedEmployee(null)
    setSalaryHistory([])
    setSuccessMessage('')
    setError('')
  }

  const handleSelectEmployee = (employee) => {
    setSelectedEmployee(employee)
    setSalaryHistory([])
    setFormData({ ...EMPTY_FORM })
    setSuccessMessage('')
    setError('')
  }

  const handleFormChange = (event) => {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))

    setError('')
    setSuccessMessage('')
  }

  const handleAddSalary = async (event) => {
    event.preventDefault()

    if (!selectedEmployee) {
      setError('Please select an employee first.')
      return
    }

    let components

    try {
      components = JSON.parse(formData.components)
    } catch {
      setError('Salary components must contain valid JSON.')
      return
    }

    if (
      !components ||
      typeof components !== 'object' ||
      Array.isArray(components)
    ) {
      setError('Salary components must be a JSON object.')
      return
    }

    if (Object.keys(components).length === 0) {
      setError('Please provide at least one salary component.')
      return
    }

    setSaving(true)
    setError('')
    setSuccessMessage('')

    try {
      await api.post(
        `/employees/${selectedEmployee.id}/salaries`,
        {
          salary: {
            monthly_salary: formData.monthly_salary,
            currency: formData.currency,
            effective_from: formData.effective_from,
            components,
          },
        }
      )

      setSuccessMessage('Salary record added successfully.')
      setFormData({ ...EMPTY_FORM })
      await fetchSalaryHistory()
    } catch (err) {
      const validationErrors = err.response?.data?.errors

      if (validationErrors) {
        const messages = Object.entries(validationErrors)
          .map(([field, fieldErrors]) => {
            const message = Array.isArray(fieldErrors)
              ? fieldErrors.join(', ')
              : String(fieldErrors)

            return `${field.replaceAll('_', ' ')}: ${message}`
          })
          .join(' | ')

        setError(messages || 'Please check the salary details.')
      } else {
        setError(
          err.response?.data?.error ||
            'Unable to add salary record. Please try again.'
        )
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="salary-management-page">
      <div className="salary-page-heading">
        <div>
          <h2>Salary Management</h2>
          <p>View employee salary details and manage salary history.</p>
        </div>

        <button
          className="salary-refresh-button"
          type="button"
          onClick={() => {
            fetchEmployees()
            if (selectedEmployee) fetchSalaryHistory()
          }}
          disabled={loadingEmployees || loadingHistory}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="salary-alert salary-alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className="salary-alert salary-alert-success">
          <CheckCircle size={18} />
          <span>{successMessage}</span>
        </div>
      )}

      <section className="salary-panel">
        <div className="salary-panel-heading">
          <div className="salary-panel-icon">
            <Search size={20} />
          </div>
          <div>
            <h3>Find Employee</h3>
            <p>Search by employee name, email or employee code.</p>
          </div>
        </div>

        <form className="salary-search-form" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search employees..."
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />

          <button type="submit" disabled={loadingEmployees}>
            <Search size={16} />
            Search
          </button>
        </form>

        <div className="salary-employee-list">
          {loadingEmployees ? (
            <p className="salary-empty-message">Loading employees...</p>
          ) : employees.length === 0 ? (
            <p className="salary-empty-message">No employees found.</p>
          ) : (
            employees.map((employee) => (
              <button
                type="button"
                key={employee.id}
                className={`salary-employee-item ${
                  selectedEmployee?.id === employee.id ? 'selected' : ''
                }`}
                onClick={() => handleSelectEmployee(employee)}
              >
                <div className="salary-employee-avatar">
                  {employee.first_name?.charAt(0)}
                  {employee.last_name?.charAt(0)}
                </div>

                <div className="salary-employee-info">
                  <strong>
                    {employee.first_name} {employee.last_name}
                  </strong>
                  <span>
                    {employee.employee_code} · {employee.department}
                  </span>
                </div>

                <span
                  className={`salary-employee-status ${employee.status}`}
                >
                  {employee.status}
                </span>
              </button>
            ))
          )}
        </div>

        <p className="salary-search-note">
          Showing up to 10 matching employees. Refine your search if needed.
        </p>
      </section>

      {selectedEmployee && (
        <>
          <section className="salary-selected-employee">
            <div className="salary-selected-icon">
              <Wallet size={22} />
            </div>

            <div>
              <span>Selected Employee</span>
              <h3>
                {selectedEmployee.first_name} {selectedEmployee.last_name}
              </h3>
              <p>
                {selectedEmployee.employee_code} · {selectedEmployee.email}
              </p>
            </div>
          </section>

          <section className="salary-panel">
            <div className="salary-panel-heading">
              <div className="salary-panel-icon">
                <CalendarDays size={20} />
              </div>
              <div>
                <h3>Salary History</h3>
                <p>Salary records ordered by effective date.</p>
              </div>
            </div>

            {loadingHistory ? (
              <p className="salary-empty-message">
                Loading salary history...
              </p>
            ) : salaryHistory.length === 0 ? (
              <p className="salary-empty-message">
                No salary records found for this employee.
              </p>
            ) : (
              <div className="salary-history-wrapper">
                <table className="salary-history-table">
                  <thead>
                    <tr>
                      <th>Effective From</th>
                      <th>Monthly Salary</th>
                      <th>Currency</th>
                      <th>Components</th>
                    </tr>
                  </thead>

                  <tbody>
                    {salaryHistory.map((salary) => (
                      <tr key={salary.id}>
                        <td>{formatDate(salary.effective_from)}</td>
                        <td className="salary-amount">
                          {formatAmount(salary.monthly_salary)}
                        </td>
                        <td>
                          <span className="salary-currency-badge">
                            {salary.currency}
                          </span>
                        </td>
                        <td>
                          <details className="salary-components-details">
                            <summary>View components</summary>
                            <pre>
                              {JSON.stringify(salary.components, null, 2)}
                            </pre>
                          </details>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="salary-panel">
            <div className="salary-panel-heading">
              <div className="salary-panel-icon">
                <Plus size={20} />
              </div>
              <div>
                <h3>Add Salary Record</h3>
                <p>
                  Add a new dated salary record. Existing records will be
                  preserved.
                </p>
              </div>
            </div>

            <form className="salary-form" onSubmit={handleAddSalary}>
              <div className="salary-form-grid">
                <div className="salary-form-field">
                  <label htmlFor="monthly_salary">Monthly Salary *</label>
                  <input
                    id="monthly_salary"
                    name="monthly_salary"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={formData.monthly_salary}
                    onChange={handleFormChange}
                    placeholder="Enter monthly salary"
                    required
                  />
                </div>

                <div className="salary-form-field">
                  <label htmlFor="currency">Currency *</label>
                  <select
                    id="currency"
                    name="currency"
                    value={formData.currency}
                    onChange={handleFormChange}
                    required
                  >
                    <option value="USD">USD</option>
                    <option value="INR">INR</option>
                    <option value="GBP">GBP</option>
                    <option value="EUR">EUR</option>
                    <option value="CAD">CAD</option>
                    <option value="AUD">AUD</option>
                    <option value="SGD">SGD</option>
                    <option value="AED">AED</option>
                  </select>
                </div>

                <div className="salary-form-field">
                  <label htmlFor="effective_from">Effective From *</label>
                  <input
                    id="effective_from"
                    name="effective_from"
                    type="date"
                    value={formData.effective_from}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="salary-form-field salary-components-field">
                  <label htmlFor="components">
                    Salary Components (JSON) *
                  </label>
                  <textarea
                    id="components"
                    name="components"
                    value={formData.components}
                    onChange={handleFormChange}
                    rows={7}
                    required
                  />
                  <span>
                    Enter a valid JSON object, such as basic, allowances,
                    bonus and deductions.
                  </span>
                </div>
              </div>

              <div className="salary-form-footer">
                <button
                  className="salary-submit-button"
                  type="submit"
                  disabled={saving || loadingHistory}
                >
                  <Plus size={17} />
                  {saving ? 'Saving...' : 'Add Salary Record'}
                </button>
              </div>
            </form>
          </section>
        </>
      )}
    </div>
  )
}

export default SalaryManagement

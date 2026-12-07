
import { useCallback, useEffect, useState } from 'react'
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Users,
  Pencil,
  Plus,
  CheckCircle,
  AlertCircle,
  Trash2,
} from 'lucide-react'
import api from '../services/api'
import EmployeeFormModal from '../components/EmployeeFormModal'
import './Employees.css'
import './EmployeeModal.css'

const PER_PAGE = 10

function Employees() {
  const [employees, setEmployees] = useState([])
  const [countries, setCountries] = useState([])
  const [departments, setDepartments] = useState([])

  const [searchInput, setSearchInput] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [country, setCountry] = useState('')
  const [department, setDepartment] = useState('')
  const [status, setStatus] = useState('')

  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: PER_PAGE,
    total_count: 0,
    total_pages: 0,
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [modalMode, setModalMode] = useState(null)
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deletingEmployeeId, setDeletingEmployeeId] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const fetchEmployees = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/employees', {
        params: {
          page,
          per_page: PER_PAGE,
          search: searchTerm,
          country,
          department,
          status,
        },
      })

      setEmployees(response.data.data || [])
      setPagination(
        response.data.meta || {
          current_page: page,
          per_page: PER_PAGE,
          total_count: 0,
          total_pages: 0,
        }
      )
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Unable to load employees. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [page, searchTerm, country, department, status])

  const fetchFilters = useCallback(async () => {
    try {
      const [countryResponse, departmentResponse] = await Promise.all([
        api.get('/analytics/countries'),
        api.get('/analytics/departments'),
      ])

      setCountries(countryResponse.data.data || [])
      setDepartments(departmentResponse.data.data || [])
    } catch {
      setCountries([])
      setDepartments([])
    }
  }, [])

  useEffect(() => {
    let active = true

    Promise.resolve().then(() => {
      if (active) {
        fetchFilters()
      }
    })

    return () => {
      active = false
    }
  }, [fetchFilters])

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
  }, [fetchEmployees, refreshKey])

  const handleSearch = (event) => {
    event.preventDefault()
    setPage(1)
    setSearchTerm(searchInput.trim())
  }

  const handleReset = () => {
    setSearchInput('')
    setSearchTerm('')
    setCountry('')
    setDepartment('')
    setStatus('')
    setPage(1)
    setSuccessMessage('')
    setError('')
  }

  const handleSaveEmployee = async (formData) => {
    setSaving(true)
    setError('')

    try {
      if (modalMode === 'edit' && selectedEmployee) {
        await api.patch(`/employees/${selectedEmployee.id}`, {
          employee: formData,
        })
        setSuccessMessage('Employee updated successfully.')
      } else {
        await api.post('/employees', {
          employee: formData,
        })
        setSuccessMessage('Employee added successfully.')
      }

      setModalMode(null)
      setSelectedEmployee(null)
      setPage(1)
      setSearchInput('')
      setSearchTerm('')
      setCountry('')
      setDepartment('')
      setStatus('')
      setRefreshKey((current) => current + 1)
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteEmployee = async (employee) => {
    const employeeName = `${employee.first_name} ${employee.last_name}`

    const confirmed = window.confirm(
      `Are you sure you want to delete ${employeeName} (${employee.employee_code})? This action cannot be undone.`
    )

    if (!confirmed) return

    setDeletingEmployeeId(employee.id)
    setError('')
    setSuccessMessage('')

    try {
      await api.delete(`/employees/${employee.id}`)

      setSuccessMessage(`${employeeName} was deleted successfully.`)

      if (employees.length === 1 && page > 1) {
        setPage((current) => current - 1)
      } else {
        setRefreshKey((current) => current + 1)
      }
    } catch (err) {
      if (err.response?.status === 409) {
        setError(
          `Cannot delete ${employeeName} because salary records are associated with this employee.`
        )
      } else if (err.response?.status === 404) {
        setError(
          'Employee not found. The employee list will be refreshed.'
        )
        setRefreshKey((current) => current + 1)
      } else {
        setError(
          err.response?.data?.error ||
            'Unable to delete employee. Please try again.'
        )
      }
    } finally {
      setDeletingEmployeeId(null)
    }
  }

  const openAddModal = () => {
    setSelectedEmployee(null)
    setModalMode('create')
    setSuccessMessage('')
    setError('')
  }

  const openEditModal = (employee) => {
    setSelectedEmployee(employee)
    setModalMode('edit')
    setSuccessMessage('')
    setError('')
  }

  const closeModal = () => {
    if (saving) return
    setModalMode(null)
    setSelectedEmployee(null)
  }

  const formatDate = (date) => {
    if (!date) return '-'

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  const totalPages = pagination.total_pages || 0

  return (
    <div className="employees-page">
      <div className="employees-heading">
        <div>
          <h1>Employees</h1>
          <p>Manage employee information and records.</p>
        </div>

        <div className="employee-heading-actions">
          <button
            className="employee-add-button"
            onClick={openAddModal}
            type="button"
          >
            <Plus size={17} />
            Add Employee
          </button>

          <button
            className="employee-refresh-button"
            onClick={() => setRefreshKey((current) => current + 1)}
            type="button"
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="employee-success">
          <CheckCircle size={18} />
          {successMessage}
        </div>
      )}

      <div className="employee-summary">
        <div className="employee-summary-icon">
          <Users size={22} />
        </div>
        <div>
          <span>Total employees</span>
          <strong>{pagination.total_count.toLocaleString('en-IN')}</strong>
        </div>
      </div>

      <div className="employee-filter-card">
        <form className="employee-filter-form" onSubmit={handleSearch}>
          <div className="employee-search-field">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by name, email or employee code"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </div>

          <select
            value={country}
            onChange={(event) => {
              setCountry(event.target.value)
              setPage(1)
            }}
          >
            <option value="">All Countries</option>
            {countries.map((item) => (
              <option key={item.country} value={item.country}>
                {item.country}
              </option>
            ))}
          </select>

          <select
            value={department}
            onChange={(event) => {
              setDepartment(event.target.value)
              setPage(1)
            }}
          >
            <option value="">All Departments</option>
            {departments.map((item) => (
              <option key={item.department} value={item.department}>
                {item.department}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value)
              setPage(1)
            }}
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button className="employee-search-button" type="submit">
            Search
          </button>

          <button
            className="employee-reset-button"
            type="button"
            onClick={handleReset}
          >
            Reset
          </button>
        </form>
      </div>

      {error && (
        <div className="employee-page-error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={fetchEmployees} type="button">
            Retry
          </button>
        </div>
      )}

      <div className="employee-table-card">
        <div className="employee-table-header">
          <div>
            <h2>Employee Directory</h2>
            <p>
              Showing {employees.length} of{' '}
              {pagination.total_count.toLocaleString('en-IN')} employees
            </p>
          </div>
        </div>

        <div className="employee-table-wrapper">
          <table className="employee-table">
            <thead>
              <tr>
                <th>Employee Code</th>
                <th>Employee Name</th>
                <th>Email</th>
                <th>Country</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Joining Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" className="employee-table-message">
                    Loading employees...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan="9" className="employee-table-message">
                    No employees found.
                  </td>
                </tr>
              ) : (
                employees.map((employee) => (
                  <tr key={employee.id}>
                    <td className="employee-code">
                      {employee.employee_code}
                    </td>
                    <td>
                      {employee.first_name} {employee.last_name}
                    </td>
                    <td>{employee.email}</td>
                    <td>{employee.country}</td>
                    <td>{employee.department}</td>
                    <td>{employee.designation}</td>
                    <td>{formatDate(employee.joining_date)}</td>
                    <td>
                      <span
                        className={`employee-status employee-status-${employee.status}`}
                      >
                        {employee.status}
                      </span>
                    </td>
                    <td>
                      <div className="employee-action-buttons">
                        <button
                          className="employee-edit-button"
                          type="button"
                          onClick={() => openEditModal(employee)}
                          title="Edit employee"
                          disabled={deletingEmployeeId === employee.id}
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          className="employee-delete-button"
                          type="button"
                          onClick={() => handleDeleteEmployee(employee)}
                          title="Delete employee"
                          disabled={deletingEmployeeId === employee.id}
                        >
                          <Trash2 size={14} />
                          {deletingEmployeeId === employee.id
                            ? 'Deleting...'
                            : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="employee-pagination">
          <span>
            Page {pagination.current_page || 1} of {totalPages}
          </span>

          <div className="employee-pagination-actions">
            <button
              type="button"
              disabled={loading || page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              <ChevronLeft size={17} />
              Previous
            </button>

            <button
              type="button"
              disabled={loading || page >= totalPages}
              onClick={() =>
                setPage((current) => Math.min(totalPages, current + 1))
              }
            >
              Next
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {modalMode && (
        <EmployeeFormModal
          mode={modalMode}
          employee={selectedEmployee}
          onClose={closeModal}
          onSubmit={handleSaveEmployee}
          saving={saving}
        />
      )}
    </div>
  )
}

export default Employees

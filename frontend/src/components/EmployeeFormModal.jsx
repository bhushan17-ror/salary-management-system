
import { useState } from 'react'
import { X, AlertCircle } from 'lucide-react'

const EMPTY_FORM = {
  employee_code: '',
  first_name: '',
  last_name: '',
  email: '',
  country: '',
  department: '',
  designation: '',
  joining_date: '',
  status: 'active',
}

function getInitialFormData(mode, employee) {
  if (mode !== 'edit' || !employee) {
    return { ...EMPTY_FORM }
  }

  return {
    employee_code: employee.employee_code || '',
    first_name: employee.first_name || '',
    last_name: employee.last_name || '',
    email: employee.email || '',
    country: employee.country || '',
    department: employee.department || '',
    designation: employee.designation || '',
    joining_date: employee.joining_date || '',
    status: employee.status || 'active',
  }
}

function EmployeeFormModal({ mode, employee, onClose, onSubmit, saving }) {
  const [formData, setFormData] = useState(() =>
    getInitialFormData(mode, employee)
  )
  const [errors, setErrors] = useState({})

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))

    setErrors((current) => ({
      ...current,
      [name]: '',
      general: '',
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrors({})

    try {
      await onSubmit(formData)
    } catch (err) {
      const validationErrors = err.response?.data?.errors

      if (validationErrors) {
        setErrors(
          Object.fromEntries(
            Object.entries(validationErrors).map(([field, messages]) => [
              field,
              Array.isArray(messages) ? messages.join(', ') : String(messages),
            ])
          )
        )
      } else {
        setErrors({
          general:
            err.response?.data?.error ||
            'Unable to save employee. Please try again.',
        })
      }
    }
  }

  const fields = [
    {
      name: 'employee_code',
      label: 'Employee Code',
      placeholder: 'ACME10001',
    },
    {
      name: 'email',
      label: 'Email Address',
      type: 'email',
      placeholder: 'employee@acme.com',
    },
    {
      name: 'first_name',
      label: 'First Name',
      placeholder: 'First name',
    },
    {
      name: 'last_name',
      label: 'Last Name',
      placeholder: 'Last name',
    },
    {
      name: 'country',
      label: 'Country',
      placeholder: 'Country',
    },
    {
      name: 'department',
      label: 'Department',
      placeholder: 'Department',
    },
    {
      name: 'designation',
      label: 'Designation',
      placeholder: 'Job title',
    },
    {
      name: 'joining_date',
      label: 'Joining Date',
      type: 'date',
    },
  ]

  return (
    <div
      className="employee-modal-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onClose()
        }
      }}
    >
      <div
        className="employee-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-modal-title"
      >
        <div className="employee-modal-header">
          <div>
            <h2 id="employee-modal-title">
              {mode === 'edit' ? 'Edit Employee' : 'Add New Employee'}
            </h2>
            <p>
              {mode === 'edit'
                ? 'Update the employee details below.'
                : 'Enter the employee details below.'}
            </p>
          </div>

          <button
            className="employee-modal-close"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
            type="button"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {errors.general && (
            <div className="employee-form-error">
              <AlertCircle size={17} />
              {errors.general}
            </div>
          )}

          <div className="employee-form-grid">
            {fields.map((field) => (
              <div className="employee-form-field" key={field.name}>
                <label htmlFor={field.name}>{field.label} *</label>
                <input
                  id={field.name}
                  name={field.name}
                  type={field.type || 'text'}
                  value={formData[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder || ''}
                  required
                />
                {errors[field.name] && (
                  <span className="field-error">{errors[field.name]}</span>
                )}
              </div>
            ))}

            <div className="employee-form-field">
              <label htmlFor="status">Status *</label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              {errors.status && (
                <span className="field-error">{errors.status}</span>
              )}
            </div>
          </div>

          <div className="employee-modal-footer">
            <button
              className="employee-cancel-button"
              onClick={onClose}
              disabled={saving}
              type="button"
            >
              Cancel
            </button>

            <button
              className="employee-submit-button"
              type="submit"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : mode === 'edit'
                  ? 'Save Changes'
                  : 'Save Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EmployeeFormModal

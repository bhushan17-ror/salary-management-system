# ACME Salary Management System

A centralized employee and salary management application built with Ruby on Rails, React, and PostgreSQL. It helps HR managers manage employee records, maintain salary history, and understand workforce and salary data through analytics.

## Features

### Employee Management
- Create, view, update, and delete employee records.
- Search by employee name, email, and employee code.
- Filter by country, department, and employment status.
- Paginate employee records.
- Validate employee details and prevent duplicate employee codes and email addresses.
- Prevent accidental deletion of employees who have salary history.

### Salary Management
- Create salary records for employees.
- Support multiple currencies.
- Maintain salary history using effective dates.
- Validate salary amounts, currencies, and effective dates.
- Preserve previous salary records instead of overwriting salary history.

### Dashboard
- View total, active, and inactive employee counts.
- Visualize employee distribution by country.
- View department-level workforce information.
- Review salary summaries grouped by currency.

### Analytics
- Employee statistics and employment status.
- Country-wise employee distribution.
- Department-wise employee distribution.
- Salary statistics grouped by currency.
- Average, minimum, maximum, and total monthly payroll by currency.

### Performance
- Database-level filtering and pagination.
- Database indexes for frequently queried and unique fields.
- Grouped database queries for analytics.
- Lazy-loaded React pages.
- Batch-based seed data generation for 10,000 employees.

## Technology Stack

| Layer | Technology |
|---|---|
| Backend | Ruby on Rails API |
| Frontend | React |
| Build Tool | Vite |
| Database | PostgreSQL |
| API Requests | Axios |
| Routing | React Router |
| Charts | Recharts |
| Icons | Lucide React |
| Backend Testing | RSpec |
| Frontend Code Quality | ESLint |
| Version Control | Git and GitHub |

## Project Structure

```text
salary-management-system/
├── backend/
│   ├── app/
│   │   ├── controllers/api/v1/
│   │   └── models/
│   ├── config/
│   ├── db/
│   │   ├── migrate/
│   │   └── seeds.rb
│   └── spec/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
├── docs/
│   └── requirements.md
└── README.md
```

## Prerequisites

Install the following before running the application:

- Ruby and Bundler
- Rails
- Node.js and npm
- PostgreSQL
- Git

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/bhushan17-ror/salary-management-system.git
cd salary-management-system
```

### 2. Set up the backend

```bash
cd backend
bundle install
```

Configure the PostgreSQL connection in `config/database.yml` for your local environment.

Create and migrate the databases:

```bash
bin/rails db:create
bin/rails db:migrate
```

### 3. Seed the database

```bash
bin/rails db:seed
```

The seed script generates 10,000 employees and their initial salary records.

### 4. Start the Rails API

```bash
bin/rails server -p 3000
```

The backend runs at:

`http://localhost:3000`

### 5. Set up the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The Vite development server normally runs at:

`http://localhost:5173`

The frontend uses the Vite development proxy to communicate with the Rails API.

## API Endpoints

All application API endpoints use the `/api/v1` prefix.

### Employees

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/employees` | List employees |
| GET | `/api/v1/employees/:id` | View an employee |
| POST | `/api/v1/employees` | Create an employee |
| PATCH | `/api/v1/employees/:id` | Update an employee |
| DELETE | `/api/v1/employees/:id` | Delete an employee |

Employee listing supports search, country, department, status, and pagination parameters.

### Salaries

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/employees/:employee_id/salaries` | View employee salary history |
| POST | `/api/v1/employees/:employee_id/salaries` | Add a salary record |
| GET | `/api/v1/salaries/:id` | View a salary record |

Salary history is maintained through dated records rather than overwriting previous salary information.

### Analytics

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/analytics/employees` | Employee statistics |
| GET | `/api/v1/analytics/countries` | Country-wise statistics |
| GET | `/api/v1/analytics/departments` | Department-wise statistics |
| GET | `/api/v1/analytics/salaries` | Salary statistics by currency |

## Database Design

The application uses two primary models:

### Employee
Stores employee information such as:
- Employee code
- First and last name
- Email
- Country
- Department
- Designation
- Joining date
- Employment status

### Salary
Stores employee salary information such as:
- Employee reference
- Monthly salary
- Currency
- Effective date
- Salary components

An employee can have multiple salary records to preserve salary history.

## Seed Data

The seed script generates 10,000 employees with associated initial salary records across multiple countries, departments, and currencies.

Run:

```bash
cd backend
bin/rails db:seed
```

The seed process uses batch operations and deterministic data generation.

## Testing and Code Quality

### Backend tests

```bash
cd backend
bundle exec rspec
```

The backend test suite covers models and API request behavior.

### Frontend linting

```bash
cd frontend
npm run lint
```

### Frontend production build

```bash
cd frontend
npm run build
```

## Documentation

- `docs/requirements.md` contains the project requirements.
- The Getting Started guide can be added to the `docs/` directory.

## AI-Assisted Development

AI tools were used as development assistants for selected tasks, including implementation guidance, debugging, code review suggestions, and documentation support.

All generated suggestions were reviewed, adapted, and validated against the application's requirements and test results.

## Future Improvements

Potential enhancements include:
- Authentication and role-based access control.
- Additional HR reporting and export capabilities.
- Automated deployment and production monitoring.
- Further performance testing with larger datasets.

## Repository

GitHub: https://github.com/bhushan17-ror/salary-management-system

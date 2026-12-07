# Salary Management System

## 1. Goal
Build a centralized salary management application for ACME,
supporting 10,000 employees across multiple countries.

## 2. Technology
- Backend: Ruby on Rails API
- Frontend: React.js
- Database: PostgreSQL
- Backend tests: RSpec
- Frontend tests: Vitest and React Testing Library

## 3. Scope and Features

### Employee Management
- Create, view, update and manage employees.
- Store employee ID, name, email, country,
  department, designation and joining date.
- Search, filter, sort and paginate employees.
- Prevent duplicate employee IDs and emails.

### Salary Management
- Assign and update employee salaries.
- Support multiple currencies.
- Maintain effective dates and salary history.
- Validate salary amounts and salary changes.

### Dashboard and Analytics
- Total employee count.
- Salary expenditure by currency.
- Average salary by department.
- Salary distribution by country.
- Highest and lowest salaries.

### AI Salary Insights
- Ask natural-language questions about salary data.
- Provide answers using validated analytics.
- Keep AI operations read-only.
- Never allow AI to execute arbitrary SQL.

### Security
- HR manager authentication.
- Authorization for sensitive operations.
- Input validation and consistent error handling.

## 4. Non-Functional Requirements
- Support at least 10,000 employees.
- Use database pagination and indexing.
- Use decimal types for monetary values.
- Maintain readable and modular code.
- Include meaningful automated tests.
- Protect sensitive salary information.

## 5. Out of Scope
- Actual salary payments.
- Tax and statutory calculations.
- Attendance and leave management.
- Employee self-service portal.
- Automatic currency conversion.
- Complex approval workflows.

These features are excluded to keep the first release
focused on employee salary management and analytics.

## 6. Success Criteria
- Fully functional employee management.
- Accurate salary management and history.
- 10,000 seeded employees.
- Correct dashboard analytics.
- Data-grounded AI insights.
- Automated tests.
- Deployed application and video demonstration.
- Incremental Git commits and technical documentation.

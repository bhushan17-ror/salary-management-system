
require "rails_helper"

RSpec.describe "Api::V1::Analytics", type: :request do
  describe "GET /api/v1/analytics/employees" do
    it "returns employee counts and percentages" do
      3.times do |number|
        create_employee("ACTIVE#{number}", "India", "Engineering", "active")
      end

      create_employee("INACTIVE0", "India", "Finance", "inactive")

      get "/api/v1/analytics/employees"

      expect(response).to have_http_status(:ok)

      body = JSON.parse(response.body)

      expect(body["data"]).to eq(
        "total_employees" => 4,
        "active_employees" => 3,
        "inactive_employees" => 1,
        "active_percentage" => 75.0,
        "inactive_percentage" => 25.0
      )
    end

    it "returns zero percentages when there are no employees" do
      get "/api/v1/analytics/employees"

      expect(response).to have_http_status(:ok)

      body = JSON.parse(response.body)

      expect(body["data"]).to eq(
        "total_employees" => 0,
        "active_employees" => 0,
        "inactive_employees" => 0,
        "active_percentage" => 0.0,
        "inactive_percentage" => 0.0
      )
    end
  end

  describe "GET /api/v1/analytics/countries" do
    before do
      create_employee("IND001", "India", "Engineering", "active")
      create_employee("IND002", "India", "Engineering", "active")
      create_employee("IND003", "India", "Finance", "inactive")
      create_employee("USA001", "United States", "Engineering", "active")
    end

    it "returns employee counts grouped by country" do
      get "/api/v1/analytics/countries"

      expect(response).to have_http_status(:ok)

      body = JSON.parse(response.body)

      expect(body["data"]).to eq(
        [
          {
            "country" => "India",
            "total_employees" => 3,
            "active_employees" => 2,
            "inactive_employees" => 1
          },
          {
            "country" => "United States",
            "total_employees" => 1,
            "active_employees" => 1,
            "inactive_employees" => 0
          }
        ]
      )
    end

    it "sorts countries alphabetically" do
      get "/api/v1/analytics/countries"

      countries = JSON.parse(response.body)["data"].map do |record|
        record["country"]
      end

      expect(countries).to eq(["India", "United States"])
    end

    it "returns an empty array when there are no employees" do
      Employee.delete_all

      get "/api/v1/analytics/countries"

      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body)["data"]).to eq([])
    end
  end

  describe "GET /api/v1/analytics/departments" do
    before do
      create_employee("ENG001", "India", "Engineering", "active")
      create_employee("ENG002", "India", "Engineering", "active")
      create_employee("ENG003", "India", "Engineering", "inactive")
      create_employee("FIN001", "India", "Finance", "active")
    end

    it "returns employee counts grouped by department" do
      get "/api/v1/analytics/departments"

      expect(response).to have_http_status(:ok)

      body = JSON.parse(response.body)

      expect(body["data"]).to eq(
        [
          {
            "department" => "Engineering",
            "total_employees" => 3,
            "active_employees" => 2,
            "inactive_employees" => 1
          },
          {
            "department" => "Finance",
            "total_employees" => 1,
            "active_employees" => 1,
            "inactive_employees" => 0
          }
        ]
      )
    end

    it "sorts departments alphabetically" do
      get "/api/v1/analytics/departments"

      departments = JSON.parse(response.body)["data"].map do |record|
        record["department"]
      end

      expect(departments).to eq(["Engineering", "Finance"])
    end

    it "returns an empty array when there are no employees" do
      Employee.delete_all

      get "/api/v1/analytics/departments"

      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body)["data"]).to eq([])
    end
  end


  describe "GET /api/v1/analytics/salaries" do
    it "returns salary statistics grouped by currency" do
      employee_one = create_employee("SAL001", "India", "Engineering", "active")
      employee_two = create_employee("SAL002", "India", "Finance", "active")
      employee_three = create_employee("SAL003", "United States", "Engineering", "active")

      create_salary(employee_one, 1000, "INR", Date.current)
      create_salary(employee_two, 3000, "INR", Date.current)
      create_salary(employee_three, 5000, "USD", Date.current)

      get "/api/v1/analytics/salaries"

      expect(response).to have_http_status(:ok)

      body = JSON.parse(response.body)

      expect(body["data"]).to eq(
        [
          {
            "currency" => "INR",
            "employee_count" => 2,
            "average_monthly_salary" => "2000.0",
            "minimum_monthly_salary" => "1000.0",
            "maximum_monthly_salary" => "3000.0",
            "total_monthly_payroll" => "4000.0"
          },
          {
            "currency" => "USD",
            "employee_count" => 1,
            "average_monthly_salary" => "5000.0",
            "minimum_monthly_salary" => "5000.0",
            "maximum_monthly_salary" => "5000.0",
            "total_monthly_payroll" => "5000.0"
          }
        ]
      )
    end

    it "uses only the latest effective salary for each employee" do
      employee = create_employee("SAL004", "India", "Engineering", "active")

      create_salary(employee, 1000, "INR", Date.current - 30.days)
      create_salary(employee, 3000, "INR", Date.current)

      get "/api/v1/analytics/salaries"

      expect(response).to have_http_status(:ok)

      body = JSON.parse(response.body)

      expect(body["data"]).to eq(
        [
          {
            "currency" => "INR",
            "employee_count" => 1,
            "average_monthly_salary" => "3000.0",
            "minimum_monthly_salary" => "3000.0",
            "maximum_monthly_salary" => "3000.0",
            "total_monthly_payroll" => "3000.0"
          }
        ]
      )
    end

    it "excludes future-effective salary records" do
      employee = create_employee("SAL005", "India", "Engineering", "active")

      create_salary(employee, 3000, "INR", Date.current)
      create_salary(employee, 9000, "INR", Date.current + 30.days)

      get "/api/v1/analytics/salaries"

      expect(response).to have_http_status(:ok)

      body = JSON.parse(response.body)

      expect(body["data"].first["average_monthly_salary"]).to eq("3000.0")
      expect(body["data"].first["total_monthly_payroll"]).to eq("3000.0")
    end

    it "returns an empty array when there are no salary records" do
      get "/api/v1/analytics/salaries"

      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body)["data"]).to eq([])
    end
  end


  private

  def create_employee(code, country, department, status)
    Employee.create!(
      employee_code: code,
      first_name: "Test",
      last_name: "Employee",
      email: "#{code.downcase}@example.com",
      country: country,
      department: department,
      designation: "Software Engineer",
      joining_date: Date.new(2024, 1, 1),
      status: status
    )
  end


  def create_salary(employee, amount, currency, effective_from)
    Salary.create!(
      employee: employee,
      monthly_salary: amount,
      currency: currency,
      effective_from: effective_from,
      components: {
        basic: amount * 0.7,
        allowances: amount * 0.3
      }
    )
  end
end

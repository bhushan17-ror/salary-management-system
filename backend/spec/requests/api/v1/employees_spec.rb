
require "rails_helper"

RSpec.describe "Api::V1::Employees", type: :request do
  describe "GET /api/v1/employees" do
    let!(:employees) do
      25.times.map do |index|
        Employee.create!(
          employee_code: "EMP#{index + 1}",
          first_name: index.even? ? "Employee" : "Alex",
          last_name: "#{index + 1}",
          email: "user#{index + 1}@example.com",
          country: index.even? ? "India" : "USA",
          department: index.even? ? "Engineering" : "HR",
          designation: "Developer",
          joining_date: Date.new(2024, 1, 1),
          status: index.even? ? "active" : "inactive"
        )
      end
    end

    it "returns a successful response" do
      get "/api/v1/employees"

      expect(response).to have_http_status(:ok)
    end

    it "returns employees with pagination metadata" do
      get "/api/v1/employees"

      json = response.parsed_body

      expect(json["data"].size).to eq(20)
      expect(json["meta"]).to include(
        "current_page" => 1,
        "per_page" => 20,
        "total_count" => 25,
        "total_pages" => 2
      )
    end

    it "returns the requested page" do
      get "/api/v1/employees", params: { page: 2, per_page: 10 }

      json = response.parsed_body

      expect(json["data"].size).to eq(10)
      expect(json["meta"]["current_page"]).to eq(2)
      expect(json["data"].first["employee_code"]).to eq("EMP19")
    end

    it "limits the maximum page size to 100" do
      get "/api/v1/employees", params: { per_page: 500 }

      json = response.parsed_body

      expect(json["meta"]["per_page"]).to eq(100)
    end

    it "searches employees by first name" do
      get "/api/v1/employees", params: { search: "Employee" }

      expect(response.parsed_body["meta"]["total_count"]).to eq(13)
    end

    it "filters employees by country" do
      get "/api/v1/employees", params: { country: "India" }

      expect(response.parsed_body["meta"]["total_count"]).to eq(13)
    end

    it "filters employees by department" do
      get "/api/v1/employees", params: { department: "Engineering" }

      expect(response.parsed_body["meta"]["total_count"]).to eq(13)
    end

    it "filters employees by status" do
      get "/api/v1/employees", params: { status: "active" }

      expect(response.parsed_body["meta"]["total_count"]).to eq(13)
    end

    it "combines multiple filters" do
      get "/api/v1/employees", params: {
        country: "India",
        department: "Engineering",
        status: "active"
      }

      expect(response.parsed_body["meta"]["total_count"]).to eq(13)
    end
  end

  describe "GET /api/v1/employees/:id" do
    let!(:employee) do
      Employee.create!(
        employee_code: "EMP100",
        first_name: "John",
        last_name: "Doe",
        email: "john.doe@example.com",
        country: "India",
        department: "Engineering",
        designation: "Software Engineer",
        joining_date: Date.new(2024, 1, 1),
        status: "active"
      )
    end

    it "returns employee details" do
      get "/api/v1/employees/#{employee.id}"

      expect(response).to have_http_status(:ok)

      json = response.parsed_body

      expect(json["data"]).to include(
        "employee_code" => "EMP100",
        "first_name" => "John",
        "last_name" => "Doe",
        "email" => "john.doe@example.com",
        "country" => "India",
        "department" => "Engineering",
        "designation" => "Software Engineer",
        "status" => "active"
      )
    end

    it "returns not found for a non-existing employee" do
      get "/api/v1/employees/999999"

      expect(response).to have_http_status(:not_found)
      expect(response.parsed_body).to eq(
        "error" => "Employee not found"
      )
    end
  end

  describe "POST /api/v1/employees" do
    let(:valid_attributes) do
      {
        employee_code: "EMP200",
        first_name: "Sarah",
        last_name: "Wilson",
        email: "sarah@example.com",
        country: "India",
        department: "Engineering",
        designation: "Software Engineer",
        joining_date: "2024-01-15",
        status: "active"
      }
    end

    it "creates an employee successfully" do
      expect {
        post "/api/v1/employees",
             params: { employee: valid_attributes }
      }.to change(Employee, :count).by(1)

      expect(response).to have_http_status(:created)

      json = response.parsed_body

      expect(json["data"]).to include(
        "employee_code" => "EMP200",
        "first_name" => "Sarah",
        "last_name" => "Wilson",
        "email" => "sarah@example.com",
        "country" => "India"
      )
    end

    it "normalizes the employee email to lowercase" do
      post "/api/v1/employees",
           params: {
             employee: valid_attributes.merge(
               email: "SARAH@EXAMPLE.COM"
             )
           }

      expect(response).to have_http_status(:created)
      expect(response.parsed_body["data"]["email"]).to eq(
        "sarah@example.com"
      )
    end

    it "returns validation errors for invalid employee data" do
      post "/api/v1/employees",
           params: {
             employee: valid_attributes.merge(first_name: nil)
           }

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"]).to have_key("first_name")
    end

    it "does not create an employee with a duplicate employee code" do
      Employee.create!(valid_attributes)

      expect {
        post "/api/v1/employees",
             params: {
               employee: valid_attributes.merge(
                 email: "another@example.com"
               )
             }
      }.not_to change(Employee, :count)

      expect(response).to have_http_status(:unprocessable_content)
    end

    it "does not create an employee with a duplicate email" do
      Employee.create!(valid_attributes)

      expect {
        post "/api/v1/employees",
             params: {
               employee: valid_attributes.merge(
                 employee_code: "EMP201",
                 email: "SARAH@EXAMPLE.COM"
               )
             }
      }.not_to change(Employee, :count)

      expect(response).to have_http_status(:unprocessable_content)
    end
  end

  describe "PATCH /api/v1/employees/:id" do
    let!(:employee) do
      Employee.create!(
        employee_code: "EMP300",
        first_name: "John",
        last_name: "Doe",
        email: "john.doe@example.com",
        country: "India",
        department: "Engineering",
        designation: "Software Engineer",
        joining_date: Date.new(2024, 1, 1),
        status: "active"
      )
    end

    it "updates employee details successfully" do
      patch "/api/v1/employees/#{employee.id}",
            params: {
              employee: {
                first_name: "David",
                department: "Finance"
              }
            }

      expect(response).to have_http_status(:ok)

      json = response.parsed_body

      expect(json["data"]).to include(
        "first_name" => "David",
        "department" => "Finance"
      )

      expect(employee.reload.first_name).to eq("David")
      expect(employee.department).to eq("Finance")
    end

    it "normalizes email to lowercase when updating" do
      patch "/api/v1/employees/#{employee.id}",
            params: {
              employee: {
                email: "JOHN.NEW@EXAMPLE.COM"
              }
            }

      expect(response).to have_http_status(:ok)
      expect(employee.reload.email).to eq("john.new@example.com")
    end

    it "returns validation errors for invalid data" do
      patch "/api/v1/employees/#{employee.id}",
            params: {
              employee: {
                first_name: nil
              }
            }

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"]).to have_key("first_name")
    end

    it "does not allow a duplicate employee code" do
      another_employee = Employee.create!(
        employee_code: "EMP301",
        first_name: "Jane",
        last_name: "Smith",
        email: "jane.smith@example.com",
        country: "USA",
        department: "HR",
        designation: "HR Manager",
        joining_date: Date.new(2024, 1, 1),
        status: "active"
      )

      patch "/api/v1/employees/#{employee.id}",
            params: {
              employee: {
                employee_code: another_employee.employee_code
              }
            }

      expect(response).to have_http_status(:unprocessable_content)
      expect(employee.reload.employee_code).to eq("EMP300")
    end

    it "does not allow a duplicate email" do
      another_employee = Employee.create!(
        employee_code: "EMP302",
        first_name: "Jane",
        last_name: "Smith",
        email: "jane.smith@example.com",
        country: "USA",
        department: "HR",
        designation: "HR Manager",
        joining_date: Date.new(2024, 1, 1),
        status: "active"
      )

      patch "/api/v1/employees/#{employee.id}",
            params: {
              employee: {
                email: another_employee.email
              }
            }

      expect(response).to have_http_status(:unprocessable_content)
      expect(employee.reload.email).to eq("john.doe@example.com")
    end

    it "returns not found for a non-existing employee" do
      patch "/api/v1/employees/999999",
            params: {
              employee: {
                first_name: "David"
              }
            }

      expect(response).to have_http_status(:not_found)
      expect(response.parsed_body).to eq(
        "error" => "Employee not found"
      )
    end
  end

  describe "DELETE /api/v1/employees/:id" do
    let!(:employee) do
      Employee.create!(
        employee_code: "EMP400",
        first_name: "Robert",
        last_name: "Taylor",
        email: "robert@example.com",
        country: "India",
        department: "Engineering",
        designation: "Software Engineer",
        joining_date: Date.new(2024, 1, 1),
        status: "active"
      )
    end

    it "deletes an employee without salary history" do
      expect {
        delete "/api/v1/employees/#{employee.id}"
      }.to change(Employee, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end

    it "returns not found for a non-existing employee" do
      delete "/api/v1/employees/999999"

      expect(response).to have_http_status(:not_found)
      expect(response.parsed_body).to eq(
        "error" => "Employee not found"
      )
    end

    it "prevents deleting an employee with salary history" do
      Salary.create!(
        employee: employee,
        monthly_salary: 75_000,
        currency: "INR",
        effective_from: Date.new(2026, 1, 1),
        components: {
          basic: 50_000,
          allowances: 25_000
        }
      )

      expect {
        delete "/api/v1/employees/#{employee.id}"
      }.not_to change(Employee, :count)

      expect(response).to have_http_status(:conflict)
      expect(response.parsed_body["errors"]).to be_present
    end
  end
end

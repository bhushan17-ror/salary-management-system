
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
end

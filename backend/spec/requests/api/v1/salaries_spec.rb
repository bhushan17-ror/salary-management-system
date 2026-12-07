
require "rails_helper"

RSpec.describe "Api::V1::Salaries", type: :request do
  let!(:employee) do
    Employee.create!(
      employee_code: "EMP500",
      first_name: "Michael",
      last_name: "Brown",
      email: "michael@example.com",
      country: "India",
      department: "Engineering",
      designation: "Software Engineer",
      joining_date: Date.new(2024, 1, 1),
      status: "active"
    )
  end

  let(:valid_attributes) do
    {
      monthly_salary: 75_000,
      currency: "INR",
      effective_from: "2026-01-01",
      components: {
        basic: 50_000,
        allowances: 25_000
      }
    }
  end

  describe "GET /api/v1/employees/:employee_id/salaries" do
    it "returns employee salary history" do
      employee.salaries.create!(valid_attributes)

      get "/api/v1/employees/#{employee.id}/salaries"

      expect(response).to have_http_status(:ok)

      json = response.parsed_body

      expect(json["data"].size).to eq(1)
      expect(json["data"].first).to include(
        "monthly_salary" => "75000.0",
        "currency" => "INR"
      )
    end

    it "returns salary records in descending effective date order" do
      employee.salaries.create!(
        valid_attributes.merge(effective_from: "2025-01-01")
      )

      employee.salaries.create!(
        valid_attributes.merge(effective_from: "2026-01-01")
      )

      get "/api/v1/employees/#{employee.id}/salaries"

      dates = response.parsed_body["data"].map do |salary|
        salary["effective_from"]
      end

      expect(dates).to eq(["2026-01-01", "2025-01-01"])
    end

    it "returns an empty list when no salary history exists" do
      get "/api/v1/employees/#{employee.id}/salaries"

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["data"]).to eq([])
    end

    it "returns not found for a non-existing employee" do
      get "/api/v1/employees/999999/salaries"

      expect(response).to have_http_status(:not_found)
      expect(response.parsed_body).to eq(
        "error" => "Employee not found"
      )
    end
  end

  describe "POST /api/v1/employees/:employee_id/salaries" do
    it "creates a salary record successfully" do
      expect {
        post "/api/v1/employees/#{employee.id}/salaries",
             params: { salary: valid_attributes }
      }.to change(Salary, :count).by(1)

      expect(response).to have_http_status(:created)

      json = response.parsed_body

      expect(json["data"]).to include(
        "employee_id" => employee.id,
        "currency" => "INR"
      )
      expect(json["data"]["monthly_salary"].to_f).to eq(75_000.0)
    end

    it "creates salary components correctly" do
      post "/api/v1/employees/#{employee.id}/salaries",
           params: { salary: valid_attributes }

      expect(response).to have_http_status(:created)

      components = response.parsed_body["data"]["components"]

      expect(components).to include(
        "basic" => "50000",
        "allowances" => "25000"
      )
    end

    it "returns validation errors for a zero salary" do
      post "/api/v1/employees/#{employee.id}/salaries",
           params: {
             salary: valid_attributes.merge(monthly_salary: 0)
           }

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"]).to have_key("monthly_salary")
    end

    it "returns validation errors for an invalid currency" do
      post "/api/v1/employees/#{employee.id}/salaries",
           params: {
             salary: valid_attributes.merge(currency: "inr")
           }

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"]).to have_key("currency")
    end

    it "prevents duplicate salary records for the same effective date" do
      employee.salaries.create!(valid_attributes)

      expect {
        post "/api/v1/employees/#{employee.id}/salaries",
             params: { salary: valid_attributes }
      }.not_to change(Salary, :count)

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"]).to have_key("effective_from")
    end

    it "allows a new salary record with a different effective date" do
      employee.salaries.create!(valid_attributes)

      new_salary = valid_attributes.merge(
        monthly_salary: 85_000,
        effective_from: "2026-06-01"
      )

      expect {
        post "/api/v1/employees/#{employee.id}/salaries",
             params: { salary: new_salary }
      }.to change(Salary, :count).by(1)

      expect(response).to have_http_status(:created)
    end

    it "returns not found for a non-existing employee" do
      post "/api/v1/employees/999999/salaries",
           params: { salary: valid_attributes }

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "GET /api/v1/salaries/:id" do
    it "returns a salary record successfully" do
      salary = employee.salaries.create!(valid_attributes)

      get "/api/v1/salaries/#{salary.id}"

      expect(response).to have_http_status(:ok)

      json = response.parsed_body

      expect(json["data"]).to include(
        "id" => salary.id,
        "employee_id" => employee.id,
        "currency" => "INR"
      )

      expect(json["data"]["monthly_salary"].to_f).to eq(75_000.0)
    end

    it "returns not found for a non-existing salary record" do
      get "/api/v1/salaries/999999"

      expect(response).to have_http_status(:not_found)

      expect(response.parsed_body).to eq(
        "error" => "Salary record not found"
      )
    end
  end
end

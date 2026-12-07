
require "rails_helper"

RSpec.describe Employee, type: :model do
  let(:valid_attributes) do
    {
      employee_code: "EMP001",
      first_name: "John",
      last_name: "Doe",
      email: "john@example.com",
      country: "India",
      department: "Engineering",
      designation: "Software Engineer",
      joining_date: Date.new(2024, 1, 1),
      status: "active"
    }
  end

  subject(:employee) { described_class.new(valid_attributes) }

  describe "validations" do
    it "is valid with valid attributes" do
      expect(employee).to be_valid
    end

    it "requires an employee code" do
      employee.employee_code = nil
      expect(employee).not_to be_valid
    end

    it "requires an email" do
      employee.email = nil
      expect(employee).not_to be_valid
    end

    it "requires a valid email format" do
      employee.email = "invalid-email"
      expect(employee).not_to be_valid
    end

    it "requires a valid status" do
      employee.status = "pending"
      expect(employee).not_to be_valid
    end

    it "does not allow duplicate employee codes" do
      described_class.create!(valid_attributes)

      duplicate = described_class.new(
        valid_attributes.merge(email: "another@example.com")
      )

      expect(duplicate).not_to be_valid
    end

    it "does not allow duplicate emails regardless of case" do
      described_class.create!(valid_attributes)

      duplicate = described_class.new(
        valid_attributes.merge(
          employee_code: "EMP002",
          email: "JOHN@EXAMPLE.COM"
        )
      )

      expect(duplicate).not_to be_valid
    end

    it "normalizes email to lowercase" do
      employee.email = " JOHN@EXAMPLE.COM "
      employee.valid?

      expect(employee.email).to eq("john@example.com")
    end
  end

  describe "associations" do
    it "has many salaries" do
      association = described_class.reflect_on_association(:salaries)
      expect(association.macro).to eq(:has_many)
    end
  end
end


require "rails_helper"

RSpec.describe Salary, type: :model do
  let(:employee) do
    Employee.create!(
      employee_code: "EMP100",
      first_name: "Jane",
      last_name: "Smith",
      email: "jane@example.com",
      country: "India",
      department: "Engineering",
      designation: "Developer",
      joining_date: Date.new(2024, 1, 1),
      status: "active"
    )
  end

  subject(:salary) do
    described_class.new(
      employee: employee,
      monthly_salary: 75_000,
      currency: "INR",
      effective_from: Date.new(2026, 1, 1),
      components: { basic: 50_000, allowances: 25_000 }
    )
  end

  describe "validations" do
    it "is valid with valid attributes" do
      expect(salary).to be_valid
    end

    it "requires a positive monthly salary" do
      salary.monthly_salary = 0
      expect(salary).not_to be_valid
    end

    it "requires a currency code with three uppercase letters" do
      salary.currency = "inr"
      expect(salary).not_to be_valid
    end

    it "requires an effective date" do
      salary.effective_from = nil
      expect(salary).not_to be_valid
    end

    it "requires salary components" do
      salary.components = nil
      expect(salary).not_to be_valid
    end
  end

  describe "associations" do
    it "belongs to an employee" do
      association = described_class.reflect_on_association(:employee)
      expect(association.macro).to eq(:belongs_to)
    end
  end
end


# Salary Management System - Seed Data
# Generates 10,000 employees and their initial salary records.
# Safe to run multiple times.

random = Random.new(20261207)

employee_count = 10_000
batch_size = 1_000

countries = [
  { name: "India", currency: "INR", min_salary: 35_000, max_salary: 180_000 },
  { name: "United States", currency: "USD", min_salary: 3_000, max_salary: 12_000 },
  { name: "United Kingdom", currency: "GBP", min_salary: 2_500, max_salary: 8_000 },
  { name: "Canada", currency: "CAD", min_salary: 3_500, max_salary: 10_000 },
  { name: "Australia", currency: "AUD", min_salary: 4_000, max_salary: 11_000 },
  { name: "Germany", currency: "EUR", min_salary: 3_000, max_salary: 9_000 },
  { name: "Singapore", currency: "SGD", min_salary: 3_500, max_salary: 10_000 },
  { name: "United Arab Emirates", currency: "AED", min_salary: 5_000, max_salary: 18_000 }
]

first_names = %w[
  Aarav Vivaan Aditya Arjun Rahul Rohan Amit
  Priya Ananya Sneha Neha Pooja Aisha Emma
  Oliver Liam Noah James Sophia Isabella
  Lucas Ethan Mia Charlotte Amelia Daniel
]

last_names = %w[
  Sharma Patel Kumar Singh Gupta Verma
  Shah Mehta Joshi Brown Smith Wilson
  Taylor Anderson Thomas Martin Lee
  Clark Lewis Walker Hall Young
]

departments = %w[
  Engineering Human\ Resources Finance Marketing
  Sales Operations Legal IT Customer\ Support
  Product Research Data\ Analytics
]

designations = %w[
  Software\ Engineer Senior\ Software\ Engineer
  Tech\ Lead Engineering\ Manager HR\ Manager
  Accountant Financial\ Analyst Marketing\ Manager
  Sales\ Executive Product\ Manager Data\ Analyst
  QA\ Engineer DevOps\ Engineer Business\ Analyst
]

today = Date.new(2026, 12, 7)
earliest_joining_date = Date.new(2015, 1, 1)

puts "Preparing #{employee_count} employees..."

employee_rows = (1..employee_count).map do |number|
  country = countries[number % countries.length]

  joining_date = earliest_joining_date +
                 random.rand(0..(today - earliest_joining_date).to_i)

  {
    employee_code: format("ACME%05d", number),
    first_name: first_names.sample(random: random),
    last_name: last_names.sample(random: random),
    email: format("employee%05d@acme.example", number),
    country: country[:name],
    department: departments.sample(random: random),
    designation: designations.sample(random: random),
    joining_date: joining_date,
    status: random.rand(1..100) <= 90 ? "active" : "inactive",
    created_at: Time.current,
    updated_at: Time.current
  }
end

# Insert or update employees in batches.
# Employee codes make this operation idempotent.

employee_ids_by_code = {}

employee_rows.each_slice(batch_size) do |batch|
  result = Employee.upsert_all(
    batch,
    unique_by: :index_employees_on_employee_code,
    returning: %w[id employee_code]
  )

  result.rows.each do |id, employee_code|
    employee_ids_by_code[employee_code] = id
  end

  puts "Processed #{employee_ids_by_code.size} employees..."
end

puts "Preparing initial salary records..."

salary_rows = employee_rows.map do |employee|
  country = countries.find do |item|
    item[:name] == employee[:country]
  end

  monthly_salary = random.rand(
    country[:min_salary]..country[:max_salary]
  )

  basic = (monthly_salary * 0.70).round(2)
  housing = (monthly_salary * 0.20).round(2)
  allowances = (monthly_salary - basic - housing).round(2)

  {
    employee_id: employee_ids_by_code.fetch(employee[:employee_code]),
    monthly_salary: monthly_salary,
    currency: country[:currency],
    effective_from: Date.new(2026, 1, 1),
    components: {
      basic: basic,
      housing: housing,
      allowances: allowances
    },
    created_at: Time.current,
    updated_at: Time.current
  }
end

# Insert or update salary records.
# Each employee gets one initial salary record.

salary_rows.each_slice(batch_size) do |batch|
  Salary.upsert_all(
    batch,
    unique_by: :index_salaries_on_employee_and_effective_date
  )
end

seeded_employee_codes = employee_rows.map { |employee| employee[:employee_code] }

seeded_employee_count = Employee.where(
  employee_code: seeded_employee_codes
).count

seeded_salary_count = Salary.joins(:employee).where(
  employees: { employee_code: seeded_employee_codes }
).count

puts "----------------------------------------"
puts "Seed completed successfully!"
puts "Employees: #{seeded_employee_count}"
puts "Salary records: #{seeded_salary_count}"
puts "Countries: #{countries.length}"
puts "----------------------------------------"

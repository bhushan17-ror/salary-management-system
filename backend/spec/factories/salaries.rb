FactoryBot.define do
  factory :salary do
    employee { nil }
    monthly_salary { "9.99" }
    currency { "MyString" }
    effective_from { "2026-12-07" }
    components { "" }
  end
end

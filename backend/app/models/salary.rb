
class Salary < ApplicationRecord
  belongs_to :employee

  validates :monthly_salary, presence: true,
                             numericality: { greater_than: 0 }
  validates :currency, presence: true,
                       format: { with: /\A[A-Z]{3}\z/ }
  validates :effective_from, presence: true,
                             uniqueness: {
                               scope: :employee_id,
                               message: "already has a salary record for this date"
                             }
  validates :components, presence: true
end

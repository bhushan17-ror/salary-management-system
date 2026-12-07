
class Employee < ApplicationRecord
  has_many :salaries, dependent: :restrict_with_error

  validates :employee_code, presence: true, uniqueness: true
  validates :first_name, :last_name, :email, :country,
            :department, :designation, :joining_date, presence: true
  validates :email, uniqueness: { case_sensitive: false },
                    format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :status, inclusion: { in: %w[active inactive] }

  before_validation :normalize_email

  private

  def normalize_email
    self.email = email.to_s.strip.downcase
  end
end

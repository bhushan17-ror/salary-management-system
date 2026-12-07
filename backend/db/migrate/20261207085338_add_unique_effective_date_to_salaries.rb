class AddUniqueEffectiveDateToSalaries < ActiveRecord::Migration[8.1]
  def change
    add_index :salaries, [:employee_id, :effective_from], unique: true,
              name: "index_salaries_on_employee_and_effective_date"
  end
end
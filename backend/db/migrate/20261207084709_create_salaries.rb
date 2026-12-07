
class CreateSalaries < ActiveRecord::Migration[8.1]
  def change
    create_table :salaries do |t|
      t.references :employee, null: false, foreign_key: true
      t.decimal :monthly_salary, precision: 15, scale: 2, null: false
      t.string :currency, null: false, limit: 3
      t.date :effective_from, null: false
      t.jsonb :components, null: false, default: {}

      t.timestamps
    end

    add_index :salaries, [:employee_id, :effective_from]
    add_index :salaries, :currency
  end
end

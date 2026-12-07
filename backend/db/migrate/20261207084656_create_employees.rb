
class CreateEmployees < ActiveRecord::Migration[8.1]
  def change
    create_table :employees do |t|
      t.string :employee_code, null: false
      t.string :first_name, null: false
      t.string :last_name, null: false
      t.string :email, null: false
      t.string :country, null: false
      t.string :department, null: false
      t.string :designation, null: false
      t.date :joining_date, null: false
      t.string :status, null: false, default: "active"

      t.timestamps
    end

    add_index :employees, :employee_code, unique: true
    add_index :employees, "LOWER(email)", unique: true,
              name: "index_employees_on_lower_email"
    add_index :employees, :country
    add_index :employees, :department
    add_index :employees, :status
  end
end

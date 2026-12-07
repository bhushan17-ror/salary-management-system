
module Api
  module V1
    class SalariesController < ApplicationController
      before_action :set_employee, only: [:index, :create]
      before_action :set_salary, only: [:show]

      def index
        salaries = @employee.salaries.order(effective_from: :desc)

        render json: {
          data: salaries.as_json(
            only: salary_attributes
          )
        }, status: :ok
      end

      def create
        salary = @employee.salaries.new(salary_params)

        if salary.save
          render json: {
            data: salary.as_json(
              only: salary_attributes
            )
          }, status: :created
        else
          render json: {
            errors: salary.errors.to_hash
          }, status: :unprocessable_content
        end
      end

      def show
        render json: {
          data: @salary.as_json(
            only: salary_attributes
          )
        }, status: :ok
      end

      private

      def set_employee
        @employee = Employee.find_by(id: params[:employee_id])

        return if @employee

        render json: {
          error: "Employee not found"
        }, status: :not_found
      end

      def set_salary
        @salary = Salary.find_by(id: params[:id])

        return if @salary

        render json: {
          error: "Salary record not found"
        }, status: :not_found
      end

      def salary_params
        params.require(:salary).permit(
          :monthly_salary,
          :currency,
          :effective_from,
          components: {}
        )
      end

      def salary_attributes
        [
          :id,
          :employee_id,
          :monthly_salary,
          :currency,
          :effective_from,
          :components,
          :created_at,
          :updated_at
        ]
      end
    end
  end
end

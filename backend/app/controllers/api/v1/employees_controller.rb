
module Api
  module V1
    class EmployeesController < ApplicationController
      DEFAULT_PER_PAGE = 20
      MAX_PER_PAGE = 100

      before_action :set_employee, only: [:show, :update, :destroy]

      def index
        employees = filtered_employees.order(:employee_code)

        total_count = employees.count
        current_page = page_number
        per_page = page_size

        paginated_employees = employees
          .limit(per_page)
          .offset((current_page - 1) * per_page)

        render json: {
          data: paginated_employees.as_json(
            only: employee_attributes
          ),
          meta: {
            current_page: current_page,
            per_page: per_page,
            total_count: total_count,
            total_pages: (total_count.to_f / per_page).ceil
          }
        }, status: :ok
      end

      def show
        render json: {
          data: @employee.as_json(only: employee_attributes)
        }, status: :ok
      end

      def create
        employee = Employee.new(employee_params)

        if employee.save
          render json: {
            data: employee.as_json(only: employee_attributes)
          }, status: :created
        else
          render json: {
            errors: employee.errors.to_hash
          }, status: :unprocessable_content
        end
      end

      def update
        if @employee.update(employee_params)
          render json: {
            data: @employee.as_json(only: employee_attributes)
          }, status: :ok
        else
          render json: {
            errors: @employee.errors.to_hash
          }, status: :unprocessable_content
        end
      end

      def destroy
        if @employee.destroy
          head :no_content
        else
          render json: {
            errors: @employee.errors.to_hash
          }, status: :conflict
        end
      end

      private

      def set_employee
        @employee = Employee.find_by(id: params[:id])

        return if @employee

        render json: {
          error: "Employee not found"
        }, status: :not_found
      end

      def employee_params
        params.require(:employee).permit(
          :employee_code,
          :first_name,
          :last_name,
          :email,
          :country,
          :department,
          :designation,
          :joining_date,
          :status
        )
      end

      def employee_attributes
        [
          :id,
          :employee_code,
          :first_name,
          :last_name,
          :email,
          :country,
          :department,
          :designation,
          :joining_date,
          :status
        ]
      end

      def filtered_employees
        employees = Employee.all

        if params[:search].present?
          search_term = "%#{Employee.sanitize_sql_like(params[:search].to_s.strip)}%"

          employees = employees.where(
            "first_name ILIKE :term OR last_name ILIKE :term OR email ILIKE :term OR employee_code ILIKE :term",
            term: search_term
          )
        end

        employees = employees.where(country: params[:country]) if params[:country].present?
        employees = employees.where(department: params[:department]) if params[:department].present?
        employees = employees.where(status: params[:status]) if params[:status].present?

        employees
      end

      def page_number
        value = Integer(params[:page], 10)
        value.positive? ? value : 1
      rescue ArgumentError, TypeError
        1
      end

      def page_size
        value = Integer(params[:per_page], 10)
        value.clamp(1, MAX_PER_PAGE)
      rescue ArgumentError, TypeError
        DEFAULT_PER_PAGE
      end
    end
  end
end

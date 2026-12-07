
module Api
  module V1
    class AnalyticsController < ApplicationController
      def employees
        total_count = Employee.count
        active_count = Employee.where(status: "active").count
        inactive_count = Employee.where(status: "inactive").count

        render json: {
          data: {
            total_employees: total_count,
            active_employees: active_count,
            inactive_employees: inactive_count,
            active_percentage: percentage(active_count, total_count),
            inactive_percentage: percentage(inactive_count, total_count)
          }
        }, status: :ok
      end

      def countries
        grouped_employee_analytics(:country, :country)
      end

      def departments
        grouped_employee_analytics(:department, :department)
      end

      def salaries
        latest_salary_ids = Salary
          .where("effective_from <= ?", Date.current)
          .select("DISTINCT ON (employee_id) salaries.id")
          .order(:employee_id, effective_from: :desc, id: :desc)

        salary_data = Salary
          .where(id: latest_salary_ids)
          .group(:currency)
          .order(:currency)
          .pluck(
            :currency,
            Arel.sql("COUNT(*)"),
            Arel.sql("AVG(monthly_salary)"),
            Arel.sql("MIN(monthly_salary)"),
            Arel.sql("MAX(monthly_salary)"),
            Arel.sql("SUM(monthly_salary)")
          )
          .map do |currency, employee_count, average, minimum, maximum, total|
            {
              currency: currency,
              employee_count: employee_count,
              average_monthly_salary: decimal_string(average),
              minimum_monthly_salary: decimal_string(minimum),
              maximum_monthly_salary: decimal_string(maximum),
              total_monthly_payroll: decimal_string(total)
            }
          end

        render json: {
          data: salary_data
        }, status: :ok
      end

      private

      def grouped_employee_analytics(group_column, response_key)
        grouped_counts = Employee
          .group(group_column, :status)
          .count

        records = grouped_counts
          .group_by { |(group_value, _status), _count| group_value }
          .map do |group_value, counts|
            status_counts = counts.to_h do |(_value, status), count|
              [status, count]
            end

            active_count = status_counts.fetch("active", 0)
            inactive_count = status_counts.fetch("inactive", 0)

            {
              response_key => group_value,
              total_employees: active_count + inactive_count,
              active_employees: active_count,
              inactive_employees: inactive_count
            }
          end
          .sort_by { |record| record[response_key] }

        render json: {
          data: records
        }, status: :ok
      end

      def percentage(count, total)
        return 0.0 if total.zero?

        (count.to_f / total * 100).round(2)
      end

      def decimal_string(value)
        value.to_d.round(2).to_s("F")
      end
    end
  end
end

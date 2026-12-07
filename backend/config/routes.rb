
Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      get "analytics/employees", to: "analytics#employees"
      get "analytics/countries", to: "analytics#countries"
      get "analytics/departments", to: "analytics#departments"
      get "analytics/salaries", to: "analytics#salaries"

      resources :employees, only: [:index, :show, :create, :update, :destroy] do
        resources :salaries, only: [:index, :create]
      end

      resources :salaries, only: [:show]
    end
  end

  get "up" => "rails/health#show", as: :rails_health_check
end

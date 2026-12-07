
Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      resources :employees, only: [:index, :show, :create, :update, :destroy] do
        resources :salaries, only: [:index, :create]
      end

      resources :salaries, only: [:show, :update]
    end
  end

  get "up" => "rails/health#show", as: :rails_health_check
end

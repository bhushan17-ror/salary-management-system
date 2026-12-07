
Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      resources :employees, only: [:index, :show, :create]
    end
  end

  get "up" => "rails/health#show", as: :rails_health_check
end

Rails.application.routes.draw do
  ActiveAdmin.routes(self)

  # 어드민 세션용 (브라우저 기반)
  devise_for :users,
    path: 'admin_auth',
    as: 'admin_user',
    controllers: { sessions: 'admin/sessions' },
    skip: [:registrations, :passwords, :confirmations, :unlocks]

  # API용 (JWT 기반)
  devise_for :users,
    path: 'api/v1/users',
    as: 'api_user',
    skip: [:passwords, :confirmations, :unlocks],
    controllers: {
      sessions: 'api/v1/sessions',
      registrations: 'api/v1/registrations'
    }

  post 'api/v1/auth/kakao', to: 'api/v1/oauth#kakao'
  post 'api/v1/auth/kakao/complete', to: 'api/v1/oauth#kakao_complete'
  post 'api/v1/auth/apple', to: 'api/v1/oauth#apple'
  post 'api/v1/webhooks/kakao/account', to: 'api/v1/kakao_webhooks#account'
  post 'api/v1/password/forgot', to: 'api/v1/passwords#forgot'
  post 'api/v1/password/reset', to: 'api/v1/passwords#reset'
  get 'reviews', to: 'api/v1/reviews#all'
  get 'api/v1/me/reviews', to: 'api/v1/reviews#mine'
  get 'api/v1/me/bookmarks', to: 'api/v1/bookmarks#index'
  post 'api/v1/me/avatar', to: 'api/v1/profile#avatar'
  get 'api/v1/me/points', to: 'api/v1/profile#points'
  put 'api/v1/me/bookmarks/:place_id', to: 'api/v1/bookmarks#create'
  delete 'api/v1/me/bookmarks/:place_id', to: 'api/v1/bookmarks#destroy'
  get 'places/:id/details', to: 'api/v1/place_details#show'
  get 'places/:id/checks', to: 'api/v1/place_checks#index'
  post 'places/:id/checks', to: 'api/v1/place_checks#create'

  post 'app_events', to: 'api/v1/app_events#create'
  post 'partner_inquiries', to: 'api/v1/partner_inquiries#create'
  get 'api/v1/event', to: 'api/v1/events#show'
  get 'api/v1/ads', to: 'api/v1/ads#index'
  post 'api/v1/ads/:id/hit', to: 'api/v1/ads#hit'
  get 'api/v1/event_agreement', to: 'api/v1/event_agreements#show'
  post 'api/v1/event_agreement', to: 'api/v1/event_agreements#create'

  scope 'api/v1', controller: 'api/v1/community' do
    get    'community/posts', action: :index
    post   'community/posts', action: :create
    get    'community/posts/:id', action: :show
    patch  'community/posts/:id', action: :update
    delete 'community/posts/:id', action: :destroy
    post   'community/posts/:id/comments', action: :create_comment
    delete 'community/comments/:id', action: :destroy_comment
    put    'community/posts/:id/like', action: :like
    post   'community/posts/:id/vote', action: :vote
    delete 'community/posts/:id/like', action: :unlike
    post   'community/uploads', action: :upload
    post   'community/agreement', action: :agree
    post   'reports', action: :report
    get    'me/blocks', action: :blocks
    put    'me/blocks/:user_id', action: :block
    delete 'me/blocks/:user_id', action: :unblock
  end

  # 조회수 증가
  post 'posts/:slug/view', to: 'posts#view'
  post 'posts/:slug/like', to: 'posts#like'
  post 'posts/:slug/share', to: 'posts#share'

  # 검색어 기록 / 인기 검색어
  post 'search_queries', to: 'search_queries#create'
  get  'popular_searches', to: 'search_queries#index'

  # 어드민 에디터 이미지 업로드 -> R2
  post 'admin/uploads', to: 'admin/uploads#create'

  resources :posts, only: [:index, :show], param: :slug

  resources :places, only: [:index, :show, :update] do
    collection do
      get :markers
      get :subregions
      get :exists
    end
    member do
      post :view
      post :track_event, path: 'events'
    end
    resources :reviews, only: [:index, :create, :update, :destroy], module: 'api/v1'
    resources :suggestions, only: [:create], module: 'api/v1', controller: 'place_suggestions'
  end

  resources :students

  resources :lessons do
    member do
      post :enroll
      delete :unenroll
      get :students
    end
    resources :attendances, only: [:index] do
      collection do
        post :upsert
        post :bulk_upsert
      end
    end
  end

  post 'api/v1/public/students', to: 'api/v1/public_students#create'

  get "up" => "rails/health#show", as: :rails_health_check
end

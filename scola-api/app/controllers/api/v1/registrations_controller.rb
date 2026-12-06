# app/controllers/api/v1/registrations_controller.rb
class Api::V1::RegistrationsController < Devise::RegistrationsController
  respond_to :json
  skip_before_action :verify_authenticity_token
  skip_before_action :authenticate_scope!, only: [:update, :destroy]
  before_action :require_token_user!, only: [:update, :destroy]

  def current_user
    return @current_user if defined?(@current_user)
    @current_user = decode_jwt_user
  end

  def create
    user = User.new(user_params)

    if user.save
      token = Warden::JWTAuth::UserEncoder.new.call(user, :user, nil).first
      render json: {
        status: { code: 200, message: '회원가입 성공' },
        data: {
          user: {
            id: user.id,
            email: user.email,
            nickname: user.name,
            avatar: user.avatar
          },
          token: token
        }
      }, status: :created
    else
      render json: {
        status: { code: 422, message: '회원가입 실패' },
        errors: user.errors.full_messages
      }, status: :unprocessable_entity
    end
  end

  def update
    if current_user.update(user_params)
      render json: {
        status: { code: 200, message: '회원정보 수정 성공' },
        data: {
          user: {
            id: current_user.id,
            email: current_user.email,
            nickname: current_user.name,
            avatar: current_user.avatar
          }
        }
      }
    else
      render json: {
        status: { code: 422, message: '회원정보 수정 실패' },
        errors: current_user.errors.full_messages
      }, status: :unprocessable_entity
    end
  end

  def destroy
    user = current_user
    if user
      user.destroy
      render json: {
        status: { code: 200, message: '회원탈퇴 성공' }
      }
    else
      render json: {
        status: { code: 401, message: '인증 실패' }
      }, status: :unauthorized
    end
  end

  private

  def require_token_user!
    render json: { status: { code: 401, message: '인증 실패' } }, status: :unauthorized unless current_user
  end

  def user_params
    params.require(:user).permit(:email, :password, :password_confirmation, :current_password, :name, :avatar)
  end

  private

  def decode_jwt_user
    header = request.headers['Authorization']&.split(' ', 2)&.last
    return nil unless header

    secret = ENV.fetch('DEVISE_JWT_SECRET_KEY') { Rails.application.credentials.secret_key_base }
    begin
      payload, = JWT.decode(header, secret, true, algorithms: ['HS256'])
      user_id = payload['sub']
      return nil unless user_id
      user = User.find_by(id: user_id)
      return nil unless user
      jti = payload['jti']
      return nil if jti && JwtDenylist.exists?(jti: jti)
      return nil if user.tokens_valid_after && payload['iat'].to_i < user.tokens_valid_after.to_i
      user
    rescue JWT::DecodeError
      nil
    end
  end
end
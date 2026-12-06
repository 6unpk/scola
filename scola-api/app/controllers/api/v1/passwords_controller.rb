module Api
  module V1
    class PasswordsController < BaseController
      SENT = "가입된 이메일이면 비밀번호 재설정 메일을 보냈어요. 메일함을 확인해 주세요.".freeze

      rate_limit to: 5, within: 15.minutes, only: :forgot, by: -> { request.remote_ip },
                 with: -> { render json: { error: "잠시 후 다시 시도해 주세요." }, status: :too_many_requests }

      def forgot
        user = User.find_by(email: params[:email].to_s.strip.downcase)
        if user && !user.email.end_with?("@kakao.scola.kr")
          token = user.send(:set_reset_password_token)
          url = "#{ENV.fetch('WEB_BASE_URL', 'https://scola.kr')}/reset-password?token=#{CGI.escape(token)}"
          PasswordMailer.reset(user, url).deliver_now
          Rails.logger.info("[password reset] #{user.email} #{url}") if ENV["RESEND_API_KEY"].blank?
        end
        render json: { message: SENT }
      rescue StandardError => e
        Rails.logger.error("[password reset] mail failed: #{e.message}")
        render json: { error: "메일을 보내지 못했어요. 잠시 후 다시 시도해 주세요." }, status: :service_unavailable
      end

      def reset
        user = User.reset_password_by_token(
          reset_password_token: params[:token].to_s,
          password: params[:password].to_s,
          password_confirmation: params[:password_confirmation].to_s,
        )
        if user.errors.empty? && user.persisted?
          token = Warden::JWTAuth::UserEncoder.new.call(user, :user, nil).first
          render json: { data: { user: { id: user.id, email: user.email, nickname: user.name, avatar: user.avatar }, token: token } }
        elsif user.errors.key?(:reset_password_token)
          render json: { error: "링크가 만료됐거나 이미 사용됐어요. 비밀번호 찾기를 다시 해 주세요." }, status: :unprocessable_entity
        else
          render json: { error: user.errors.full_messages.join(" ") }, status: :unprocessable_entity
        end
      end
    end
  end
end

module Api
  module V1
    class OauthController < BaseController
      LINK_PURPOSE = :kakao_link

      rate_limit to: 10, within: 10.minutes, only: [:kakao_complete, :apple], by: -> { request.remote_ip },
                 with: -> { render json: { error: "잠시 후 다시 시도해 주세요." }, status: :too_many_requests }

      def kakao
        return render json: { error: "카카오 로그인이 아직 설정되지 않았습니다." }, status: :service_unavailable unless KakaoAuth.configured?
        redirect_uri = params[:redirect_uri].to_s
        return render json: { error: "허용되지 않은 주소입니다." }, status: :unprocessable_entity unless allowed_redirect?(redirect_uri)
        return render json: { error: "인가 코드가 없습니다." }, status: :unprocessable_entity if params[:code].blank?

        profile = KakaoAuth.profile(code: params[:code], redirect_uri: redirect_uri)
        user = existing_user(profile)
        return render_login(user) if user

        if profile[:email].present?
          render_login(create_user(profile))
        else
          link_token = verifier.generate(profile.slice(:uid, :nickname), purpose: LINK_PURPOSE, expires_in: 15.minutes)
          render json: { data: { need_link: true, link_token: link_token, nickname: profile[:nickname] } }
        end
      rescue KakaoAuth::Error => e
        Rails.logger.error("[kakao login] #{e.message} redirect_uri=#{redirect_uri} secret=#{ENV['KAKAO_CLIENT_SECRET'].present?}")
        render json: { error: "카카오 로그인에 실패했습니다. #{e.message}" }, status: :bad_gateway
      end

      def apple
        profile = AppleAuth.profile(params[:identity_token])
        profile[:nickname] = params[:name].to_s.strip.presence
        render_login(existing_user(profile, "apple") || create_user(profile, "apple"))
      rescue AppleAuth::Error => e
        Rails.logger.error("[apple login] #{e.message}")
        render json: { error: "Apple 로그인에 실패했습니다." }, status: :unauthorized
      end

      def kakao_complete
        profile = verifier.verified(params[:link_token].to_s, purpose: LINK_PURPOSE)&.symbolize_keys
        return render json: { error: "카카오 로그인 시간이 지났어요. 다시 시도해 주세요." }, status: :unprocessable_entity unless profile

        if (user = Identity.find_by(provider: "kakao", uid: profile[:uid])&.user)
          return render_login(user)
        end

        if params[:mode] == "new"
          return render_login(create_user(profile))
        end

        user = User.find_by(email: params[:email].to_s.strip.downcase)
        unless user&.valid_password?(params[:password].to_s)
          return render json: { error: "이메일 또는 비밀번호가 맞지 않아요." }, status: :unauthorized
        end
        user.identities.create!(provider: "kakao", uid: profile[:uid])
        render_login(user)
      end

      private

      def verifier
        Rails.application.message_verifier(:kakao_link)
      end

      def render_login(user)
        token = Warden::JWTAuth::UserEncoder.new.call(user, :user, nil).first
        render json: { data: { user: { id: user.id, email: user.email, nickname: user.name, avatar: user.avatar }, token: token } }
      end

      def allowed_redirect?(uri)
        allowed = ENV.fetch("KAKAO_REDIRECT_URIS", "https://scola.kr/auth/kakao/callback,https://www.scola.kr/auth/kakao/callback").split(",").map(&:strip)
        allowed.include?(uri)
      end

      def existing_user(profile, provider = "kakao")
        identity = Identity.find_by(provider: provider, uid: profile[:uid])
        return identity.user if identity
        return if profile[:email].blank?

        user = User.find_by(email: profile[:email].downcase)
        user&.identities&.create!(provider: provider, uid: profile[:uid])
        user
      end

      def create_user(profile, provider = "kakao")
        User.transaction do
          user = User.create!(
            email: profile[:email].presence&.downcase || "#{provider}_#{profile[:uid]}@#{provider}.scola.kr",
            password: SecureRandom.hex(24),
            name: profile[:nickname].presence&.first(20) || "스콜라회원",
          )
          user.identities.create!(provider: provider, uid: profile[:uid])
          user
        end
      end
    end
  end
end

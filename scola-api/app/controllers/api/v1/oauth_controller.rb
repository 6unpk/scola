module Api
  module V1
    class OauthController < BaseController
      def kakao
        return render json: { error: "카카오 로그인이 아직 설정되지 않았습니다." }, status: :service_unavailable unless KakaoAuth.configured?
        redirect_uri = params[:redirect_uri].to_s
        return render json: { error: "허용되지 않은 주소입니다." }, status: :unprocessable_entity unless allowed_redirect?(redirect_uri)
        return render json: { error: "인가 코드가 없습니다." }, status: :unprocessable_entity if params[:code].blank?

        profile = KakaoAuth.profile(code: params[:code], redirect_uri: redirect_uri)
        user = find_or_create_user(profile)
        token = Warden::JWTAuth::UserEncoder.new.call(user, :user, nil).first
        render json: { data: { user: { id: user.id, email: user.email, nickname: user.name, avatar: user.avatar }, token: token } }
      rescue KakaoAuth::Error => e
        render json: { error: "카카오 로그인에 실패했습니다. #{e.message}" }, status: :bad_gateway
      end

      private

      def allowed_redirect?(uri)
        allowed = ENV.fetch("KAKAO_REDIRECT_URIS", "https://scola.kr/auth/kakao/callback,https://www.scola.kr/auth/kakao/callback").split(",").map(&:strip)
        allowed.include?(uri)
      end

      def find_or_create_user(profile)
        identity = Identity.find_by(provider: "kakao", uid: profile[:uid])
        return identity.user if identity

        User.transaction do
          user = profile[:email].present? ? User.find_by(email: profile[:email].downcase) : nil
          user ||= User.create!(
            email: profile[:email].presence&.downcase || "kakao_#{profile[:uid]}@kakao.scola.kr",
            password: SecureRandom.hex(24),
            name: profile[:nickname].presence&.first(20) || "스콜라회원",
          )
          user.identities.create!(provider: "kakao", uid: profile[:uid])
          user
        end
      end
    end
  end
end

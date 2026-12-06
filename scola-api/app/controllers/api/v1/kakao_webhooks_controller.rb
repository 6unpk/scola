module Api
  module V1
    class KakaoWebhooksController < BaseController
      def account
        payload = KakaoSecurityEvent.verify(request.raw_post.to_s.strip)
        KakaoSecurityEvent.handle(payload)
        head :accepted
      rescue KakaoSecurityEvent::Invalid => e
        render json: { err: e.code, description: e.message }, status: :bad_request
      end
    end
  end
end

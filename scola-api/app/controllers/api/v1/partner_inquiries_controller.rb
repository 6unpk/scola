module Api
  module V1
    class PartnerInquiriesController < BaseController
      rate_limit to: 5, within: 10.minutes, by: -> { request.remote_ip },
                 with: -> { render json: { error: "잠시 후 다시 시도해 주세요." }, status: :too_many_requests }

      def create
        return head :no_content if params[:website].present?

        inquiry = PartnerInquiry.new(params.permit(:company, :contact_name, :phone, :email, :message))
        return render json: { error: inquiry.errors.full_messages.first }, status: :unprocessable_entity unless inquiry.save

        begin
          PartnerMailer.inquiry(inquiry).deliver_now
        rescue StandardError => e
          Rails.logger.error("[partner inquiry mail] #{e.message}")
        end
        head :no_content
      end
    end
  end
end

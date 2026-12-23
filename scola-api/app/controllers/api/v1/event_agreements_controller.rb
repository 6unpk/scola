module Api
  module V1
    class EventAgreementsController < BaseController
      rate_limit to: 5, within: 10.minutes, by: -> { request.remote_ip }, only: :create,
                 with: -> { render json: { error: "잠시 후 다시 시도해 주세요." }, status: :too_many_requests }

      before_action :read_invite

      def show
        render json: { data: {
          title: EventAgreement::TITLE,
          terms: EventAgreement::TERMS.map { |head, body| { head: head, body: body } },
          deliveries: EventAgreement::DELIVERIES,
          event: Event.current&.title,
          company: @company
        } }
      end

      def create
        return render json: { error: "동의 항목을 모두 확인해 주세요." }, status: :unprocessable_entity unless params[:agree].to_s == "true"

        agreement = EventAgreement.new(params.permit(:representative, :business_number, :phone, :email, :ticket, :conditions, :delivery, :signature))
        agreement.assign_attributes(company: @company, event: Event.current, place: Place.find_by(id: @place_id), terms: EventAgreement.terms_text, ip: request.remote_ip)
        return render json: { error: agreement.errors.full_messages.first }, status: :unprocessable_entity unless agreement.save

        begin
          PartnerMailer.agreement(agreement).deliver_now
        rescue StandardError => e
          Rails.logger.error("[event agreement mail] #{e.message}")
        end
        render json: { data: { id: agreement.id, signed_at: agreement.created_at } }, status: :created
      end

      private

      def read_invite
        @company, @place_id = params[:name].to_s, params[:place].presence
        valid = @company.present? && ActiveSupport::SecurityUtils.secure_compare(EventAgreement.link_key(@company, @place_id), params[:key].to_s)
        render json: { error: "열 수 없는 링크입니다. 받으신 메일의 링크를 다시 눌러 주세요." }, status: :forbidden unless valid
      end
    end
  end
end

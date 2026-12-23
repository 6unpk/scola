module Api
  module V1
    class AdsController < BaseController
      rate_limit to: 120, within: 1.minute, by: -> { request.remote_ip }, only: :hit, with: -> { head :no_content }

      def index
        render json: { data: Ad.for(params[:keys]).map { |ad| { id: ad.id, place: ad.place } } }
      end

      def hit
        column = { "view" => :views_count, "click" => :clicks_count }[params[:kind]]
        Ad.live.where(id: params[:id]).update_counters(column => 1) if column
        head :no_content
      end
    end
  end
end

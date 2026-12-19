module Api
  module V1
    class AppEventsController < BaseController
      rate_limit to: 10, within: 1.minute, by: -> { request.remote_ip }, with: -> { head :too_many_requests }

      def create
        AppEvent.create(kind: params[:kind].to_s, path: params[:path].to_s.first(200).presence)
        head :no_content
      end
    end
  end
end

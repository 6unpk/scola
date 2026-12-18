module Api
  module V1
    class PlaceChecksController < BaseController
      before_action :set_place

      def index
        render json: { data: PlaceCheck.summary(@place, voter_key) }
      end

      def create
        return render json: { error: "잠시 후 다시 시도해 주세요." }, status: :unprocessable_entity unless voter_key
        check = PlaceCheck.find_or_initialize_by(place_id: @place.id, question: params[:question].to_s, voter_key: voter_key)
        check.assign_attributes(option: params[:option].to_i, user: current_user)
        begin
          return render json: { errors: check.errors.full_messages }, status: :unprocessable_entity unless check.save
        rescue ActiveRecord::RecordNotUnique
        end
        render json: { data: PlaceCheck.summary(@place, voter_key) }
      end

      private

      def set_place
        @place = Place.find_by(id: params[:id])
        render json: { error: "장소를 찾을 수 없습니다." }, status: :not_found unless @place
      end
    end
  end
end

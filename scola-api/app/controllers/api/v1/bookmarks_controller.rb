module Api
  module V1
    class BookmarksController < BaseController
      before_action :authenticate_user!

      def index
        bookmarks = current_user.bookmarks.includes(:place).order(created_at: :desc)
        render json: {
          data: bookmarks.map(&:place)
        }
      end

      def create
        place = Place.find_by(id: params[:place_id])
        return render json: { error: '장소를 찾을 수 없습니다.' }, status: :not_found unless place

        current_user.bookmarks.find_or_create_by!(place: place)
        render json: { bookmarked: true }
      rescue ActiveRecord::RecordNotUnique
        render json: { bookmarked: true }
      end

      def destroy
        current_user.bookmarks.where(place_id: params[:place_id]).delete_all
        render json: { bookmarked: false }
      end
    end
  end
end

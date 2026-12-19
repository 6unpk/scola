module Api
  module V1
    class PlaceDetailsController < BaseController
      before_action :authenticate_user!

      def show
        place = Place.find_by(id: params[:id])
        return render json: { error: '장소를 찾을 수 없습니다.' }, status: :not_found unless place

        render json: { data: place.slice(*Place::MEMBER_FIELDS).merge(bookmarked: current_user.bookmarks.exists?(place_id: place.id), layout: place.layout, tips: place.visit_tips, tips_posts: place.blog_notes["relevant_posts"]) }
      end
    end
  end
end

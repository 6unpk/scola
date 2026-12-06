module Api
  module V1
    class ProfileController < BaseController
      IMAGE_TYPES = %w[image/jpeg image/png image/webp].freeze

      before_action :authenticate_user!

      def points
        events = current_user.point_events.order(created_at: :desc).limit(30)
        render json: {
          data: Points.level_info(current_user.points).merge(
            levels: Points::LEVELS.map.with_index(1) { |(min, name), i| { level: i, name: name, min: min } },
            rules: Points::RULES.map { |kind, r| { kind: kind, label: PointEvent::LABELS[kind], points: r[:points], daily: r[:daily], daily_points: r[:daily_points] } },
            history: events.map { |e| { kind: e.kind, label: PointEvent::LABELS[e.kind], points: e.points, created_at: e.created_at } },
          ),
        }
      end

      def avatar
        file = params[:file]
        return render json: { error: "사진이 없습니다." }, status: :bad_request unless file.respond_to?(:tempfile)
        return render json: { error: "JPG, PNG, WEBP 사진만 올릴 수 있습니다." }, status: :unprocessable_entity unless IMAGE_TYPES.include?(file.content_type)
        return render json: { error: "사진은 5MB 이하만 올릴 수 있습니다." }, status: :unprocessable_entity if file.size > 5.megabytes
        return render json: { error: "사진 저장소가 설정되지 않았습니다." }, status: :service_unavailable unless R2Uploader.configured?

        url = R2Uploader.upload(file.tempfile, key: "avatars/u#{current_user.id}-#{SecureRandom.hex(6)}.jpg", content_type: file.content_type)
        current_user.update!(avatar: url)
        render json: { data: { user: { id: current_user.id, email: current_user.email, nickname: current_user.name, avatar: current_user.avatar } } }
      end
    end
  end
end

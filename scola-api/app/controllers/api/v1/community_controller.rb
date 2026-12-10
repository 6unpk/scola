module Api
  module V1
    class CommunityController < BaseController
      PER = 20
      IMAGE_TYPES = { "image/jpeg" => ".jpg", "image/png" => ".png", "image/webp" => ".webp" }.freeze
      MAX_IMAGE_BYTES = 8.megabytes

      before_action :authenticate_user!, except: [:index, :show, :vote]
      before_action :require_writer!, only: [:create, :update, :create_comment, :upload]

      rate_limit to: 5, within: 1.minute, only: :create, by: -> { current_user&.id || request.remote_ip }, with: -> { too_many }
      rate_limit to: 15, within: 1.minute, only: :create_comment, by: -> { current_user&.id || request.remote_ip }, with: -> { too_many }
      rate_limit to: 20, within: 1.minute, only: :vote, by: -> { request.remote_ip }, with: -> { too_many }
      rate_limit to: 20, within: 1.minute, only: :upload, by: -> { current_user&.id || request.remote_ip }, with: -> { too_many }

      def index
        scope = without_blocked(Review.visible.includes(:user, :place).order(id: :desc))
        cats = Array(params[:category]) & Review::CATEGORIES
        scope = scope.where(category: cats) if cats.any?
        if params[:q].present?
          q = "%#{ActiveRecord::Base.sanitize_sql_like(params[:q].to_s.strip)}%"
          scope = scope.left_joins(:place).where("reviews.body ILIKE :q OR places.name ILIKE :q", q: q)
        end
        return render_page(scope) if params[:page].present?
        scope = scope.where("reviews.id < ?", params[:before].to_i) if params[:before].present?
        posts = scope.limit(PER + 1).to_a
        next_before = posts.size > PER ? posts[PER - 1].id : nil
        posts = posts.first(PER)
        liked = liked_ids(posts.map(&:id))
        render json: { data: posts.map { |r| post_json(r, liked) }, meta: { next_before: next_before } }
      end

      def show
        post = without_blocked(Review.visible.includes(:user, :place)).find_by(id: params[:id])
        return not_found unless post
        Review.update_counters(post.id, views_count: 1)
        post.views_count += 1
        comments = post.comments.visible.includes(:user).order(:id)
        comments = comments.where.not(user_id: blocked_ids) if blocked_ids.any?
        render json: { data: post_json(post, liked_ids([post.id])).merge(comments: comments.map { |c| comment_json(c) }) }
      end

      def create
        attrs = params.require(:post).permit(:category, :body, :rating, :place_id, tags: [], images: [])
        return render json: { errors: ["투표 글은 운영자만 올릴 수 있습니다"] }, status: :unprocessable_entity if attrs[:category] == "poll"
        post = current_user.reviews.build(attrs.except(:place_id))
        post.place = Place.find_by(id: attrs[:place_id]) if attrs[:place_id].present?
        unless post.visit?
          post.rating = nil
          post.tags = []
        end
        if post.save
          render json: { data: post_json(post, []) }, status: :created
        else
          render json: { errors: post.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def update
        post = current_user.reviews.find_by(id: params[:id])
        return not_found unless post
        attrs = params.require(:post).permit(:body, :rating, :place_id, tags: [], images: [])
        post.assign_attributes(attrs.except(:place_id))
        post.place = Place.find_by(id: attrs[:place_id]) if attrs.key?(:place_id)
        unless post.visit?
          post.rating = nil
          post.tags = []
        end
        if post.save
          render json: { data: post_json(post, liked_ids([post.id])) }
        else
          render json: { errors: post.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def destroy
        post = current_user.reviews.find_by(id: params[:id])
        return not_found unless post
        post.destroy
        head :no_content
      end

      def create_comment
        post = Review.visible.find_by(id: params[:id])
        return not_found unless post
        comment = post.comments.build(user: current_user, body: params.dig(:comment, :body))
        if comment.save
          render json: { data: comment_json(comment) }, status: :created
        else
          render json: { errors: comment.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def destroy_comment
        comment = current_user.review_comments.find_by(id: params[:id])
        return not_found unless comment
        comment.destroy
        head :no_content
      end

      def like
        post = Review.visible.find_by(id: params[:id])
        return not_found unless post
        begin
          ReviewLike.find_or_create_by!(review: post, user: current_user)
        rescue ActiveRecord::RecordNotUnique
        end
        render json: { liked: true, likes_count: post.reload.likes_count }
      end

      def unlike
        post = Review.find_by(id: params[:id])
        return not_found unless post
        current_user.review_likes.where(review: post).destroy_all
        render json: { liked: false, likes_count: post.reload.likes_count }
      end

      def vote
        post = Review.visible.find_by(id: params[:id], category: "poll")
        return not_found unless post
        return render json: { error: "잠시 후 다시 시도해 주세요." }, status: :unprocessable_entity unless voter_key
        begin
          vote = post.poll_votes.create(option: params[:option].to_i, voter_key: voter_key, user: current_user)
          return render json: { errors: vote.errors.full_messages }, status: :unprocessable_entity if vote.errors.any?
        rescue ActiveRecord::RecordNotUnique
        end
        render json: { data: poll_json(post) }
      end

      def upload
        file = params[:file]
        return render json: { error: "사진이 없습니다." }, status: :bad_request unless file.respond_to?(:tempfile)
        ext = IMAGE_TYPES[file.content_type]
        return render json: { error: "JPG, PNG, WEBP 사진만 올릴 수 있습니다." }, status: :unprocessable_entity unless ext
        return render json: { error: "사진은 8MB 이하만 올릴 수 있습니다." }, status: :unprocessable_entity if file.size > MAX_IMAGE_BYTES
        return render json: { error: "사진 저장소가 설정되지 않았습니다." }, status: :service_unavailable unless R2Uploader.configured?
        url = R2Uploader.upload(file.tempfile, key: "community/#{SecureRandom.hex(12)}#{ext}", content_type: file.content_type)
        render json: { url: url }
      end

      def agree
        current_user.update!(community_agreed_at: Time.current) unless current_user.community_agreed_at
        render json: { agreed: true }
      end

      def report
        target_type = { "post" => "Review", "comment" => "ReviewComment" }[params[:target_type]]
        target = target_type&.constantize&.find_by(id: params[:target_id])
        return not_found unless target
        begin
          Report.find_or_create_by!(user: current_user, target: target) { |r| r.reason = params[:reason].to_s.first(200) }
        rescue ActiveRecord::RecordNotUnique
        end
        render json: { reported: true }
      end

      def blocks
        users = User.where(id: blocked_ids).pluck(:id, :name)
        render json: { data: users.map { |id, name| { id: id, nickname: name } } }
      end

      def block
        target = User.find_by(id: params[:user_id])
        return not_found unless target
        return render json: { error: "자기 자신은 차단할 수 없습니다." }, status: :unprocessable_entity if target == current_user
        begin
          current_user.blocks.find_or_create_by!(blocked_user: target)
        rescue ActiveRecord::RecordNotUnique
        end
        render json: { blocked: true }
      end

      def unblock
        current_user.blocks.where(blocked_user_id: params[:user_id]).delete_all
        render json: { blocked: false }
      end

      private

      def render_page(scope)
        page = scope.page(params[:page]).per(PER)
        liked = liked_ids(page.map(&:id))
        render json: {
          data: page.map { |r| post_json(r, liked) },
          meta: { total: page.total_count, total_pages: page.total_pages, page: page.current_page, per: PER },
        }
      end

      def require_writer!
        if current_user.banned?
          render json: { error: "커뮤니티 이용이 제한된 계정입니다.", code: "banned" }, status: :forbidden
        elsif current_user.community_agreed_at.nil?
          render json: { error: "커뮤니티 이용 규칙에 동의해 주세요.", code: "agreement_required" }, status: :forbidden
        end
      end

      def too_many
        render json: { error: "잠시 후 다시 시도해 주세요." }, status: :too_many_requests
      end

      def not_found
        render json: { error: "글을 찾을 수 없습니다." }, status: :not_found
      end

      def blocked_ids
        @blocked_ids ||= current_user ? current_user.blocked_user_ids : []
      end

      def without_blocked(scope)
        return scope if blocked_ids.empty?
        scope.where("reviews.user_id IS NULL OR reviews.user_id NOT IN (?)", blocked_ids)
      end

      def liked_ids(ids)
        return [] unless current_user && ids.any?
        current_user.review_likes.where(review_id: ids).pluck(:review_id)
      end

      def voter_key
        return "u#{current_user.id}" if current_user
        guest = request.headers["X-Voter"].to_s
        "g#{guest}" if guest.match?(/\A[\w-]{16,64}\z/)
      end

      def poll_json(r)
        counts = r.poll_votes.group(:option).count
        {
          options: r.poll_options,
          counts: r.poll_options.each_index.map { |i| counts[i] || 0 },
          total: counts.values.sum,
          my_vote: voter_key && r.poll_votes.find_by(voter_key: voter_key)&.option,
        }
      end

      def post_json(r, liked)
        {
          id: r.id,
          category: r.category,
          body: r.body,
          rating: r.rating,
          tags: r.tags || [],
          images: r.images,
          created_at: r.created_at,
          likes_count: r.likes_count,
          comments_count: r.comments_count,
          views_count: r.views_count,
          poll: r.poll? ? poll_json(r) : nil,
          liked: liked.include?(r.id),
          mine: current_user.present? && r.user_id == current_user.id,
          author: { id: r.user_id, nickname: r.display_name, avatar: r.user&.avatar, level: r.user&.level },
          place: r.place && {
            id: r.place.id,
            name: r.place.name,
            thumbnail: r.place.thumbnail,
            address: r.place.road_address.presence || r.place.address,
          },
        }
      end

      def comment_json(c)
        {
          id: c.id,
          body: c.body,
          created_at: c.created_at,
          mine: current_user.present? && c.user_id == current_user.id,
          author: { id: c.user_id, nickname: c.user.name, avatar: c.user.avatar, level: c.user.level },
        }
      end
    end
  end
end

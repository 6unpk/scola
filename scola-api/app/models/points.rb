module Points
  RULES = {
    "visit_post" => { points: 30, daily: 3 },
    "photo_bonus" => { points: 20 },
    "post" => { points: 10, daily: 3 },
    "comment" => { points: 3, daily: 10 },
    "first_answer" => { points: 5 },
    "like_received" => { points: 2, daily_points: 50 },
  }.freeze
  MIN_BODY = 20

  LEVELS = [
    [0, "냉탕 입문"], [50, "온탕 단골"], [200, "열탕 마니아"],
    [600, "한증막 고수"], [1500, "사우나 장인"], [4000, "토토노우 마스터"],
  ].freeze

  def self.level_for(points)
    LEVELS.rindex { |min, _| points.to_i >= min } + 1
  end

  def self.level_info(points)
    n = level_for(points)
    next_min = LEVELS[n]&.first
    { level: n, name: LEVELS[n - 1][1], points: points.to_i, next_at: next_min,
      current_min: LEVELS[n - 1][0] }
  end

  def self.award(user, kind, source, at: Time.current)
    return unless user
    rule = RULES.fetch(kind)
    today = user.point_events.where(kind: kind, created_at: at.beginning_of_day..at.end_of_day)
    return if rule[:daily] && today.count >= rule[:daily]
    points = rule[:points]
    if rule[:daily_points]
      room = rule[:daily_points] - today.sum(:points)
      return if room <= 0
      points = [points, room].min
    end
    user.point_events.create!(kind: kind, points: points, source: source, created_at: at)
    refresh(user)
  rescue ActiveRecord::RecordNotUnique, ActiveRecord::RecordInvalid
    nil
  end

  def self.revoke(source, kinds: nil)
    scope = PointEvent.where(source: source)
    scope = scope.where(kind: kinds) if kinds
    user_ids = scope.distinct.pluck(:user_id)
    scope.delete_all
    User.where(id: user_ids).find_each { |u| refresh(u) }
  end

  def self.revoke_post_tree(review)
    revoke(review)
    { "ReviewComment" => review.comments.ids, "ReviewLike" => review.likes.ids }.each do |type, ids|
      next if ids.empty?
      scope = PointEvent.where(source_type: type, source_id: ids)
      user_ids = scope.distinct.pluck(:user_id)
      scope.delete_all
      User.where(id: user_ids).find_each { |u| refresh(u) }
    end
  end

  def self.backfill!
    PointEvent.delete_all
    Review.visible.where.not(user_id: nil).order(:created_at).find_each { |r| on_post_created(r, at: r.created_at) }
    ReviewComment.visible.joins(:review).merge(Review.visible).order(:created_at).find_each { |c| on_comment_created(c, at: c.created_at) }
    ReviewLike.joins(:review).merge(Review.visible).order(:created_at).find_each { |l| on_like_created(l, at: l.created_at) }
    User.find_each { |u| refresh(u) }
  end

  def self.refresh(user)
    user.update_columns(points: user.point_events.sum(:points))
  end

  def self.on_post_created(review, at: Time.current)
    return unless review.user && review.body.to_s.strip.length >= MIN_BODY
    if review.visit?
      award(review.user, "visit_post", review, at: at)
      award(review.user, "photo_bonus", review, at: at) if review.images.present? && review.user.point_events.exists?(kind: "visit_post", source: review)
    else
      award(review.user, "post", review, at: at)
    end
  end

  def self.on_comment_created(comment, at: Time.current)
    award(comment.user, "comment", comment, at: at)
    post = comment.review
    return unless post.category == "question" && post.user_id && post.user_id != comment.user_id
    first = post.comments.where.not(user_id: post.user_id).order(:id).first
    award(comment.user, "first_answer", comment, at: at) if first&.id == comment.id
  end

  def self.on_like_created(like, at: Time.current)
    author = like.review.user
    return if author.nil? || author.id == like.user_id
    award(author, "like_received", like, at: at)
  end
end

class Review < ApplicationRecord
  CATEGORY_LABELS = { "visit" => "다녀왔어요", "question" => "질문", "free" => "자유게시판", "poll" => "투표" }.freeze
  CATEGORIES = CATEGORY_LABELS.keys.freeze
  MAX_IMAGES = 4
  BANNED_WORDS = /씨발|시발|ㅅㅂ|병신|ㅂㅅ|좆|개새끼|니애미|느금마|섹스|야동|몰카|자지|보지|창녀|걸레년/

  belongs_to :user, optional: true
  belongs_to :place, optional: true
  has_many :comments, class_name: "ReviewComment", dependent: :delete_all
  has_many :likes, class_name: "ReviewLike", dependent: :delete_all
  has_many :reports, as: :target, dependent: :delete_all
  has_many :poll_votes, dependent: :delete_all

  scope :visit, -> { where(category: "visit") }
  scope :visible, -> { where(hidden_at: nil) }

  def self.ransackable_attributes(_auth_object = nil)
    %w[author_name body category created_at hidden_at id place_id rating user_id visited_at]
  end

  def self.ransackable_associations(_auth_object = nil)
    []
  end

  QUICK_TAGS = ['깨끗해요', '뜨끈해요', '시설 좋아요', '친절해요', '가성비 좋아요', '주차 편해요', '세신 잘해요', '넓어요', '조용해요', '붐벼요'].freeze

  validates :body, length: { maximum: 1000 }
  validates :category, inclusion: { in: CATEGORIES }
  validates :place, presence: true, if: :visit?
  validates :rating, presence: true, inclusion: { in: 1..5 }, if: :visit?
  validates :body, presence: true, unless: :visit?
  validates :body, format: { without: BANNED_WORDS, message: '부적절한 표현이 포함되어 있습니다' }, allow_blank: true
  validates :poll_options, length: { in: 2..4, message: "는 2-4개여야 합니다" }, if: :poll?
  validate :images_allowed
  validate :tags_allowed
  # 회원은 장소당 1개. 게스트(user_id nil)는 uniqueness 미적용.
  validates :user_id, uniqueness: { scope: :place_id, message: '이미 후기를 작성했습니다' }, if: -> { user_id.present? && visit? }
  # 게스트는 닉네임 필수 + 링크 차단(드라이브바이 스팸 최소 방어)
  # ponytail: rate-limit/captcha 없음. 스팸 심해지면 그때 추가.
  validates :author_name, presence: true, length: { maximum: 20 }, if: -> { user_id.nil? }
  validates :body, format: { without: %r{https?://|www\.}i, message: '링크는 포함할 수 없습니다' }, allow_blank: true, if: -> { user_id.nil? }

  after_save    :refresh_place_rating
  after_create_commit { Points.on_post_created(self) }
  before_destroy { Points.revoke_post_tree(self) }
  after_destroy :refresh_place_rating

  def visit?
    category == "visit"
  end

  def poll?
    category == "poll"
  end

  def hide!
    update_columns(hidden_at: Time.current)
    Points.revoke_post_tree(self)
    refresh_place_rating
  end

  def display_name
    user&.name || author_name
  end

  private

  def images_allowed
    return if images.blank?
    errors.add(:images, "는 #{MAX_IMAGES}장까지 올릴 수 있습니다") if images.size > MAX_IMAGES
    base = "#{ENV['R2_PUBLIC_BASE'].to_s.chomp('/')}/community/"
    errors.add(:images, "주소가 올바르지 않습니다") unless images.all? { |u| u.is_a?(String) && u.start_with?(base) }
  end

  def tags_allowed
    extra = (tags || []) - QUICK_TAGS
    errors.add(:tags, "허용되지 않은 태그: #{extra.join(', ')}") if extra.any?
  end

  # 회원 후기 평균을 장소의 rating/review_count 컬럼에 반영.
  # 후기가 하나도 없으면 rating은 null로 되돌려 카드가 네이버 방문자 수로 폴백하도록 함.
  def refresh_place_rating
    return unless place && visit?
    scope = place.reviews.visit.visible
    avg   = scope.average(:rating)
    place.update_columns(
      rating: avg&.round(1),
      review_count: scope.count
    )
  end
end

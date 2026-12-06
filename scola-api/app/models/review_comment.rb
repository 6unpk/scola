class ReviewComment < ApplicationRecord
  belongs_to :review, counter_cache: :comments_count
  belongs_to :user
  has_many :reports, as: :target, dependent: :delete_all

  after_create_commit { Points.on_comment_created(self) }
  before_destroy { Points.revoke(self) }

  scope :visible, -> { where(hidden_at: nil) }

  validates :body, presence: true, length: { maximum: 500 }
  validates :body, format: { without: Review::BANNED_WORDS, message: '부적절한 표현이 포함되어 있습니다' }

  def hide!
    update_columns(hidden_at: Time.current)
    Points.revoke(self)
  end

  def self.ransackable_attributes(_auth_object = nil)
    %w[body created_at hidden_at id review_id user_id]
  end

  def self.ransackable_associations(_auth_object = nil)
    []
  end
end

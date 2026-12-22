class Event < ApplicationRecord
  KINDS = %w[visit_post photo_bonus].freeze

  has_many :prizes, class_name: "EventPrize", dependent: :destroy
  accepts_nested_attributes_for :prizes, allow_destroy: true

  validates :title, :starts_at, :ends_at, presence: true
  validates :round, presence: true, uniqueness: true
  validates :winners, numericality: { greater_than: 0 }
  validate { errors.add(:ends_at, "종료일이 시작일보다 빠릅니다") if starts_at && ends_at && ends_at <= starts_at }

  def self.current
    where(published: true).order(starts_at: :desc).first
  end

  def ranking
    PointEvent.joins(:user).where(kind: KINDS, created_at: starts_at..ends_at, users: { admin: false })
              .group(:user_id).pluck(:user_id, Arel.sql("SUM(point_events.points)"), Arel.sql("MAX(point_events.created_at)"))
              .sort_by { |_, points, last_at| [-points, last_at] }
  end

  def self.ransackable_attributes(_auth_object = nil)
    %w[id round title starts_at ends_at published]
  end

  def self.ransackable_associations(_auth_object = nil)
    []
  end
end

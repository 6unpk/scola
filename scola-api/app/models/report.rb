class Report < ApplicationRecord
  AUTO_HIDE_COUNT = 3
  TARGETS = %w[Review ReviewComment].freeze

  belongs_to :user
  belongs_to :target, polymorphic: true

  validates :target_type, inclusion: { in: TARGETS }
  validates :reason, length: { maximum: 200 }

  scope :open, -> { where(resolved_at: nil) }

  after_create_commit :auto_hide

  def self.ransackable_attributes(_auth_object = nil)
    %w[created_at id reason resolved_at target_id target_type user_id]
  end

  def self.ransackable_associations(_auth_object = nil)
    []
  end

  private

  def auto_hide
    return if target.hidden_at
    target.hide! if Report.where(target: target).count >= AUTO_HIDE_COUNT
  end
end

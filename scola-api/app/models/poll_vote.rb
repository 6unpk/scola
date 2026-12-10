class PollVote < ApplicationRecord
  belongs_to :review
  belongs_to :user, optional: true

  validates :option, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validate :option_exists

  private

  def option_exists
    errors.add(:option, "가 올바르지 않습니다") if review && option.to_i >= review.poll_options.size
  end
end

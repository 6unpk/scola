class ReviewLike < ApplicationRecord
  belongs_to :review, counter_cache: :likes_count
  belongs_to :user

  after_create_commit { Points.on_like_created(self) }
  before_destroy { Points.revoke(self) }
end

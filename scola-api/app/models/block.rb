class Block < ApplicationRecord
  belongs_to :user
  belongs_to :blocked_user, class_name: "User"

  validate { errors.add(:blocked_user, "자기 자신은 차단할 수 없습니다") if user_id == blocked_user_id }
end

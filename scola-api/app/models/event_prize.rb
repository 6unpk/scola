class EventPrize < ApplicationRecord
  belongs_to :event
  belongs_to :place, optional: true

  validates :label, presence: true
  validate { errors.add(:place_id, "에 해당하는 장소가 없습니다. scola.kr/place/ 뒤의 숫자를 넣어 주세요.") unless place }
end

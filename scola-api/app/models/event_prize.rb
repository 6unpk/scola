class EventPrize < ApplicationRecord
  belongs_to :event
  belongs_to :place

  validates :label, presence: true
end

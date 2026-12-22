class PartnerInquiry < ApplicationRecord
  STATUSES = { "new" => "신규", "contacted" => "연락함", "done" => "완료" }.freeze

  validates :company, presence: true, length: { maximum: 60 }
  validates :contact_name, :phone, length: { maximum: 30 }
  validates :email, length: { maximum: 100 }, format: { with: URI::MailTo::EMAIL_REGEXP }, allow_blank: true
  validates :message, length: { maximum: 2000 }
  validates :status, inclusion: { in: STATUSES.keys }
  validate { errors.add(:base, "전화번호나 이메일 중 하나는 적어 주세요.") if phone.blank? && email.blank? }

  def self.ransackable_attributes(_auth_object = nil)
    %w[id company contact_name phone email status created_at]
  end

  def self.ransackable_associations(_auth_object = nil)
    []
  end
end

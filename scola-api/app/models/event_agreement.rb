class EventAgreement < ApplicationRecord
  TITLE = "스콜라 후기 이벤트 참여 동의서".freeze
  TERMS = [
    ["참여 내용", "업장은 스콜라(운영: 아온미디어)가 진행하는 후기 이벤트에 이용권을 제공하는 업장으로 참여합니다."],
    ["이용권 제공", "업장은 아래에 적은 이용권을 무상으로 제공합니다. 평일 한정 등 사용 조건은 업장이 아래에 적은 대로 따릅니다."],
    ["스콜라가 하는 일", "이벤트 페이지에 업장을 소개하고, 당첨자가 방문한 뒤 쓴 후기를 업장 페이지에 게시합니다. 이벤트가 끝나면 업장 페이지의 조회수와 전화, 길찾기 연결 수를 정리해 알려 드립니다."],
    ["비용", "업장이 스콜라에 내는 비용은 없습니다."],
    ["업장 정보 사용", "스콜라는 이벤트 안내를 위해 업장명, 주소, 공개된 사진을 이벤트 페이지와 안내 게시물에 쓸 수 있습니다."],
    ["참여 철회", "업장은 당첨자 발표 전까지 언제든 참여를 철회할 수 있습니다. 발표 뒤에는 이미 당첨자에게 안내된 이용권은 쓸 수 있게 해 주셔야 합니다."],
    ["개인정보", "대표자 이름, 연락처, 이메일, 서명은 이벤트 진행과 연락에만 쓰고, 이벤트가 끝난 뒤 1년간 보관한 다음 지웁니다."]
  ].freeze
  DELIVERIES = %w[지류 문자 현장확인].freeze
  SIGNATURE_FORMAT = %r{\Adata:image/png;base64,[A-Za-z0-9+/=]+\z}

  belongs_to :event, optional: true
  belongs_to :place, optional: true

  validates :company, presence: true, length: { maximum: 60 }
  validates :representative, presence: true, length: { maximum: 30 }
  validates :phone, presence: true, length: { maximum: 30 }
  validates :business_number, length: { maximum: 20 }
  validates :email, length: { maximum: 100 }, format: { with: URI::MailTo::EMAIL_REGEXP }, allow_blank: true
  validates :ticket, presence: true, length: { maximum: 60 }
  validates :conditions, length: { maximum: 500 }
  validates :delivery, inclusion: { in: DELIVERIES }, allow_blank: true
  validates :signature, format: { with: SIGNATURE_FORMAT, message: "을 다시 해 주세요." }, length: { maximum: 400_000 }
  validates :terms, presence: true

  def self.link_key(company, place_id = nil)
    Digest::SHA256.hexdigest("scola-event-apply|#{company}|#{place_id}")[0, 16]
  end

  def self.link(company, place_id = nil)
    "https://scola.kr/event/apply?#{{ name: company, place: place_id, key: link_key(company, place_id) }.compact.to_query}"
  end

  def self.terms_text
    TERMS.each_with_index.map { |(head, body), i| "#{i + 1}. #{head}\n#{body}" }.join("\n\n")
  end

  def self.ransackable_attributes(_auth_object = nil)
    %w[id company representative phone email created_at event_id]
  end

  def self.ransackable_associations(_auth_object = nil)
    []
  end
end

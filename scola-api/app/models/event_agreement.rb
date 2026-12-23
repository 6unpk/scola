class EventAgreement < ApplicationRecord
  TITLE = "스콜라 후기 이벤트 참여 동의서".freeze
  PREAMBLE = "아온미디어(이하 \"스콜라\")와 아래 서명한 업장(이하 \"업장\")은 스콜라가 운영하는 사우나, 찜질방 정보 서비스 scola.kr 에서 진행하는 후기 이벤트(이하 \"이벤트\")의 참여에 관하여 다음과 같이 합의합니다.".freeze
  TERMS = [
    ["목적", "본 동의서는 업장이 이벤트에 이용권 제공 업장으로 참여함에 있어 스콜라와 업장 사이의 권리와 의무를 정하는 것을 목적으로 합니다."],
    ["이벤트의 내용", "① 이벤트는 스콜라 이용자가 직접 방문한 사우나, 찜질방의 이용 후기를 작성하면 점수를 부여하고, 이벤트 기간 종료 시점에 점수가 높은 이용자(이하 \"당첨자\")에게 참여 업장의 이용권을 제공하는 방식으로 진행합니다.\n② 이벤트 기간, 당첨 인원 등 세부 사항은 스콜라 이벤트 페이지에 게시한 내용에 따릅니다."],
    ["이용권의 제공", "① 업장은 입장권 1장(이하 \"이용권\")을 스콜라를 통하여 당첨자에게 무상으로 제공합니다.\n② 이용권의 유효기간과 당첨자에 대한 전달 방법은 스콜라가 정하여 업장에 사전에 안내하며, 업장은 이에 따라 이용권의 사용을 보장합니다.\n③ 업장은 당첨자가 이용권을 사용할 때 일반 이용객과 동일한 수준의 서비스를 제공합니다."],
    ["스콜라의 의무", "① 스콜라는 이벤트 페이지에 업장의 상호와 소개를 게시합니다.\n② 스콜라는 당첨자가 업장을 방문한 뒤 작성한 후기를 해당 업장의 스콜라 페이지에 게시합니다.\n③ 스콜라는 이벤트 종료 후 업장 페이지의 조회 수와 전화, 길찾기 연결 수를 정리하여 업장에 안내합니다.\n④ 스콜라는 당첨자 선정과 이용권 전달 과정을 성실히 관리합니다."],
    ["비용", "업장은 이벤트 참여와 관련하여 스콜라에 어떠한 비용도 지급하지 아니하며, 스콜라 또한 업장에 이용권 대금을 지급하지 아니합니다."],
    ["업장 정보의 사용", "스콜라는 이벤트의 안내와 홍보를 위하여 업장의 상호, 주소, 공개된 사진을 스콜라 웹사이트, 앱, 공식 소셜 채널에 사용할 수 있습니다. 업장이 특정 자료의 사용 중단을 요청하는 경우 스콜라는 지체 없이 이에 따릅니다."],
    ["후기의 게시", "① 당첨자가 작성하는 후기는 작성자 본인의 실제 이용 경험에 따른 의견이며, 스콜라와 업장은 후기의 내용이나 평가에 관여하지 아니합니다.\n② 당첨자의 후기에는 이용권을 제공받았다는 사실을 표시합니다.\n③ 후기에 사실과 다른 내용, 비방, 타인의 권리를 침해하는 내용이 포함된 경우 업장은 스콜라에 조치를 요청할 수 있으며, 스콜라는 운영 정책에 따라 이를 검토합니다."],
    ["이벤트의 변경과 중단", "스콜라는 부득이한 사정이 있는 경우 이벤트의 일정을 변경하거나 이벤트를 중단할 수 있으며, 이 경우 업장에 미리 알립니다. 이벤트가 중단된 경우 업장은 이용권을 제공할 의무를 지지 아니합니다."],
    ["참여의 철회", "① 업장은 당첨자 발표 전까지 스콜라에 통지함으로써 참여를 철회할 수 있습니다.\n② 당첨자 발표 이후에는 이미 당첨자에게 안내된 이용권에 한하여 그 사용을 보장하여야 합니다."],
    ["개인정보의 수집과 이용", "① 수집하는 항목: 대표자 성명, 연락처, 이메일, 서명, 제출 시각과 접속 기록\n② 수집과 이용의 목적: 이벤트 참여 의사의 확인, 이벤트 진행에 필요한 연락, 이용권 전달과 결과 안내\n③ 보유 기간: 이벤트 종료일로부터 1년간 보관한 뒤 지체 없이 파기합니다.\n④ 업장은 위 개인정보의 수집과 이용에 대한 동의를 거부할 권리가 있습니다. 다만 동의하지 아니하는 경우 이벤트에 참여할 수 없습니다."],
    ["효력", "본 동의서는 업장이 서명하여 제출한 때부터 효력이 발생하며, 해당 이벤트의 이용권 사용이 모두 끝난 때에 종료합니다. 본 동의서에 정하지 아니한 사항은 스콜라와 업장이 신의에 따라 협의하여 정합니다."]
  ].freeze
  TICKET = "입장권 1장".freeze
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
    ([PREAMBLE] + TERMS.each_with_index.map { |(head, body), i| "제#{i + 1}조 (#{head})\n#{body}" }).join("\n\n")
  end

  def self.ransackable_attributes(_auth_object = nil)
    %w[id company representative phone email created_at event_id]
  end

  def self.ransackable_associations(_auth_object = nil)
    []
  end
end

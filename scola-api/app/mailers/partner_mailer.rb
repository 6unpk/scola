class PartnerMailer < ApplicationMailer
  def inquiry(inquiry)
    @inquiry = inquiry
    mail to: ENV.fetch("PARTNER_NOTIFY_EMAIL", "aonmedia@aonmedia.net"), subject: "[스콜라] 제휴 문의: #{inquiry.company}"
  end

  def agreement(agreement)
    @agreement = agreement
    mail to: ENV.fetch("PARTNER_NOTIFY_EMAIL", "aonmedia@aonmedia.net"), subject: "[스콜라] 이벤트 참여 동의: #{agreement.company}"
  end
end

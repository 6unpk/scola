class PartnerMailer < ApplicationMailer
  def inquiry(inquiry)
    @inquiry = inquiry
    mail to: ENV.fetch("PARTNER_NOTIFY_EMAIL", "aonmedia@aonmedia.net"), subject: "[스콜라] 제휴 문의: #{inquiry.company}"
  end
end

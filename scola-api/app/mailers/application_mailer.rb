class ApplicationMailer < ActionMailer::Base
  default from: ENV.fetch("MAIL_FROM", "스콜라 <no-reply@scola.kr>")
  layout "mailer"
end

unless Rails.env.test?
  if ENV["RESEND_API_KEY"].present?
    ActionMailer::Base.delivery_method = :smtp
    ActionMailer::Base.smtp_settings = {
      address: "smtp.resend.com",
      port: 465,
      user_name: "resend",
      password: ENV["RESEND_API_KEY"],
      authentication: :plain,
      tls: true,
    }
    ActionMailer::Base.raise_delivery_errors = true
  else
    ActionMailer::Base.delivery_method = :test
  end
end

class PasswordMailer < ApplicationMailer
  def reset(user, url)
    @user = user
    @url = url
    mail to: user.email, subject: "[스콜라] 비밀번호 재설정 안내"
  end
end

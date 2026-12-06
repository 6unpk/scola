require "test_helper"

class PasswordResetTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []

  setup do
    ActionMailer::Base.deliveries.clear
    @user = User.create!(email: "reset@example.com", password: "password123", name: "리셋")
  end

  def link_token
    ActionMailer::Base.deliveries.last.text_part.body.to_s[/token=([^\s]+)/, 1].then { |t| CGI.unescape(t) }
  end

  test "forgot sends a mail with a working link, then reset logs in" do
    post "/api/v1/password/forgot", params: { email: " Reset@Example.com " }
    assert_response :ok
    mail = ActionMailer::Base.deliveries.last
    assert_equal ["reset@example.com"], mail.to
    assert_match "비밀번호 재설정", mail.subject

    post "/api/v1/password/reset", params: { token: link_token, password: "newpass456", password_confirmation: "newpass456" }
    assert_response :ok
    assert response.parsed_body["data"]["token"].present?
    assert @user.reload.valid_password?("newpass456")

    post "/api/v1/password/reset", params: { token: link_token, password: "again789", password_confirmation: "again789" }
    assert_response :unprocessable_entity
  end

  test "unknown and kakao-only emails get the same answer without mail" do
    post "/api/v1/password/forgot", params: { email: "nobody@example.com" }
    assert_response :ok
    known = response.parsed_body["message"]
    User.create!(email: "kakao_9@kakao.scola.kr", password: "password123", name: "카톡")
    post "/api/v1/password/forgot", params: { email: "kakao_9@kakao.scola.kr" }
    assert_equal known, response.parsed_body["message"]
    assert_empty ActionMailer::Base.deliveries
  end

  test "mismatched confirmation is rejected" do
    post "/api/v1/password/forgot", params: { email: @user.email }
    post "/api/v1/password/reset", params: { token: link_token, password: "newpass456", password_confirmation: "different" }
    assert_response :unprocessable_entity
    assert @user.reload.valid_password?("password123")
  end
end

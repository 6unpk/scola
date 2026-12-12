require "test_helper"
require "minitest/mock"

class AppleLoginTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []
  KEY = OpenSSL::PKey::RSA.generate(2048)
  JWK = JWT::JWK.new(KEY, kid: "test")

  def token(claims = {})
    payload = { iss: "https://appleid.apple.com", aud: "kr.scola.app", sub: "apple-1", exp: 1.hour.from_now.to_i, iat: Time.now.to_i }.merge(claims)
    JWT.encode(payload, KEY, "RS256", kid: "test")
  end

  def login(identity_token, name: nil)
    AppleAuth.stub(:keys, { keys: [JWK.export] }) do
      post "/api/v1/auth/apple", params: { identity_token: identity_token, name: name }
    end
    response.parsed_body
  end

  test "creates a user on first apple login and reuses it next time" do
    body = login(token(email: "abc@privaterelay.appleid.com", email_verified: "true"), name: "목욕러")
    assert_response :success
    assert_equal "목욕러", body["data"]["user"]["nickname"]
    assert_equal "abc@privaterelay.appleid.com", User.last.email

    body = login(token)
    assert body["data"]["token"].present?
    assert_equal 1, User.count
    assert_equal ["apple"], User.last.identities.pluck(:provider)
  end

  test "links to an existing account by verified email" do
    user = User.create!(email: "me@example.com", password: "password123", name: "기존")
    body = login(token(sub: "apple-2", email: "me@example.com", email_verified: true))
    assert_equal user.id, body["data"]["user"]["id"]
  end

  test "rejects tokens for another app or with a bad signature" do
    login(token(aud: "com.other.app"))
    assert_response :unauthorized
    forged = JWT.encode({ iss: "https://appleid.apple.com", aud: "kr.scola.app", sub: "x", exp: 1.hour.from_now.to_i }, OpenSSL::PKey::RSA.generate(2048), "RS256", kid: "test")
    login(forged)
    assert_response :unauthorized
    assert_equal 0, User.count
  end
end

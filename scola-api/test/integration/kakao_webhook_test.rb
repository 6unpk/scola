require "test_helper"
require "minitest/mock"

class KakaoWebhookTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []
  KEY = OpenSSL::PKey::RSA.generate(2048)
  JWK = JWT::JWK.new(KEY, kid: "test-kid")
  OAUTH = "https://schemas.openid.net/secevent/oauth/event-type/"

  setup do
    ENV["KAKAO_REST_API_KEY"] = "rest-key"
    @kakao_only = User.create!(email: "kakao_100@kakao.scola.kr", password: "password123", name: "카톡만")
    @kakao_only.identities.create!(provider: "kakao", uid: "100")
    @linked = User.create!(email: "linked@example.com", password: "password123", name: "연결")
    @linked.identities.create!(provider: "kakao", uid: "200")
  end
  teardown { ENV.delete("KAKAO_REST_API_KEY") }

  def set_token(sub, event, key: KEY, aud: "rest-key", iss: "https://kauth.kakao.com")
    payload = { iss: iss, aud: aud, sub: sub, iat: Time.now.to_i, jti: SecureRandom.hex(8), events: { event => { subject: { subject_type: "iss-sub", iss: iss, sub: sub } } } }
    JWT.encode(payload, key, "RS256", { kid: "test-kid", typ: "secevent+jwt" })
  end

  def deliver(token)
    KakaoSecurityEvent.stub(:jwks, { "keys" => [JWK.export] }) do
      post "/api/v1/webhooks/kakao/account", params: token, headers: { "Content-Type" => "application/secevent+jwt" }
    end
  end

  def login_token(user)
    post "/api/v1/users/sign_in", params: { user: { email: user.email, password: "password123" } }
    { "Authorization" => "Bearer #{response.parsed_body["data"]["token"]}" }
  end

  test "unlink deletes a kakao-only member and just unlinks a member with email" do
    deliver(set_token("100", "#{OAUTH}user-unlinked"))
    assert_response :accepted
    assert_nil User.find_by(id: @kakao_only.id)

    deliver(set_token("200", "#{OAUTH}user-unlinked"))
    assert_response :accepted
    assert User.find_by(id: @linked.id)
    assert_empty Identity.where(user: @linked)
  end

  test "tokens revoked logs the member out everywhere" do
    auth = login_token(@linked)
    get "/api/v1/me/bookmarks", headers: auth
    assert_response :success
    travel 2.seconds do
      deliver(set_token("200", "#{OAUTH}tokens-revoked"))
      assert_response :accepted
      get "/api/v1/me/bookmarks", headers: auth
      assert_response :unauthorized
      get "/api/v1/me/bookmarks", headers: login_token(@linked)
      assert_response :success
    end
  end

  test "rejects bad signature, audience, issuer and garbage" do
    deliver(set_token("200", "#{OAUTH}tokens-revoked", key: OpenSSL::PKey::RSA.generate(2048)))
    assert_equal ["invalid_key", 400], [response.parsed_body["err"], response.status]
    deliver(set_token("200", "#{OAUTH}tokens-revoked", aud: "other"))
    assert_equal "invalid_audience", response.parsed_body["err"]
    deliver(set_token("200", "#{OAUTH}tokens-revoked", iss: "https://evil.example"))
    assert_equal "invalid_issuer", response.parsed_body["err"]
    deliver("not-a-jwt")
    assert_equal "invalid_request", response.parsed_body["err"]
    assert_nil @linked.reload.tokens_valid_after
  end

  test "unknown member or other events are accepted quietly" do
    deliver(set_token("999", "#{OAUTH}user-unlinked"))
    assert_response :accepted
    deliver(set_token("200", "https://schemas.kakao.com/platevent/kakao/event-type/user-profile-changed"))
    assert_response :accepted
    assert_nil @linked.reload.tokens_valid_after
  end
end

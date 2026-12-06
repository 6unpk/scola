require "test_helper"
require "minitest/mock"

class KakaoLoginTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []
  URI_OK = "https://scola.kr/auth/kakao/callback"

  setup { ENV["KAKAO_REST_API_KEY"] = "test-key" }
  teardown { ENV.delete("KAKAO_REST_API_KEY") }

  def login(profile, redirect_uri: URI_OK)
    KakaoAuth.stub(:profile, profile) do
      post "/api/v1/auth/kakao", params: { code: "abc", redirect_uri: redirect_uri }
    end
    response.parsed_body
  end

  test "new kakao user without email chooses to sign up, then logs in directly next time" do
    body = login({ uid: "111", nickname: "상어", email: nil })
    assert_response :success
    assert_equal true, body["data"]["need_link"]
    assert_equal 0, User.count

    post "/api/v1/auth/kakao/complete", params: { link_token: body["data"]["link_token"], mode: "new" }
    body = response.parsed_body
    assert_equal "상어", body["data"]["user"]["nickname"]
    assert_includes User::AVATARS, body["data"]["user"]["avatar"]
    assert_equal "kakao_111@kakao.scola.kr", User.last.email

    body = login({ uid: "111", nickname: "상어", email: nil })
    assert body["data"]["token"].present?
    assert_equal 1, User.count

    get "/api/v1/me/bookmarks", headers: { "Authorization" => "Bearer #{body["data"]["token"]}" }
    assert_response :success
  end

  test "verified kakao email links to the existing account" do
    user = User.create!(email: "me@example.com", password: "password123", name: "기존")
    body = login({ uid: "222", nickname: "카톡", email: "me@example.com" })
    assert_equal user.id, body["data"]["user"]["id"]
    assert_equal ["kakao"], user.identities.pluck(:provider)
  end

  test "rejects unknown redirect uri and missing config" do
    login({ uid: "1", nickname: "x", email: nil }, redirect_uri: "https://evil.example/cb")
    assert_response :unprocessable_entity
    ENV.delete("KAKAO_REST_API_KEY")
    login({ uid: "1", nickname: "x", email: nil })
    assert_response :service_unavailable
  end

  test "kakao without email links to an existing account with its password" do
    user = User.create!(email: "old@example.com", password: "password123", name: "기존회원")
    token = login({ uid: "444", nickname: "카톡닉", email: nil })["data"]["link_token"]
    post "/api/v1/auth/kakao/complete", params: { link_token: token, email: "old@example.com", password: "wrong" }
    assert_response :unauthorized
    post "/api/v1/auth/kakao/complete", params: { link_token: token, email: "OLD@example.com", password: "password123" }
    assert_equal user.id, response.parsed_body["data"]["user"]["id"]
    assert_equal 1, User.count
    assert_equal user.id, login({ uid: "444", nickname: "카톡닉", email: nil })["data"]["user"]["id"]
  end

  test "forged or expired link tokens are rejected" do
    post "/api/v1/auth/kakao/complete", params: { link_token: "forged", mode: "new" }
    assert_response :unprocessable_entity
    token = login({ uid: "555", nickname: "x", email: nil })["data"]["link_token"]
    travel 16.minutes do
      post "/api/v1/auth/kakao/complete", params: { link_token: token, mode: "new" }
      assert_response :unprocessable_entity
    end
  end

  test "kakao with email creates an account directly when none exists" do
    body = login({ uid: "666", nickname: "메일있음", email: "new@example.com" })
    assert body["data"]["token"].present?
    assert_equal "new@example.com", User.last.email
  end

  test "deleting the account removes kakao identity" do
    body = login({ uid: "333", nickname: "탈퇴", email: "bye@example.com" })
    delete "/api/v1/users", headers: { "Authorization" => "Bearer #{body["data"]["token"]}" }
    assert_equal 0, Identity.count
  end
end

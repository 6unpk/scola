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

  test "new kakao user is created once and gets a working token" do
    body = login({ uid: "111", nickname: "상어", email: nil })
    assert_response :success
    assert_equal "상어", body["data"]["user"]["nickname"]
    assert_includes User::AVATARS, body["data"]["user"]["avatar"]
    assert_equal "kakao_111@kakao.scola.kr", User.last.email

    login({ uid: "111", nickname: "상어", email: nil })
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

  test "deleting the account removes kakao identity" do
    body = login({ uid: "333", nickname: "탈퇴", email: nil })
    delete "/api/v1/users", headers: { "Authorization" => "Bearer #{body["data"]["token"]}" }
    assert_equal 0, Identity.count
  end
end

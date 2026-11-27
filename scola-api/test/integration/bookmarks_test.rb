require "test_helper"

class BookmarksTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []

  setup do
    @place = Place.create!(name: "온도탕", naver_place_id: "bm-1")
    @user = User.create!(email: "bm@example.com", password: "password123", name: "b")
    token = Warden::JWTAuth::UserEncoder.new.call(@user, :api_user_user, nil).first
    @auth = { "Authorization" => "Bearer #{token}" }
  end

  test "requires login" do
    get "/api/v1/me/bookmarks"
    assert_response :unauthorized
    put "/api/v1/me/bookmarks/#{@place.id}"
    assert_response :unauthorized
    assert_equal 0, Bookmark.count
  end

  test "add twice, list, details flag, remove" do
    put "/api/v1/me/bookmarks/#{@place.id}", headers: @auth
    put "/api/v1/me/bookmarks/#{@place.id}", headers: @auth
    assert_equal 1, Bookmark.count

    get "/api/v1/me/bookmarks", headers: @auth
    assert_equal ["온도탕"], response.parsed_body["data"].map { |p| p["name"] }
    assert_not response.parsed_body["data"].first.key?("sauna_temp")

    get "/places/#{@place.id}/details", headers: @auth
    assert_equal true, response.parsed_body["data"]["bookmarked"]

    delete "/api/v1/me/bookmarks/#{@place.id}", headers: @auth
    assert_equal 0, Bookmark.count
    get "/places/#{@place.id}/details", headers: @auth
    assert_equal false, response.parsed_body["data"]["bookmarked"]
  end

  test "unknown place is 404" do
    put "/api/v1/me/bookmarks/0", headers: @auth
    assert_response :not_found
  end
end

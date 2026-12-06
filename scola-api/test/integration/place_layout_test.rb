require "test_helper"

class PlaceLayoutTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []

  setup do
    @place = Place.create!(name: "배치탕", naver_place_id: "l-1", road_address: "서울 중구 1")
    admin = User.create!(email: "admin@example.com", password: "password123", name: "a", admin: true)
    post "/admin_auth/sign_in", params: { admin_user_user: { email: admin.email, password: "password123" } }
  end

  test "editor page renders and saves a sanitized layout" do
    get "/admin/places/#{@place.id}/layout"
    assert_response :success
    assert_includes response.body, "layout-editor"

    put "/admin/places/#{@place.id}/layout", params: { layout: { floors: [
      { name: "7층 남탕", zones: [
        { type: "hot", label: "열탕", x: 2, y: 1, w: 3, h: 2, temp: 42, door: "zz" },
        { type: "dry", label: "건식", x: 10, y: 10, w: 3, h: 3, door: "e" },
        { type: "evil", x: 1, y: 1, w: 1, h: 1 },
        { type: "cold", label: "냉탕", x: 99, y: 1, w: 50, h: 2 },
      ] },
    ] } }, as: :json
    assert_response :success
    floor = @place.reload.layout["floors"].first
    assert_equal "7층 남탕", floor["name"]
    assert_equal %w[hot dry cold], floor["zones"].map { |z| z["type"] }
    assert_nil floor["zones"].first["door"]
    assert_equal "e", floor["zones"][1]["door"]
    assert_equal [79, 1], floor["zones"].last.values_at("x", "w")
    assert @place.layout_updated_at
  end

  test "layout is members only" do
    @place.update_columns(layout: { "version" => 1, "floors" => [{ "name" => "1층", "zones" => [{ "type" => "hot", "x" => 1, "y" => 1, "w" => 2, "h" => 2 }] }] })
    get "/places/#{@place.id}"
    data = response.parsed_body["data"]
    assert_equal true, data["has_layout"]
    assert_not data.key?("layout")
    get "/places", params: { q: "배치탕" }
    assert_not response.parsed_body["data"].first.key?("layout")

    get "/places/#{@place.id}/details"
    assert_response :unauthorized
    member = User.create!(email: "m@example.com", password: "password123", name: "m")
    token = Warden::JWTAuth::UserEncoder.new.call(member, :api_user_user, nil).first
    get "/places/#{@place.id}/details", headers: { "Authorization" => "Bearer #{token}" }
    assert_equal "1층", response.parsed_body["data"]["layout"]["floors"].first["name"]
  end

  test "admin list scope for places without 3D" do
    get "/admin/places", params: { scope: "3d" }
    assert_response :success
  end

  test "floor size is kept within limits and bounds its zones" do
    put "/admin/places/#{@place.id}/layout", params: { layout: { floors: [
      { name: "작은층", w: 12, h: 3, zones: [{ type: "hot", x: 10, y: 1, w: 5, h: 9 }] },
    ] } }, as: :json
    floor = @place.reload.layout["floors"].first
    assert_equal [12, 6], floor.values_at("w", "h")
    assert_equal [10, 2, 1, 5], floor["zones"].first.values_at("x", "w", "y", "h")
  end
end

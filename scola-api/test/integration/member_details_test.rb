require "test_helper"

class MemberDetailsTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []

  setup do
    @place = Place.create!(name: "온도탕", naver_place_id: "md-1", sauna_temp: "90°C", bath_types: ["냉탕"])
    @user = User.create!(email: "md@example.com", password: "password123", name: "m")
  end

  test "public place responses hide member fields" do
    get "/places/#{@place.id}"
    assert_not response.parsed_body["data"].key?("sauna_temp")
    get "/places"
    assert_not response.parsed_body["data"].first.key?("bath_types")
  end

  test "details require login" do
    get "/places/#{@place.id}/details"
    assert_response :unauthorized
  end

  test "logged in user gets details" do
    token = Warden::JWTAuth::UserEncoder.new.call(@user, :api_user_user, nil).first
    get "/places/#{@place.id}/details", headers: { "Authorization" => "Bearer #{token}" }
    assert_equal "90°C", response.parsed_body["data"]["sauna_temp"]
    assert_equal ["냉탕"], response.parsed_body["data"]["bath_types"]
  end
end

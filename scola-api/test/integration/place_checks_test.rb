require "test_helper"

class PlaceChecksTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []
  GUEST = { "X-Voter" => "guest-key-0123456789" }.freeze

  setup { @place = Place.create!(name: "체크 사우나", naver_place_id: "check-1") }

  test "guest answers, changes the answer and sees counts" do
    post "/places/#{@place.id}/checks", params: { question: "cold_bath", option: 0 }, headers: GUEST
    assert_response :success
    assert_equal [1, 0, 0], response.parsed_body["data"]["cold_bath"]["counts"]

    post "/places/#{@place.id}/checks", params: { question: "cold_bath", option: 2 }, headers: GUEST
    data = response.parsed_body["data"]
    assert_equal [0, 0, 1], data["cold_bath"]["counts"]
    assert_equal 2, data["cold_bath"]["my"]
    assert_equal 1, PlaceCheck.count

    post "/places/#{@place.id}/checks", params: { question: "cold_bath", option: 0 }, headers: { "X-Voter" => "another-guest-0123456789" }
    get "/places/#{@place.id}/checks"
    data = response.parsed_body["data"]
    assert_equal [1, 0, 1], data["cold_bath"]["counts"]
    assert_nil data["cold_bath"]["my"]
    assert_equal [0, 0, 0], data["solo"]["counts"]
  end

  test "blog counts are added to visitor answers" do
    @place.update_columns(blog_notes: { "cold_bath" => { "cold" => 2, "lukewarm" => 1 }, "solo" => { "comfortable" => 3, "awkward" => 1 }, "sauna_heat" => { "hot" => 2 }, "sauna_heat_mixed" => { "hot" => 6 } })
    post "/places/#{@place.id}/checks", params: { question: "cold_bath", option: 0 }, headers: GUEST
    data = response.parsed_body["data"]
    assert_equal [3, 0, 1], data["cold_bath"]["counts"]
    assert_equal [3, 0, 1], data["solo"]["counts"]
    assert_equal [2, 0, 0], data["sauna_heat"]["counts"]
    assert_equal 1, PlaceCheck.count
  end

  test "visit tips show a preview to everyone and the full list to members" do
    @place.update_columns(blog_notes: { "relevant_posts" => 9, "bring_or_pay" => ["드라이기 200원 동전", "양말 필수", "수건 유료"], "crowding" => { "notes" => ["주말 오후 붐빔"] }, "other_useful" => ["대상 불명 메모"] })
    get "/places/#{@place.id}"
    data = response.parsed_body["data"]
    assert_equal ["드라이기 200원 동전", "양말 필수"], data["tips_preview"]
    assert_equal 4, data["tips_count"]
    assert_not data.key?("blog_notes")

    get "/places/#{@place.id}/details"
    assert_response :unauthorized

    user = User.create!(email: "tips@example.com", password: "password123", name: "회원")
    token = Warden::JWTAuth::UserEncoder.new.call(user, :user, nil).first
    get "/places/#{@place.id}/details", headers: { "Authorization" => "Bearer #{token}" }
    data = response.parsed_body["data"]
    assert_equal({ "bring" => ["드라이기 200원 동전", "양말 필수", "수건 유료"], "crowding" => ["주말 오후 붐빔"] }, data["tips"])
    assert_equal 9, data["tips_posts"]
  end

  test "rejects unknown question, bad option and missing voter" do
    post "/places/#{@place.id}/checks", params: { question: "nope", option: 0 }, headers: GUEST
    assert_response :unprocessable_entity
    post "/places/#{@place.id}/checks", params: { question: "solo", option: 3 }, headers: GUEST
    assert_response :unprocessable_entity
    post "/places/#{@place.id}/checks", params: { question: "solo", option: 0 }
    assert_response :unprocessable_entity
    post "/places/0/checks", params: { question: "solo", option: 0 }, headers: GUEST
    assert_response :not_found
    assert_equal 0, PlaceCheck.count
  end
end

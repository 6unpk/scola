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

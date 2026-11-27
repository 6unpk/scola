require "test_helper"

class PlacesSortTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []

  setup do
    Place.create!(name: "far", naver_place_id: "s-1", latitude: 35.1, longitude: 129.0, visitor_review_count: 900)
    Place.create!(name: "near", naver_place_id: "s-2", latitude: 37.5, longitude: 127.0, visitor_review_count: 10)
    Place.create!(name: "mid", naver_place_id: "s-3", latitude: 36.3, longitude: 127.4, visitor_review_count: nil)
  end

  test "distance sort orders by proximity" do
    get "/places", params: { sort: "distance", lat: 37.49, lng: 127.01 }
    assert_equal %w[near mid far], response.parsed_body["data"].map { |p| p["name"] }
  end

  test "distance sort without coords still responds" do
    get "/places", params: { sort: "distance", lat: "x" }
    assert_response :success
    assert_equal 3, response.parsed_body["meta"]["total"]
  end

  test "reviews sort puts nulls last" do
    get "/places", params: { sort: "reviews" }
    assert_equal %w[far near mid], response.parsed_body["data"].map { |p| p["name"] }
  end
end

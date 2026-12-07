require "test_helper"

class PlaceJsonTest < ActiveSupport::TestCase
  self.fixture_table_names = []

  test "flags show what members can see without leaking it" do
    place = Place.create!(name: "칩탕", naver_place_id: "j-1", road_address: "서울 중구 1", bath_types: %w[온탕], cold_bath_temp: "16",
                          layout: { "floors" => [{ "name" => "1층", "zones" => [{ "type" => "hot" }] }] })
    json = place.as_json
    assert json["has_layout"]
    assert json["has_details"]
    assert_nil json["bath_types"]
    assert_nil json["cold_bath_temp"]
    assert_nil json["layout"]
  end

  test "plain place has no flags and partial selects skip them" do
    place = Place.create!(name: "빈탕", naver_place_id: "j-2", road_address: "서울 중구 1")
    assert_equal [false, false], place.as_json.values_at("has_layout", "has_details")
    assert_not Place.select(:id, :name).find(place.id).as_json.key?("has_details")
  end
end

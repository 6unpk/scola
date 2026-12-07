require "test_helper"

class PlaceSuggestionTest < ActiveSupport::TestCase
  self.fixture_table_names = []

  setup { @place = Place.create!(name: "제보탕", naver_place_id: "s-1", road_address: "서울 중구 1") }

  test "note alone is enough" do
    assert PlaceSuggestion.new(place: @place, author_name: "a", payload: {}, note: "폐업했어요").valid?
  end

  test "empty payload without note is rejected" do
    assert_not PlaceSuggestion.new(place: @place, author_name: "a", payload: {}).valid?
  end

  test "facility chips submit booleans" do
    assert PlaceSuggestion.new(place: @place, author_name: "a", payload: { "has_gym" => false, "bath_types" => %w[온탕 냉탕] }).valid?
  end
end

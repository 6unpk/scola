require "test_helper"

class PlaceRegionTest < ActiveSupport::TestCase
  self.fixture_table_names = []

  test "merged Jeonnam-Gwangju addresses are stored with the familiar names" do
    assert_equal "광주광역시 광산구 수등로 242", Place.legacy_region("전남광주통합특별시 광산구 수등로 242")
    assert_equal "전라남도 여수시 돌산읍 1", Place.legacy_region("전남광주통합특별시 여수시 돌산읍 1")
    assert_equal "서울특별시 중구 1", Place.legacy_region("서울특별시 중구 1")
    assert_nil Place.legacy_region(nil)
    place = Place.create!(name: "통합탕", naver_place_id: "r-1", road_address: "전남광주통합특별시 북구 1", address: "전남광주통합특별시 순천시 2")
    assert_equal ["광주광역시 북구 1", "전라남도 순천시 2"], [place.road_address, place.address]
  end
end

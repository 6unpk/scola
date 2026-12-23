require "test_helper"

class RegionFilterTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []

  setup do
    [["정식탕", "부산광역시 해운대구 1"], ["줄임탕", "부산 해운대구 2"], ["수영탕", "부산 수영구 3"],
     ["경기정식", "경기도 화성시 1"], ["경기줄임", "경기 화성시 2"], ["광주시탕", "경기도 광주시 3"], ["광주광역", "광주광역시 북구 4"]]
      .each_with_index { |(n, a), i| Place.create!(name: n, naver_place_id: "r-#{i}", road_address: a) }
  end

  def names(params)
    get "/places", params: params.merge(per: 50)
    response.parsed_body["data"].map { |p| p["name"] }.sort
  end

  test "region filter matches full and short address forms" do
    assert_equal %w[수영탕 정식탕 줄임탕], names(region: "부산")
    assert_equal %w[경기정식 경기줄임 광주시탕], names(region: "경기")
    assert_equal %w[광주광역], names(region: "광주")
  end

  test "subregions merge short and full forms and filter by value" do
    get "/places/subregions", params: { region: "부산" }
    rows = response.parsed_body["data"]
    haeundae = rows.find { |r| r["label"] == "해운대구" }
    assert_equal ["부산광역시 해운대구", "부산", 2], haeundae.values_at("value", "region", "count")
    assert_equal Place.where("road_address LIKE ?", "%해운대구%").maximum(:updated_at).to_i, Time.zone.parse(haeundae["updated_at"]).to_i
    assert_equal %w[정식탕 줄임탕], names(subregion: haeundae["value"])
    assert_equal %w[정식탕 줄임탕], names(region: haeundae["value"])
  end
end

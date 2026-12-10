require "test_helper"

class SearchQualityTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []

  setup do
    [
      ["제주탕", "제주특별자치도 제주시 진동로 31"],
      ["성북사우나", "서울특별시 성북구 종암로 53"],
      ["강남사우나", "서울특별시 강남구 테헤란로 1"],
      ["아쿠아필드 안성", "경기도 안성시 공도읍 서동대로 3930"],
      ["안산탕", "경기도 안산시 단원구 광덕대로 1"],
      ["동해목욕탕", "강원특별자치도 동해시 천곡로 36"],
      ["태백사우나", "강원특별자치도 태백시 황지로 21"],
      ["우리불여성사우나", "경기도 부천시 원미구 부흥로 36"],
      ["진접스파", "경기도 남양주시 진접읍 장현로 1"],
      ["다산탕", "경기도 남양주시 다산순환로 2"],
    ].each_with_index { |(name, addr), i| Place.create!(name: name, naver_place_id: "q-#{i}", road_address: addr) }
  end

  def names(q)
    get "/places", params: { q: q, per: 50 }
    response.parsed_body["data"].map { |p| p["name"] }.sort
  end

  test "province nicknames match official address names" do
    assert_equal ["제주탕"], names("제주도")
    assert_equal ["강남사우나", "성북사우나"], names("서울시")
  end

  test "glued words are split" do
    assert_equal ["성북사우나"], names("서울성북")
    assert_equal ["안산탕"], names("안산스타필드")
  end

  test "merged region name finds both Gwangju and Jeonnam" do
    Place.create!(name: "광산탕", naver_place_id: "q-g", road_address: "광주광역시 광산구 1")
    Place.create!(name: "여수탕", naver_place_id: "q-y", road_address: "전라남도 여수시 1")
    assert_equal ["광산탕", "여수탕"], names("전남광주")
  end

  test "punctuation separates words" do
    assert_equal ["진접스파"], names("진접스파·없는지점")
    assert_equal ["다산탕", "진접스파"], names("진접스파, 다산탕")
  end

  test "two regions fall back to either" do
    assert_equal ["동해목욕탕", "태백사우나"], names("동해 태백")
  end

  test "synonyms" do
    assert_equal ["아쿠아필드 안성"], names("스타필드")
    assert_equal ["우리불여성사우나"], names("여성전용")
  end

  test "normal searches keep working" do
    assert_equal ["성북사우나"], names("성북")
    assert_equal ["강남사우나"], names("서울 강남")
    assert_empty names("없는동네목욕")
  end

  test "three glued words and filler words" do
    assert_equal ["진접스파"], names("남양주시진접근교")
    assert_equal ["진접스파"], names("진접 근처")
    assert_equal ["다산탕", "진접스파"], names("남양주 주변")
  end
end

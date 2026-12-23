require "test_helper"

class AdsTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []

  setup do
    @places = %w[가 나 다 라 마].map.with_index { |n, i| Place.create!(name: "#{n}탕", naver_place_id: "ad-#{i}", road_address: "서울 강남구 테헤란로 #{i}") }
    @admin = User.create!(email: "adadmin@example.com", password: "password123", name: "관리", admin: true)
  end

  def ad(place, targets, **rest)
    Ad.create!({ place: place, targets: targets, starts_on: Date.current - 1, ends_on: Date.current + 1 }.merge(rest))
  end

  def shown(keys)
    get "/api/v1/ads", params: { keys: keys }
    response.parsed_body["data"].map { |row| row["place"]["name"] }
  end

  test "shows live ads for the asked places in order, three at most" do
    ad(@places[0], ["서울"], position: 2)
    ad(@places[1], ["서울 강남구"], position: 1)
    ad(@places[2], ["부산"])
    ad(@places[3], ["서울"], position: 3)
    ad(@places[4], ["서울"], position: 4)
    ad(@places[4], ["서울"], position: 1, active: false)
    ad(@places[4], ["서울"], position: 1, starts_on: Date.current + 1, ends_on: Date.current + 2)
    ad(@places[4], ["서울"], position: 1, starts_on: Date.current - 3, ends_on: Date.current - 1)

    assert_equal %w[가탕 라탕 마탕], shown(["서울"])
    assert_equal %w[나탕 가탕 라탕], shown(["서울 강남구", "서울"])
    assert_equal %w[다탕], shown(["부산"])
    assert_equal [], shown(["대구"])
    assert_equal [], shown([])
  end

  test "counts views and clicks only for live ads" do
    live = ad(@places[0], [Ad::HOME])
    ended = ad(@places[1], [Ad::HOME], starts_on: Date.current - 3, ends_on: Date.current - 1)
    post "/api/v1/ads/#{live.id}/hit", params: { kind: "view" }
    post "/api/v1/ads/#{live.id}/hit", params: { kind: "view" }
    post "/api/v1/ads/#{live.id}/hit", params: { kind: "click" }
    post "/api/v1/ads/#{live.id}/hit", params: { kind: "views_count = 99 --" }
    post "/api/v1/ads/#{ended.id}/hit", params: { kind: "click" }
    assert_equal [2, 1, 0], [live.reload.views_count, live.clicks_count, ended.reload.clicks_count]
  end

  test "admin saves the chosen placements and shows them again on edit" do
    article = Post.create!(title: "서울 사우나 5곳", slug: "ad-post", body: "본문", category: "travel")
    post "/admin_auth/sign_in", params: { admin_user_user: { email: @admin.email, password: "password123" } }
    post "/admin/ads", params: { ad: { place_id: @places[0].id, starts_on: Date.current.to_s, ends_on: (Date.current + 30).to_s, position: 1, active: "1",
                                       placement: { regions: ["", "서울", "없는곳"], subregions_text: "경기  성남시, 부산", home: "1", search: "0", post_ids: ["", article.id.to_s] } } }
    saved = Ad.last
    assert_equal ["서울", "경기 성남시", "홈", "글:#{article.id}"], saved.targets
    get "/admin/ads/#{saved.id}/edit"
    assert_response :success
    assert_includes response.body, "경기 성남시"
    assert_equal %w[가탕], shown(["글:#{article.id}"])

    post "/admin/ads", params: { ad: { place_id: 999_999_999, starts_on: Date.current.to_s, ends_on: Date.current.to_s, placement: { home: "0" } } }
    assert_equal 1, Ad.count
    assert_includes response.body, "노출 위치를 하나 이상"
  end
end

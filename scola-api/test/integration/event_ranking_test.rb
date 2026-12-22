require "test_helper"

class EventRankingTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []

  def auth(u) = { "Authorization" => "Bearer #{Warden::JWTAuth::UserEncoder.new.call(u, :api_user_user, nil).first}" }

  test "no published event returns nothing" do
    Event.create!(round: 1, title: "숨김", starts_at: 1.day.ago, ends_at: 1.day.from_now)
    get "/api/v1/event"
    assert_nil response.parsed_body["data"]
  end

  test "ranks by review points earned inside the period, ties by who got there first" do
    place = Place.create!(name: "이벤트탕", naver_place_id: "ev-1", road_address: "서울 중구 세종대로 1")
    event = Event.create!(round: 1, title: "후기 이벤트", starts_at: 3.days.ago, ends_at: 3.days.from_now, published: true, prize_note: "안내")
    event.prizes.create!(place: place)
    a, b, c, admin = %w[에이 비 씨 운영].map.with_index { |n, i| User.create!(email: "ev#{i}@example.com", password: "password123", name: n, admin: n == "운영") }
    give = lambda do |user, kind, points, at|
      PointEvent.create!(user: user, kind: kind, points: points, source: Review.create!(category: "free", body: "자유글", user: user), created_at: at)
    end
    inside = 1.day.ago
    give.call(a, "visit_post", 30, inside + 2.hours)
    give.call(b, "visit_post", 30, inside)
    give.call(b, "comment", 3, inside)
    give.call(c, "visit_post", 30, inside)
    give.call(c, "photo_bonus", 20, inside)
    give.call(a, "visit_post", 30, 10.days.ago)
    give.call(admin, "visit_post", 30, inside)

    get "/api/v1/event", headers: auth(a)
    data = response.parsed_body["data"]
    assert_equal [["씨", 50], ["비", 30], ["에이", 30]], data["ranking"].map { |r| [r["nickname"], r["points"]] }
    assert_equal({ "rank" => 3, "points" => 30 }, data["me"])
    assert_equal 3, data["participants"]
    assert_equal [{ "place_id" => place.id, "name" => "이벤트탕", "thumbnail" => nil, "region" => "서울 중구", "label" => "입장권 1장" }], data["prizes"]

    get "/api/v1/event"
    assert_nil response.parsed_body["data"]["me"]
  end
end

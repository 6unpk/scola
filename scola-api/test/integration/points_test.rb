require "test_helper"

class PointsTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []

  setup do
    ENV["R2_PUBLIC_BASE"] = "https://img.scola.kr"
    @place = Place.create!(name: "포인트탕", naver_place_id: "pt-1", road_address: "서울 중구 1")
    @a = User.create!(email: "pa@example.com", password: "password123", name: "에이", community_agreed_at: Time.current)
    @b = User.create!(email: "pb@example.com", password: "password123", name: "비", community_agreed_at: Time.current)
  end

  def auth(u) = { "Authorization" => "Bearer #{Warden::JWTAuth::UserEncoder.new.call(u, :api_user_user, nil).first}" }
  def body20 = "물이 정말 좋고 깨끗했어요. 다음에 또 갈게요."

  def write(user, **post)
    post "/api/v1/community/posts", params: { post: post }, headers: auth(user)
    response.parsed_body.dig("data", "id")
  end

  test "visit post with photo, short post, daily cap" do
    write(@a, category: "visit", place_id: @place.id, rating: 5, body: body20, images: ["https://img.scola.kr/community/a.jpg"])
    assert_equal 50, @a.reload.points
    write(@a, category: "free", body: "짧은 글")
    assert_equal 50, @a.reload.points
    4.times { |i| write(@a, category: "free", body: "#{body20} #{i}") }
    assert_equal 80, @a.reload.points
  end

  test "comments, first answer, likes and revoking on delete and hide" do
    q = write(@a, category: "question", body: "분당에 새벽에도 여는 찜질방이 있을까요? 알려 주세요")
    assert_equal 10, @a.reload.points
    post "/api/v1/community/posts/#{q}/comments", params: { comment: { body: "힐링수 가 보세요" } }, headers: auth(@b)
    post "/api/v1/community/posts/#{q}/comments", params: { comment: { body: "저도 추천해요" } }, headers: auth(@b)
    assert_equal 3 + 5 + 3, @b.reload.points
    put "/api/v1/community/posts/#{q}/like", headers: auth(@b)
    put "/api/v1/community/posts/#{q}/like", headers: auth(@a)
    assert_equal 12, @a.reload.points

    Review.find(q).hide!
    assert_equal [0, 0], [@a.reload.points, @b.reload.points]
  end

  test "deleting own post takes back its points" do
    id = write(@a, category: "free", body: body20)
    assert_equal 10, @a.reload.points
    delete "/api/v1/community/posts/#{id}", headers: auth(@a)
    assert_equal 0, @a.reload.points
  end

  test "levels and my points endpoint" do
    assert_equal [1, 2, 3, 6], [0, 50, 200, 9999].map { |p| Points.level_for(p) }
    write(@a, category: "free", body: body20)
    get "/api/v1/me/points", headers: auth(@a)
    data = response.parsed_body["data"]
    assert_equal [10, 1, "냉탕 입문", 50], data.values_at("points", "level", "name", "next_at")
    assert_equal "글 작성", data["history"].first["label"]
    get "/api/v1/community/posts"
    assert_equal 1, response.parsed_body["data"].first["author"]["level"]
  end

  test "backfill recomputes from existing content" do
    Review.create!(category: "free", body: body20, user: @a)
    PointEvent.delete_all
    @a.update_columns(points: 0)
    Points.backfill!
    assert_equal 10, @a.reload.points
  end
end

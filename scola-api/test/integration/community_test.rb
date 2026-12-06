require "test_helper"

class CommunityTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []

  setup do
    ENV["R2_PUBLIC_BASE"] = "https://img.scola.kr"
    @place = Place.create!(name: "온도탕", naver_place_id: "cm-1")
    @alice = User.create!(email: "a@example.com", password: "password123", name: "앨리스", community_agreed_at: Time.current)
    @bob = User.create!(email: "b@example.com", password: "password123", name: "밥", community_agreed_at: Time.current)
    @a = auth(@alice)
    @b = auth(@bob)
  end

  def auth(user)
    { "Authorization" => "Bearer #{Warden::JWTAuth::UserEncoder.new.call(user, :api_user_user, nil).first}" }
  end

  def write(headers, **post)
    post "/api/v1/community/posts", params: { post: post }, headers: headers
    response.parsed_body.dig("data", "id")
  end

  test "guest can read but not write" do
    Review.create!(category: "free", body: "안녕하세요", user: @alice)
    get "/api/v1/community/posts"
    assert_response :ok
    assert_equal ["안녕하세요"], response.parsed_body["data"].map { |p| p["body"] }
    post "/api/v1/community/posts", params: { post: { category: "free", body: "x" } }
    assert_response :unauthorized
  end

  test "agreement required and banned users blocked" do
    carol = User.create!(email: "c@example.com", password: "password123", name: "캐롤")
    write(auth(carol), category: "free", body: "hi")
    assert_equal "agreement_required", response.parsed_body["code"]
    post "/api/v1/community/agreement", headers: auth(carol)
    assert write(auth(carol), category: "free", body: "hi")
    carol.update!(banned_at: Time.current)
    write(auth(carol), category: "free", body: "hi2")
    assert_equal "banned", response.parsed_body["code"]
  end

  test "categories: visit needs place and rating, question does not, web only sees visit" do
    write(@a, category: "visit", body: "좋아요")
    assert_response :unprocessable_entity
    assert write(@a, category: "visit", body: "좋아요", place_id: @place.id, rating: 5)
    assert write(@a, category: "question", body: "여기 수건 주나요?", rating: 3)
    assert_nil Review.find_by(category: "question").rating

    get "/api/v1/community/posts?category=question"
    assert_equal ["question"], response.parsed_body["data"].map { |p| p["category"] }
    get "/places/#{@place.id}/reviews"
    assert_equal ["visit"], Review.where(id: response.parsed_body["data"].map { |r| r["id"] }).pluck(:category)
    get "/reviews"
    assert_equal 1, response.parsed_body["meta"]["total"]
    assert_equal 5, @place.reload.rating.to_i
  end

  test "images must be community uploads, max 4, banned words rejected" do
    write(@a, category: "free", body: "사진", images: ["https://evil.example/x.jpg"])
    assert_response :unprocessable_entity
    write(@a, category: "free", body: "사진", images: Array.new(5) { |i| "https://img.scola.kr/community/#{i}.jpg" })
    assert_response :unprocessable_entity
    assert write(@a, category: "free", body: "사진", images: ["https://img.scola.kr/community/a.jpg"])
    write(@a, category: "free", body: "이 병신아")
    assert_response :unprocessable_entity
  end

  test "comments, likes, counters, deleting own only" do
    id = write(@a, category: "free", body: "글")
    post "/api/v1/community/posts/#{id}/comments", params: { comment: { body: "댓글" } }, headers: @b
    assert_response :created
    comment_id = response.parsed_body["data"]["id"]
    put "/api/v1/community/posts/#{id}/like", headers: @b
    put "/api/v1/community/posts/#{id}/like", headers: @b
    get "/api/v1/community/posts/#{id}", headers: @b
    data = response.parsed_body["data"]
    assert_equal [1, 1, true], [data["likes_count"], data["comments_count"], data["liked"]]
    assert_equal ["댓글"], data["comments"].map { |c| c["body"] }

    delete "/api/v1/community/comments/#{comment_id}", headers: @a
    assert_response :not_found
    delete "/api/v1/community/posts/#{id}", headers: @b
    assert_response :not_found
    delete "/api/v1/community/posts/#{id}/like", headers: @b
    assert_equal 0, response.parsed_body["likes_count"]
    delete "/api/v1/community/posts/#{id}", headers: @a
    assert_response :no_content
    assert_equal 0, ReviewComment.count
  end

  test "three reports hide a post, duplicate reports count once" do
    id = write(@a, category: "free", body: "문제글")
    reporters = [@bob] + 2.times.map { |i| User.create!(email: "r#{i}@example.com", password: "password123", name: "r#{i}") }
    2.times { post "/api/v1/reports", params: { target_type: "post", target_id: id }, headers: @b }
    assert_nil Review.find(id).hidden_at
    reporters.drop(1).each { |u| post "/api/v1/reports", params: { target_type: "post", target_id: id, reason: "욕설" }, headers: auth(u) }
    assert Review.find(id).hidden_at
    get "/api/v1/community/posts"
    assert_empty response.parsed_body["data"]
    get "/api/v1/community/posts/#{id}"
    assert_response :not_found
  end

  test "blocking hides that user's posts and comments" do
    mine = write(@a, category: "free", body: "앨리스 글")
    write(@b, category: "free", body: "밥 글")
    post "/api/v1/community/posts/#{mine}/comments", params: { comment: { body: "밥 댓글" } }, headers: @b
    Review.create!(category: "visit", place: @place, rating: 4, author_name: "손님", body: "게스트")

    put "/api/v1/me/blocks/#{@bob.id}", headers: @a
    get "/api/v1/community/posts", headers: @a
    assert_equal ["게스트", "앨리스 글"], response.parsed_body["data"].map { |p| p["body"] }
    get "/api/v1/community/posts/#{mine}", headers: @a
    assert_empty response.parsed_body["data"]["comments"]
    get "/api/v1/me/blocks", headers: @a
    assert_equal ["밥"], response.parsed_body["data"].map { |u| u["nickname"] }

    delete "/api/v1/me/blocks/#{@bob.id}", headers: @a
    get "/api/v1/community/posts", headers: @a
    assert_equal 3, response.parsed_body["data"].size
  end

  test "cursor pagination" do
    25.times { |i| Review.create!(category: "free", body: "글#{i}", user: @alice) }
    get "/api/v1/community/posts"
    first = response.parsed_body
    assert_equal 20, first["data"].size
    get "/api/v1/community/posts?before=#{first["meta"]["next_before"]}"
    assert_equal 5, response.parsed_body["data"].size
    assert_nil response.parsed_body["meta"]["next_before"]
  end

  test "account deletion removes content" do
    id = write(@a, category: "free", body: "글")
    post "/api/v1/community/posts/#{id}/comments", params: { comment: { body: "밥 댓글" } }, headers: @b
    put "/api/v1/community/posts/#{id}/like", headers: @b
    post "/api/v1/users/sign_in", params: { user: { email: @bob.email, password: "password123" } }
    login = { "Authorization" => "Bearer #{response.parsed_body["data"]["token"]}" }
    patch "/api/v1/users", params: { user: { name: "새이름" } }, headers: login
    assert_response :ok
    assert_equal "새이름", @bob.reload.name
    delete "/api/v1/users", headers: login
    assert_response :ok
    assert_nil User.find_by(id: @bob.id)
    assert_equal [0, 0], Review.find(id).attributes.values_at("comments_count", "likes_count")
  end

  test "page mode with total, search, and views" do
    25.times { |i| Review.create!(category: "free", body: "글#{i}", user: @alice) }
    Review.create!(category: "visit", place: @place, rating: 5, user: @bob, body: "물 좋아요")
    get "/api/v1/community/posts?page=2"
    assert_equal({ "total" => 26, "total_pages" => 2, "page" => 2, "per" => 20 }, response.parsed_body["meta"])
    assert_equal 6, response.parsed_body["data"].size
    get "/api/v1/community/posts", params: { page: 1, category: "visit", q: "온도" }
    assert_equal ["물 좋아요"], response.parsed_body["data"].map { |p| p["body"] }
    id = Review.find_by(body: "물 좋아요").id
    2.times { get "/api/v1/community/posts/#{id}" }
    assert_equal 2, response.parsed_body["data"]["views_count"]
  end

  test "new users get a random avatar shown on posts and login" do
    assert_includes User::AVATARS, @alice.avatar
    write(@a, category: "free", body: "아바타")
    get "/api/v1/community/posts"
    assert_equal @alice.avatar, response.parsed_body["data"].first["author"]["avatar"]
    post "/api/v1/users/sign_in", params: { user: { email: @alice.email, password: "password123" } }
    assert_equal @alice.avatar, response.parsed_body["data"]["user"]["avatar"]
  end

  test "author can edit own post, others cannot" do
    id = write(@a, category: "visit", body: "처음", place_id: @place.id, rating: 3)
    patch "/api/v1/community/posts/#{id}", params: { post: { body: "고쳤어요", rating: 5, tags: ["깨끗해요"] } }, headers: @a
    assert_response :ok
    assert_equal ["고쳤어요", 5, ["깨끗해요"]], response.parsed_body["data"].values_at("body", "rating", "tags")
    assert_equal 5, @place.reload.rating.to_i
    patch "/api/v1/community/posts/#{id}", params: { post: { body: "남의 글" } }, headers: @b
    assert_response :not_found
    patch "/api/v1/community/posts/#{id}", params: { post: { rating: 9 } }, headers: @a
    assert_response :unprocessable_entity
  end
end

require "test_helper"

class PollTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []

  setup do
    @poll = Review.create!(category: "poll", author_name: "스콜라", body: "숯가마 가면?", poll_options: %w[고기 고구마])
    @guest = { "X-Voter" => "guest-abcdef123456" }
  end

  def vote(option, headers)
    post "/api/v1/community/posts/#{@poll.id}/vote", params: { option: option }, headers: headers
    response.parsed_body["data"]
  end

  test "guest votes once and sees results" do
    assert_equal({ "options" => %w[고기 고구마], "counts" => [0, 1], "total" => 1, "my_vote" => 1 }, vote(1, @guest))
    assert_equal [0, 1], vote(0, @guest)["counts"]
    assert_equal [1, 1], vote(0, { "X-Voter" => "guest-zzzzzz999999" })["counts"]
    get "/api/v1/community/posts/#{@poll.id}", headers: @guest
    assert_equal 1, response.parsed_body.dig("data", "poll", "my_vote")
  end

  test "rejects bad option, missing voter, and non-poll posts" do
    post "/api/v1/community/posts/#{@poll.id}/vote", params: { option: 5 }, headers: @guest
    assert_response :unprocessable_entity
    post "/api/v1/community/posts/#{@poll.id}/vote", params: { option: 0 }
    assert_response :unprocessable_entity
    free = Review.create!(category: "free", author_name: "a", body: "x")
    post "/api/v1/community/posts/#{free.id}/vote", params: { option: 0 }, headers: @guest
    assert_response :not_found
  end

  test "board lists visit and poll together, users cannot create polls" do
    get "/api/v1/community/posts", params: { category: %w[visit poll], page: 1 }
    assert_equal [@poll.id], response.parsed_body["data"].map { |p| p["id"] }
    user = User.create!(email: "p@example.com", password: "password123", name: "피", community_agreed_at: Time.current)
    token = Warden::JWTAuth::UserEncoder.new.call(user, :api_user_user, nil).first
    post "/api/v1/community/posts", params: { post: { category: "poll", body: "x" } }, headers: { "Authorization" => "Bearer #{token}" }
    assert_response :unprocessable_entity
  end

  test "poll needs two to four options" do
    assert_not Review.new(category: "poll", author_name: "a", body: "x", poll_options: %w[하나]).valid?
  end
end

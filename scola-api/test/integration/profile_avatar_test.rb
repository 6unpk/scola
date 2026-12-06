require "test_helper"
require "minitest/mock"

class ProfileAvatarTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []

  setup do
    ENV["R2_PUBLIC_BASE"] = "https://img.scola.kr"
    @user = User.create!(email: "av@example.com", password: "password123", name: "아바타")
    post "/api/v1/users/sign_in", params: { user: { email: @user.email, password: "password123" } }
    @auth = { "Authorization" => "Bearer #{response.parsed_body["data"]["token"]}" }
  end

  test "pick a default icon, reject anything else" do
    patch "/api/v1/users", params: { user: { avatar: "egg" } }, headers: @auth
    assert_response :ok
    assert_equal "egg", response.parsed_body["data"]["user"]["avatar"]
    patch "/api/v1/users", params: { user: { avatar: "https://evil.example/x.jpg" } }, headers: @auth
    assert_response :unprocessable_entity
    assert_equal "egg", @user.reload.avatar
  end

  test "upload a photo" do
    ENV.update("R2_ACCOUNT_ID" => "a", "R2_ACCESS_KEY_ID" => "b", "R2_SECRET_ACCESS_KEY" => "c", "R2_BUCKET" => "d")
    file = Rack::Test::UploadedFile.new(StringIO.new("img"), "image/jpeg", original_filename: "me.jpg")
    R2Uploader.stub(:upload, ->(_io, key:, content_type:) { "https://img.scola.kr/#{key}" }) do
      post "/api/v1/me/avatar", params: { file: file }, headers: @auth
    end
    assert_response :ok
    assert_match %r{\Ahttps://img.scola.kr/avatars/u#{@user.id}-}, @user.reload.avatar
    post "/api/v1/me/avatar", params: { file: file }
    assert_response :unauthorized
  ensure
    %w[R2_ACCOUNT_ID R2_ACCESS_KEY_ID R2_SECRET_ACCESS_KEY R2_BUCKET].each { |k| ENV.delete(k) }
  end
end

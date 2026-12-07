require "net/http"

class KakaoAuth
  class Error < StandardError; end

  TOKEN_URL = URI("https://kauth.kakao.com/oauth/token")
  PROFILE_URL = URI("https://kapi.kakao.com/v2/user/me")

  def self.configured?
    ENV["KAKAO_REST_API_KEY"].present?
  end

  def self.profile(code:, redirect_uri:)
    form = { grant_type: "authorization_code", client_id: ENV.fetch("KAKAO_REST_API_KEY"), redirect_uri: redirect_uri, code: code }
    form[:client_secret] = ENV["KAKAO_CLIENT_SECRET"] if ENV["KAKAO_CLIENT_SECRET"].present?
    token = Net::HTTP.post_form(TOKEN_URL, form)
    raise Error, "토큰 발급 실패 (#{token.code} #{kakao_error(token.body)})" unless token.is_a?(Net::HTTPSuccess)
    access = JSON.parse(token.body)["access_token"]

    req = Net::HTTP::Get.new(PROFILE_URL)
    req["Authorization"] = "Bearer #{access}"
    res = Net::HTTP.start(PROFILE_URL.host, PROFILE_URL.port, use_ssl: true) { |http| http.request(req) }
    raise Error, "프로필 조회 실패 (#{res.code} #{kakao_error(res.body)})" unless res.is_a?(Net::HTTPSuccess)
    me = JSON.parse(res.body)
    account = me["kakao_account"] || {}
    {
      uid: me["id"].to_s,
      nickname: account.dig("profile", "nickname") || me.dig("properties", "nickname"),
      email: account["is_email_valid"] != false && account["is_email_verified"] ? account["email"] : nil,
    }
  end

  def self.kakao_error(body)
    data = JSON.parse(body.to_s) rescue {}
    [data["error_code"], data["error"], data["error_description"] || data["msg"]].compact.join(" ").presence || body.to_s.first(200)
  end
end

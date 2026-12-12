require "net/http"

class AppleAuth
  class Error < StandardError; end

  ISSUER = "https://appleid.apple.com".freeze
  KEYS_URL = URI("https://appleid.apple.com/auth/keys")

  def self.audiences
    ENV.fetch("APPLE_CLIENT_IDS", "kr.scola.app").split(",").map(&:strip)
  end

  def self.profile(identity_token)
    payload, = JWT.decode(identity_token.to_s, nil, true,
                          algorithms: ["RS256"], jwks: ->(_opts) { keys },
                          iss: ISSUER, verify_iss: true, aud: audiences, verify_aud: true)
    verified = [true, "true"].include?(payload["email_verified"])
    { uid: payload["sub"].to_s, email: verified ? payload["email"] : nil }
  rescue JWT::DecodeError => e
    raise Error, e.message
  end

  def self.keys
    res = Net::HTTP.get_response(KEYS_URL)
    raise Error, "키 조회 실패 (#{res.code})" unless res.is_a?(Net::HTTPSuccess)
    JSON.parse(res.body)
  end
end

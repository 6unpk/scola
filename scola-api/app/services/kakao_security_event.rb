require "net/http"

class KakaoSecurityEvent
  ISSUER = "https://kauth.kakao.com"
  JWKS_URL = URI("https://kauth.kakao.com/.well-known/jwks.json")
  OAUTH = "https://schemas.openid.net/secevent/oauth/event-type/"
  RISC = "https://schemas.openid.net/secevent/risc/event-type/"
  UNLINK_EVENTS = ["#{OAUTH}user-unlinked", "#{RISC}account-purged"].freeze
  REVOKE_EVENTS = ["#{OAUTH}tokens-revoked", "#{RISC}sessions-revoked", "#{RISC}account-disabled", "#{RISC}credential-compromise"].freeze

  class Invalid < StandardError
    attr_reader :code
    def initialize(code, message)
      @code = code
      super(message)
    end
  end

  def self.jwks(force: false)
    Rails.cache.fetch("kakao-jwks", expires_in: 1.hour, force: force) do
      JSON.parse(Net::HTTP.get(JWKS_URL))
    end
  end

  def self.verify(token)
    loader = ->(options) { JWT::JWK::Set.new(jwks(force: options[:kid_not_found])) }
    payload, = JWT.decode(token, nil, true,
                          algorithms: ["RS256"], jwks: loader,
                          iss: ISSUER, verify_iss: true,
                          aud: ENV.fetch("KAKAO_REST_API_KEY", ""), verify_aud: true)
    payload
  rescue JWT::InvalidIssuerError => e
    raise Invalid.new("invalid_issuer", e.message)
  rescue JWT::InvalidAudError => e
    raise Invalid.new("invalid_audience", e.message)
  rescue JWT::VerificationError, JWT::IncorrectAlgorithm => e
    raise Invalid.new("invalid_key", e.message)
  rescue JWT::DecodeError => e
    raise Invalid.new(e.message.include?("kid") ? "invalid_key" : "invalid_request", e.message)
  end

  def self.handle(payload)
    uid = payload["sub"].to_s
    events = (payload["events"] || {}).keys
    identity = Identity.find_by(provider: "kakao", uid: uid)
    Rails.logger.info("[kakao webhook] #{payload['jti']} sub=#{uid} events=#{events.join(',')} user=#{identity&.user_id}")
    return unless identity

    user = identity.user
    if events.intersect?(REVOKE_EVENTS + UNLINK_EVENTS)
      user.update_columns(tokens_valid_after: Time.current)
    end
    return unless events.intersect?(UNLINK_EVENTS)

    if user.email.end_with?("@kakao.scola.kr")
      user.destroy
    else
      identity.destroy
    end
  end
end

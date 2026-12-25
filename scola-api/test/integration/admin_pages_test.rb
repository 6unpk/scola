require "test_helper"
require "minitest/mock"

class AdminPagesTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []

  PAGES = %w[/admin /admin/traffic /admin/site_search /admin/statistics /admin/data_quality?check=short_description
             /admin/data_quality /admin/reviews /admin/review_comments /admin/reports /admin/users /admin/places /admin/posts /admin/place_suggestions /admin/events /admin/events/new /admin/partner_mail /admin/partner_inquiries /admin/partner_inquiries?scope=all /admin/event_agreements /admin/ads /admin/ads/new].freeze

  setup do
    @admin = User.create!(email: "admin@example.com", password: "password123", name: "a", admin: true)
    @place = Place.create!(name: "테스트탕", naver_place_id: "p-1", description: "굿", app_category: ["sauna"],
                           road_address: "서울 중구 1", review_summary: { "overall" => "좋음", "sentiment_breakdown" => { "positive" => 90 } })
    Place.create!(name: "온전한탕", naver_place_id: "p-2", description: "충분히 길게 적은 장소 설명입니다", thumbnail: "https://img.scola.kr/a.jpg", phone: "02")
    PlaceEvent.create!(place: @place, event_type: "call")
    PlaceEvent.create!(place: @place, event_type: "share")
    AppEvent.create!(kind: "banner_click", path: "/place/1")
    AppEvent.create!(kind: "event_fab_click", path: "/posts/a")
    @inquiry = PartnerInquiry.create!(company: "문의탕", phone: "010-0000-0000", message: "문의")
    @event = Event.create!(round: 1, title: "후기 이벤트", starts_at: 1.day.ago, ends_at: 1.day.from_now, published: true)
    @event.prizes.create!(place: @place)
    Review.create!(place: @place, rating: 5, author_name: "손님", body: "좋아요")
    @member = User.create!(email: "m@example.com", password: "password123", name: "회원")
    @free = Review.create!(category: "free", body: "자유글", user: @member)
    comment = ReviewComment.create!(review: @free, user: @admin, body: "댓글")
    Report.create!(user: @admin, target: @free, reason: "광고")
    Report.create!(user: @member, target: comment, reason: "욕설")
    @post = Post.create!(title: "글", slug: "test-post", body: "본문", published: true, published_at: 3.days.ago)
    SearchDaily.record("서울 사우나", zero: false)
    SearchDaily.record("없는말", zero: true)
    post "/admin_auth/sign_in", params: { admin_user_user: { email: @admin.email, password: "password123" } }
  end

  def with_google_env
    env = { "GOOGLE_SERVICE_ACCOUNT_JSON" => "{}", "GA4_PROPERTY_ID" => "1", "GSC_SITE_URL" => "sc-domain:scola.kr" }
    env.each { |key, value| ENV[key] = value }
    yield
  ensure
    env.each_key { |key| ENV.delete(key) }
  end

  def fake_google(url, _scope, body)
    if url.include?("analyticsdata")
      dimensions = body[:dimensions].map { |d| d[:name] }
      keys = { "date" => Date.current.strftime("%Y%m%d"), "sessionSource" => "m.search.naver.com", "pagePath" => "/posts/test-post" }
      { "rows" => [{ "dimensionValues" => dimensions.map { |d| { "value" => keys[d] } },
                     "metricValues" => body[:metrics].map { { "value" => "42" } } }] }
    else
      keys = { "query" => "서울 사우나", "page" => "https://scola.kr/posts/test-post", "date" => Date.current.iso8601 }
      { "rows" => [{ "keys" => body[:dimensions].map { |d| keys[d] }, "clicks" => 3.0, "impressions" => 500.0, "ctr" => 0.006, "position" => 14.2 }] }
    end
  end

  test "every page renders without google configured" do
    PAGES.each do |path|
      get path
      assert_response :success, path
    end
    get "/admin/places/#{@place.id}"
    assert_response :success
    assert_includes response.body, "리뷰 분석"
  end

  test "event admin shows ranking with emails and saves prizes" do
    PointEvent.create!(user: @member, kind: "visit_post", points: 30, source: @free)
    get "/admin/events/#{@event.id}"
    assert_response :success
    assert_includes response.body, "m@example.com"
    assert_includes response.body, "테스트탕"
    get "/admin/events/#{@event.id}/edit"
    assert_response :success
    post "/admin/events", params: { event: { round: 2, title: "2회차", starts_at: "2027-02-01 00:00", ends_at: "2027-02-28 23:59", winners: 3,
                                             prizes_attributes: { "0" => { place_id: @place.id, label: "입장권 2장" } } } }
    created = Event.find_by(round: 2)
    assert_equal ["입장권 2장"], created.prizes.pluck(:label)
    assert_equal 15, created.starts_at.utc.hour
  end

  test "prize venue added on the event edit form shows on the public event" do
    @event.update!(published: true)
    patch "/admin/events/#{@event.id}", params: { event: { title: @event.title, prizes_attributes: { "1766400000000" => { place_id: @place.id, label: "입장권 1장", partner: "1" } } } }
    assert_redirected_to "/admin/events/#{@event.id}"
    get "/api/v1/event"
    assert_equal [false, true], response.parsed_body["data"]["prizes"].map { |prize| prize["partner"] }
    assert_includes response.parsed_body["data"]["prizes"].map { |prize| prize["place_id"] }, @place.id
    before = @event.prizes.count
    patch "/admin/events/#{@event.id}", params: { event: { prizes_attributes: { "1766400000001" => { place_id: 999_999_999, label: "입장권 1장" } } } }
    assert_equal before, @event.prizes.count
    assert_includes response.body, "해당하는 장소가 없습니다"
  end

  test "partner mail fills the venue name from text or a place id and escapes it" do
    get "/admin/partner_mail", params: { name: @place.id }
    assert_includes response.body, "테스트탕 대표님께"
    assert_includes response.body, "[스콜라] 테스트탕 후기 이벤트 제휴 제안드립니다"
    assert_includes CGI.unescapeHTML(response.body), EventAgreement.link("테스트탕", @place.id)
    get "/admin/partner_mail", params: { name: "테스트" }
    assert_includes response.body, "테스트탕 (서울 중구)"
    get "/admin/partner_mail", params: { name: "<b>탕</b>" }
    assert_not_includes response.body, "<b>탕</b> 대표님께"
    assert_equal 6, PartnerMail.text("가나탕").scan(/^\d\. /).size
    assert_includes PartnerMail.text("가나탕"), "가나탕을 참여 업장으로 모시고자 합니다."
    assert_includes PartnerMail.html("참숯가마"), "참숯가마를 참여 업장으로"
  end

  test "partner inquiry can be opened and marked as contacted" do
    get "/admin/partner_inquiries/#{@inquiry.id}"
    assert_includes response.body, "문의탕"
    get "/admin/partner_inquiries/#{@inquiry.id}/edit"
    assert_response :success
    patch "/admin/partner_inquiries/#{@inquiry.id}", params: { partner_inquiry: { status: "contacted", note: "전화함" } }
    assert_equal %w[contacted 전화함], @inquiry.reload.values_at(:status, :note)
  end

  test "event agreement shows the signature and the agreed terms" do
    agreement = EventAgreement.create!(company: "서명탕", representative: "김대표", phone: "010", ticket: "입장권 1장", terms: EventAgreement.terms_text,
                                       signature: "data:image/png;base64,iVBORw0KGgo=")
    get "/admin/event_agreements/#{agreement.id}"
    assert_includes response.body, "서명탕 참여 동의서"
    assert_includes response.body, "data:image/png;base64,iVBORw0KGgo="
    assert_includes response.body, "제9조 (참여의 철회)"
  end

  test "every page renders with google data" do
    with_google_env do
      GoogleApi.stub(:post, method(:fake_google)) do
        (PAGES + ["/admin/places/#{@place.id}", "/admin/posts?scope=ctr"]).each do |path|
          get path
          assert_response :success, path
        end
        get "/admin/traffic"
        assert_includes response.body, "네이버"
        assert_includes response.body, "서울 사우나"
        assert_includes response.body, "/posts/test-post"
      end
    end
  end

  test "pages survive google failure" do
    with_google_env do
      GoogleApi.stub(:post, ->(*) { raise "HTTP 403" }) do
        PAGES.each do |path|
          get path
          assert_response :success, path
        end
        get "/admin/traffic"
        assert_includes response.body, "데이터를 불러오지 못했습니다"
      end
    end
  end

  test "quality counts match direct sql" do
    get "/admin/data_quality?check=short_description"
    assert_includes response.body, "테스트탕"
    assert_equal 1, PlaceQuality.counts["short_description"]
    assert_equal Place.where("thumbnail IS NULL OR thumbnail = ''").count, PlaceQuality.counts["thumbnail"]
  end

  test "leads exclude share" do
    assert_equal 1, AdminMetrics.leads.count
  end

  test "category filter works on the array column" do
    get "/admin/places", params: { q: { with_category: "sauna" } }
    assert_response :success
    assert_includes response.body, "테스트탕"
    assert_not_includes response.body, "온전한탕"
  end

  test "community moderation actions" do
    get "/admin/reviews/#{@free.id}"
    assert_response :success
    put "/admin/reviews/#{@free.id}/hide"
    assert @free.reload.hidden_at
    put "/admin/reviews/#{@free.id}/unhide"
    assert_nil @free.reload.hidden_at
    put "/admin/reports/#{Report.first.id}/resolve"
    assert Report.first.reload.resolved_at
    put "/admin/users/#{@member.id}/ban"
    assert @member.reload.banned_at
    assert @free.reload.hidden_at
    get "/admin/users/#{@member.id}"
    assert_response :success
  end
end

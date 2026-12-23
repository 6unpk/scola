require "test_helper"

class EventAgreementsTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []

  SIGNATURE = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==".freeze

  test "serves the terms, stores a signed agreement with a snapshot, and rejects bad input" do
    place = Place.create!(name: "동의탕", naver_place_id: "ag-1", road_address: "서울 중구 세종대로 1")
    event = Event.create!(round: 1, title: "후기 이벤트", starts_at: 1.day.ago, ends_at: 1.day.from_now, published: true)
    key = EventAgreement.link_key("동의탕", place.id)
    get "/api/v1/event_agreement"
    assert_response :forbidden
    get "/api/v1/event_agreement", params: { name: "동의탕", place: place.id, key: key[0..-3] }
    assert_response :forbidden
    get "/api/v1/event_agreement", params: { name: "남의탕", place: place.id, key: key }
    assert_response :forbidden
    get "/api/v1/event_agreement", params: { name: "동의탕", place: place.id, key: key }
    data = response.parsed_body["data"]
    assert_equal "동의탕", data["company"]
    assert_equal EventAgreement::TERMS.size, data["terms"].size

    valid = { key: key, name: "동의탕", place: place.id, company: "남의탕", representative: "김대표", phone: "010-1111-2222", ticket: "입장권 100장", business_number: "123", delivery: "문자", conditions: "평일", signature: SIGNATURE, place_id: 999, agree: true }
    assert_difference -> { ActionMailer::Base.deliveries.size }, 1 do
      post "/api/v1/event_agreement", params: valid
    end
    assert_response :created
    saved = EventAgreement.last
    assert_equal [event.id, place.id, nil, nil, nil, "입장권 1장", "동의탕"], [saved.event_id, saved.place_id, saved.delivery, saved.conditions, saved.business_number, saved.ticket, saved.company]
    post "/api/v1/event_agreement", params: valid.except(:key)
    assert_response :forbidden
    assert_includes saved.terms, "제10조 (개인정보의 수집과 이용)"

    post "/api/v1/event_agreement", params: valid.merge(agree: false)
    assert_response :unprocessable_entity
    post "/api/v1/event_agreement", params: valid.merge(signature: "data:image/svg+xml;base64,PHN2Zz4=")
    assert_response :unprocessable_entity
    post "/api/v1/event_agreement", params: valid.merge(signature: "javascript:alert(1)")
    assert_response :unprocessable_entity
    post "/api/v1/event_agreement", params: valid.merge(representative: "")
    assert_response :unprocessable_entity
    assert_equal 1, EventAgreement.count
  end
end

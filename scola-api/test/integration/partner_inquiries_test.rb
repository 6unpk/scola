require "test_helper"

class PartnerInquiriesTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []

  test "saves an inquiry, mails the operator, and rejects bad input" do
    assert_difference -> { ActionMailer::Base.deliveries.size }, 1 do
      post "/partner_inquiries", params: { company: "가나탕", contact_name: "김대표", phone: "010-1111-2222", message: "참여하고 싶습니다" }
    end
    assert_response :no_content
    assert_equal ["가나탕", "new"], PartnerInquiry.pluck(:company, :status).first
    assert_includes ActionMailer::Base.deliveries.last.subject, "가나탕"

    post "/partner_inquiries", params: { company: "연락처없음" }
    assert_response :unprocessable_entity
    post "/partner_inquiries", params: { company: "", phone: "010" }
    assert_response :unprocessable_entity
    post "/partner_inquiries", params: { company: "스팸", phone: "010", website: "http://spam" }
    assert_response :no_content
    assert_equal 1, PartnerInquiry.count
  end
end

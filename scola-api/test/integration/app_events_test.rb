require "test_helper"

class AppEventsTest < ActionDispatch::IntegrationTest
  self.fixture_table_names = []

  test "records known kinds and ignores the rest" do
    post "/app_events", params: { kind: "banner_click", path: "/place/1" }
    post "/app_events", params: { kind: "app_install" }
    post "/app_events", params: { kind: "event_fab_click", path: "/posts/a" }
    post "/app_events", params: { kind: "nope" }
    assert_response :no_content
    assert_equal({ "banner_click" => 1, "app_install" => 1, "event_fab_click" => 1 }, AppEvent.group(:kind).count)
    assert_equal "/place/1", AppEvent.find_by(kind: "banner_click").path
  end
end

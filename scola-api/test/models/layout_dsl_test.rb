require "test_helper"

class LayoutDslTest < ActiveSupport::TestCase
  self.fixture_table_names = []

  DSL = <<~TXT
    \x23 메모 줄은 무시
    floor "3층 남탕" 30x20
    온탕 "열탕" 2,2 8x5 42도
    cold "냉탕" 12,2 5x5 temp=18
    건식 "황토 사우나" 20,2 6x4 door=아래
    입구 0,18 2x2

    floor 4층
    수면실 1,1 10x6 문=왼쪽
  TXT

  test "parses floors, zones, aliases and options" do
    layout, errors = LayoutDsl.parse(DSL)
    assert_empty errors
    f1, f2 = layout["floors"]
    assert_equal({ "name" => "3층 남탕", "w" => 30, "h" => 20 }, f1.slice("name", "w", "h"))
    assert_equal({ "type" => "hot", "label" => "열탕", "x" => 2, "y" => 2, "w" => 8, "h" => 5, "temp" => 42 }, f1["zones"][0])
    assert_equal 18, f1["zones"][1]["temp"]
    assert_equal "s", f1["zones"][2]["door"]
    assert_equal "entrance", f1["zones"][3]["type"]
    assert_equal [13, 9], [f2["w"], f2["h"]]
    assert_equal "w", f2["zones"][0]["door"]
  end

  test "dump round-trips" do
    layout, = LayoutDsl.parse(DSL)
    again, errors = LayoutDsl.parse(LayoutDsl.dump(layout))
    assert_empty errors
    assert_equal layout, again
  end

  test "reports bad lines and overflow but keeps the rest" do
    layout, errors = LayoutDsl.parse("floor 1층 10x10\n수영장 1,1 2x2\n온탕 1,1\n온탕 8,8 5x5\n냉탕 1,1 2x2 뜨거움")
    assert_equal 4, errors.size
    assert_match "모르는 종류", errors[0]
    assert_match "형식", errors[1]
    assert_match "옵션", errors[2]
    assert_match "벗어나", errors[3]
    assert_equal 2, layout["floors"][0]["zones"].size
  end

  test "accepts comma sizes and code fences from AI output" do
    layout, errors = LayoutDsl.parse("```\n온탕 \"열탕\" 2,3 6,4\n```")
    assert_empty errors
    assert_equal [2, 3, 6, 4], layout["floors"][0]["zones"][0].values_at("x", "y", "w", "h")
    swapped, = LayoutDsl.parse("pool \"풀\" 6x4 2,3")
    assert_equal [2, 3, 6, 4], swapped["floors"][0]["zones"][0].values_at("x", "y", "w", "h")
  end

  test "generic shapes take any name, explicit or guessed color" do
    layout, errors = LayoutDsl.parse(<<~TXT)
      floor "실외" 40x30
      pool "인피니티 풀" 1,1 10x6
      pool "바데풀" 12,1 8x6 38도
      room "참숯 불가마" 1,10 6x5 door=e
      area "썬베드" 10,10 8x3 color=#F0B54A
      area "광장" 20,10 8x8
      mark "매표소" 0,25 3x2
    TXT
    assert_empty errors
    z = layout["floors"][0]["zones"]
    assert_equal %w[pool pool room area area mark], z.map { |x| x["type"] }
    assert_equal "#6bb8a8", z[0]["color"]
    assert_nil z[1]["color"]
    assert_equal "#8c4a3a", z[2]["color"]
    assert_equal "#f0b54a", z[3]["color"]
    assert_nil z[4]["color"]
    assert_equal layout, LayoutDsl.parse(LayoutDsl.dump(layout)).first
  end

  test "legacy layouts keep their types and get no color" do
    legacy = { "floors" => [{ "name" => "1층", "w" => 10, "h" => 10, "zones" => [{ "type" => "hot", "label" => "열탕", "x" => 1, "y" => 1, "w" => 3, "h" => 3, "temp" => 42 }] }] }
    sanitized = PlaceLayout.sanitize(legacy)
    assert_equal legacy["floors"][0]["zones"], sanitized["floors"][0]["zones"]
    assert_equal sanitized, LayoutDsl.parse(LayoutDsl.dump(sanitized)).first
  end

  test "warns about overlapping blocks" do
    _, errors = LayoutDsl.parse("pool \"바데풀\" 0,0 10x10\npool \"소아풀\" 8,8 4x4\npool \"유아풀\" 10,0 4x4")
    assert_equal ["1층: '바데풀' 블록과 '소아풀' 블록이 겹쳐요"], errors
  end

  test "zones without a floor line go to 1층" do
    layout, = LayoutDsl.parse("온탕 0,0 4x3")
    assert_equal "1층", layout["floors"][0]["name"]
  end
end

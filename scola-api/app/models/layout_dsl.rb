module LayoutDsl
  ALIASES = {
    "온탕" => "hot", "열탕" => "hot", "탕" => "hot", "냉탕" => "cold", "노천탕" => "outdoor", "노천" => "outdoor",
    "건식" => "dry", "건식사우나" => "dry", "습식" => "steam", "습식사우나" => "steam", "불한증막" => "kiln", "한증막" => "kiln",
    "소금방" => "salt", "얼음방" => "ice", "수면실" => "sleep", "휴게실" => "rest", "식당" => "food", "키즈존" => "kids",
    "헬스장" => "gym", "세신" => "seshin", "탈의실" => "locker", "샤워" => "shower", "입구" => "entrance", "계단" => "stairs",
    "풀" => "pool", "방" => "room", "구역" => "area", "표시" => "mark",
  }.freeze
  WATER_COLORS = [[/냉|찬물|아이스/, "#4a90d9"], [/노천|야외|실외|인피니티/, "#6bb8a8"]].freeze
  ROOM_COLORS = [
    [/불가마|한증막|숯/, "#8c4a3a"], [/소금/, "#e2d9c6"], [/얼음|아이스|쿨/, "#a9ddf0"], [/습식|스팀/, "#9fb7c9"],
    [/황토|건식|사우나|찜질/, "#c8955c"], [/수면/, "#7f7aa8"], [/식당|푸드|스낵|카페|매점|레스토랑/, "#f0b54a"],
    [/키즈|어린이|유아|놀이/, "#f29bb5"], [/헬스|피트니스|운동/, "#8e9aa6"], [/세신|때밀이|마사지/, "#b7a6e0"],
    [/탈의|락커|파우더/, "#c9c9c9"], [/샤워/, "#bfe3f2"],
  ].freeze
  DOOR_ALIASES = { "위" => "n", "아래" => "s", "왼쪽" => "w", "오른쪽" => "e", "없음" => "none" }.freeze
  FLOOR_RE = /\Afloor\s+(?:"([^"]*)"|(\S+))(?:\s+(\d+)\s*x\s*(\d+))?\s*\z/i
  ZONE_RE = /\A(\S+)(?:\s+"([^"]*)")?\s+(\d+)\s*([x,])\s*(\d+)\s+(\d+)\s*([x,])\s*(\d+)(.*)\z/i

  def self.parse(text)
    floors = []
    errors = []
    text.to_s.each_line.with_index(1) do |raw, no|
      line = raw.sub(/(?:\A|\s)#.*/, "").strip
      next if line.empty? || line.start_with?("```")

      if (m = FLOOR_RE.match(line))
        floors << { "name" => m[1] || m[2], "w" => m[3]&.to_i, "h" => m[4]&.to_i, "zones" => [] }.compact
      elsif (m = ZONE_RE.match(line))
        type = ALIASES[m[1]] || m[1].downcase
        next errors << "#{no}번째 줄: 모르는 종류 '#{m[1]}'" unless PlaceLayout::TYPES.include?(type)

        floors << { "name" => "1층", "zones" => [] } if floors.empty?
        pos, size = [[m[3], m[5]], [m[6], m[8]]].map { |pair| pair.map(&:to_i) }
        pos, size = size, pos if m[4].casecmp?("x") && m[7] == ","
        zone = { "type" => type, "label" => m[2] || "", "x" => pos[0], "y" => pos[1], "w" => size[0], "h" => size[1] }
        m[9].split.each do |opt|
          if (t = opt[/\A(-?\d+)(?:°C?|도)\z/, 1] || opt[/\Atemp=(-?\d+)\z/i, 1])
            zone["temp"] = t.to_i
          elsif (d = opt[/\A(?:door|문)=(\S+)\z/i, 1])
            zone["door"] = DOOR_ALIASES[d] || d.downcase
          elsif (c = opt[/\A(?:color|색)=(#\h{6})\z/i, 1])
            zone["color"] = c.downcase
          else
            errors << "#{no}번째 줄: 알 수 없는 옵션 '#{opt}'"
          end
        end
        zone["color"] ||= guess_color(type, zone["label"]) if PlaceLayout::SHAPES.include?(type)
        floors.last["zones"] << zone.compact
      else
        errors << "#{no}번째 줄: 형식이 맞지 않음 '#{line}'"
      end
    end
    floors.each do |f|
      f["w"] ||= [f["zones"].map { |z| z["x"] + z["w"] }.max.to_i + 2, PlaceLayout::MIN_SIZE].max
      f["h"] ||= [f["zones"].map { |z| z["y"] + z["h"] }.max.to_i + 2, PlaceLayout::MIN_SIZE].max
      f["zones"].each do |z|
        next if z["x"] + z["w"] <= f["w"] && z["y"] + z["h"] <= f["h"]
        errors << "#{f["name"]}: '#{z["label"].presence || z["type"]}' 블록이 층 크기(#{f["w"]}x#{f["h"]})를 벗어나 잘렸어요"
      end
      f["zones"].combination(2).each do |a, b|
        next unless a["x"] < b["x"] + b["w"] && b["x"] < a["x"] + a["w"] && a["y"] < b["y"] + b["h"] && b["y"] < a["y"] + a["h"]
        errors << "#{f["name"]}: '#{a["label"].presence || a["type"]}' 블록과 '#{b["label"].presence || b["type"]}' 블록이 겹쳐요"
      end
      errors << "#{f["name"]}: 층 크기는 최대 #{PlaceLayout::GRID_W}x#{PlaceLayout::GRID_H}m예요" if f["w"] > PlaceLayout::GRID_W || f["h"] > PlaceLayout::GRID_H
    end
    [PlaceLayout.sanitize("floors" => floors), errors]
  end

  def self.guess_color(type, label)
    table = type == "pool" ? WATER_COLORS : (type == "mark" ? [] : ROOM_COLORS)
    table.find { |re, _| label.match?(re) }&.last
  end

  def self.dump(layout)
    Array(layout&.dig("floors")).map do |f|
      head = %(floor "#{f["name"]}") + (f["w"] && f["h"] ? " #{f["w"]}x#{f["h"]}" : "")
      zones = Array(f["zones"]).map do |z|
        [z["type"], (%("#{z["label"]}") if z["label"].present?), "#{z["x"]},#{z["y"]}", "#{z["w"]}x#{z["h"]}",
         ("#{z["temp"]}도" if z["temp"]), ("door=#{z["door"]}" if z["door"]), ("color=#{z["color"]}" if z["color"])].compact.join(" ")
      end
      [head, *zones].join("\n")
    end.join("\n\n")
  end
end

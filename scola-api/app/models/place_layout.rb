module PlaceLayout
  GRID_W = 80
  GRID_H = 60
  MIN_SIZE = 6
  MAX_FLOORS = 8
  MAX_ZONES = 120
  DOORS = %w[n s e w none].freeze
  LEGACY_TYPES = %w[hot cold outdoor dry steam kiln salt ice sleep rest food kids gym seshin locker shower entrance stairs].freeze
  SHAPES = %w[pool room area mark].freeze
  TYPES = (LEGACY_TYPES + SHAPES).freeze
  COLOR_RE = /\A#\h{6}\z/

  def self.sanitize(raw)
    floors = Array(raw.is_a?(Hash) ? (raw["floors"] || raw[:floors]) : nil).first(MAX_FLOORS).filter_map do |floor|
      next unless floor.is_a?(Hash)
      w = Integer(floor["w"], exception: false)&.clamp(MIN_SIZE, GRID_W)
      h = Integer(floor["h"], exception: false)&.clamp(MIN_SIZE, GRID_H)
      zones = Array(floor["zones"]).first(MAX_ZONES).filter_map { |z| zone(z, w || GRID_W, h || GRID_H) }
      out = { "name" => floor["name"].to_s.strip.first(20).presence || "1층", "zones" => zones }
      out["w"] = w if w
      out["h"] = h if h
      out
    end
    floors.any? ? { "version" => 1, "floors" => floors } : nil
  end

  def self.zone(z, max_w, max_h)
    return unless z.is_a?(Hash) && TYPES.include?(z["type"])
    x, y, w, h = %w[x y w h].map { |k| Integer(z[k], exception: false) }
    return unless x && y && w && h && w >= 1 && h >= 1
    x = x.clamp(0, max_w - 1)
    y = y.clamp(0, max_h - 1)
    out = {
      "type" => z["type"], "label" => z["label"].to_s.strip.first(20),
      "x" => x, "y" => y, "w" => w.clamp(1, max_w - x), "h" => h.clamp(1, max_h - y),
    }
    temp = Integer(z["temp"], exception: false)
    out["temp"] = temp.clamp(-10, 120) if temp
    out["door"] = z["door"] if DOORS.include?(z["door"])
    out["color"] = z["color"].downcase if z["color"].is_a?(String) && z["color"].match?(COLOR_RE)
    out
  end
end

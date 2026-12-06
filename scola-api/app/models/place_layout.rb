module PlaceLayout
  GRID_W = 40
  GRID_H = 28
  MAX_FLOORS = 8
  MAX_ZONES = 120
  DOORS = %w[n s e w none].freeze
  TYPES = %w[hot cold outdoor dry steam kiln salt ice sleep rest food kids gym seshin locker shower entrance stairs].freeze

  def self.sanitize(raw)
    floors = Array(raw.is_a?(Hash) ? (raw["floors"] || raw[:floors]) : nil).first(MAX_FLOORS).filter_map do |floor|
      next unless floor.is_a?(Hash)
      zones = Array(floor["zones"]).first(MAX_ZONES).filter_map { |z| zone(z) }
      { "name" => floor["name"].to_s.strip.first(20).presence || "1층", "zones" => zones }
    end
    floors.any? ? { "version" => 1, "floors" => floors } : nil
  end

  def self.zone(z)
    return unless z.is_a?(Hash) && TYPES.include?(z["type"])
    x, y, w, h = %w[x y w h].map { |k| Integer(z[k], exception: false) }
    return unless x && y && w && h && w >= 1 && h >= 1
    x = x.clamp(0, GRID_W - 1)
    y = y.clamp(0, GRID_H - 1)
    out = {
      "type" => z["type"], "label" => z["label"].to_s.strip.first(20),
      "x" => x, "y" => y, "w" => w.clamp(1, GRID_W - x), "h" => h.clamp(1, GRID_H - y),
    }
    temp = Integer(z["temp"], exception: false)
    out["temp"] = temp.clamp(-10, 120) if temp
    out["door"] = z["door"] if DOORS.include?(z["door"])
    out
  end
end

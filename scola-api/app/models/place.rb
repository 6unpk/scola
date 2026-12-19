class Place < ApplicationRecord
  has_many :reviews, dependent: :destroy
  has_many :place_suggestions, dependent: :destroy
  has_many :place_events, dependent: :destroy
  has_many :bookmarks, dependent: :delete_all
  has_many :place_checks, dependent: :delete_all

  CATEGORIES = {
    "sauna" => "사우나", "bath" => "목욕탕", "jjimjilbang" => "찜질방", "spa" => "스파",
    "seshin" => "세신샵", "hotel" => "호텔", "waterpark" => "워터파크"
  }.freeze

  GWANGJU_DISTRICTS = %w[동구 서구 남구 북구 광산구].freeze

  before_save { self.address = Place.legacy_region(address); self.road_address = Place.legacy_region(road_address) }

  def self.legacy_region(addr)
    return addr unless addr&.match?(/\A전남광주(통합)?특별시\s/)
    rest = addr.sub(/\A\S+\s+/, "")
    "#{GWANGJU_DISTRICTS.include?(rest.split.first) ? '광주광역시' : '전라남도'} #{rest}"
  end

  MEMBER_FIELDS = %w[sauna_type room_count sauna_temp hot_bath_temp cold_bath_temp bath_types special_rooms amenities].freeze

  def as_json(options = {})
    json = super({ except: MEMBER_FIELDS + %w[layout blog_notes] }.merge(options || {}))
    json["has_layout"] = layout.to_h.fetch("floors", []).any? { |f| f["zones"].present? } if has_attribute?(:layout)
    if has_attribute?(:blog_notes) && (tips = visit_tips.values.flatten).any?
      json["tips_preview"] = tips.first(2)
      json["tips_count"] = tips.size
    end
    json["has_details"] = bath_types.present? || special_rooms.present? || [sauna_temp, hot_bath_temp, cold_bath_temp].any?(&:present?) if (MEMBER_FIELDS - %w[sauna_type room_count amenities]).all? { |f| has_attribute?(f) }
    json
  end

  TIP_NOISE = /스니펫|검색|집계|불명|잘림|불확실|확인 필요|제외/

  def visit_tips
    { "bring" => blog_notes["bring_or_pay"], "crowding" => blog_notes.dig("crowding", "notes"),
      "prices" => blog_notes["prices"], "etc" => blog_notes["other_useful"] }
      .transform_values { |v| Array(v).grep_v(TIP_NOISE).first(8) }.reject { |_, v| v.empty? }
  end

  def self.ransackable_attributes(auth_object = nil)
    %w[address admission_fee age_restriction amenities app_category bath_types
       blog_review_count business_hours cold_bath_temp created_at description
       gender_type has_gym has_massage has_restaurant has_sleep_room homepage
       hot_bath_temp id is_24hours kids_facility latitude longitude
       membership_available name naver_category naver_place_id open_hours
       parking parking_count phone pool_info rating review_count
       road_address room_count sauna_temp sauna_type search_keyword special_rooms
       stats_refreshed_at tags thumbnail updated_at views visitor_review_count]
  end

  scope :with_category, ->(category) { where("? = ANY(app_category)", category) }

  def self.ransackable_scopes(_auth_object = nil)
    %i[with_category]
  end

  def self.ransackable_associations(auth_object = nil)
    []
  end
end

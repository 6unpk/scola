class Ad < ApplicationRecord
  HOME = "홈".freeze
  SEARCH = "검색".freeze
  POST_PREFIX = "글:".freeze
  PER_PAGE = 3

  belongs_to :place, optional: true

  validates :starts_on, :ends_on, presence: true
  validates :position, numericality: { only_integer: true, greater_than: 0 }
  validate { errors.add(:place_id, "에 해당하는 장소가 없습니다. scola.kr/place/ 뒤의 숫자를 넣어 주세요.") unless place }
  validate { errors.add(:base, "노출 위치를 하나 이상 골라 주세요.") if targets.blank? }
  validate { errors.add(:ends_on, "은 시작일보다 빠를 수 없습니다.") if starts_on && ends_on && ends_on < starts_on }

  scope :live, -> { where(active: true).where("starts_on <= :today AND ends_on >= :today", today: Date.current) }

  def self.for(keys)
    keys = Array(keys).map(&:to_s).reject(&:blank?)
    return none if keys.empty?

    live.where("targets && ARRAY[?]::varchar[]", keys).includes(:place).order(:position, :id).limit(PER_PAGE)
  end

  def regions
    targets.select { |t| PlacesController::REGION_PREFIXES.key?(t) }
  end

  def subregions_text
    targets.select { |t| t.include?(" ") }.join(", ")
  end

  def home
    targets.include?(HOME)
  end

  def search
    targets.include?(SEARCH)
  end

  def post_ids
    targets.filter_map { |t| t.delete_prefix(POST_PREFIX).to_i if t.start_with?(POST_PREFIX) }
  end

  def placement
    Struct.new(:regions, :subregions_text, :home, :search, :post_ids).new(regions, subregions_text, home, search, post_ids)
  end

  def placement=(input)
    input = input.to_h.with_indifferent_access
    truthy = ->(value) { ActiveModel::Type::Boolean.new.cast(value) }
    self.targets = [
      Array(input[:regions]).select { |r| PlacesController::REGION_PREFIXES.key?(r) },
      input[:subregions_text].to_s.split(",").map { |s| s.split.join(" ") }.select { |s| s.include?(" ") },
      (HOME if truthy.call(input[:home])),
      (SEARCH if truthy.call(input[:search])),
      Array(input[:post_ids]).reject(&:blank?).map { |id| "#{POST_PREFIX}#{id.to_i}" }
    ].flatten.compact.uniq
  end

  def state
    return "중지" unless active
    return "예정" if starts_on > Date.current
    return "종료" if ends_on < Date.current

    "진행중"
  end

  def self.ransackable_attributes(_auth_object = nil)
    %w[id place_id starts_on ends_on active position created_at]
  end

  def self.ransackable_associations(_auth_object = nil)
    []
  end
end

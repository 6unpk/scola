class PlaceCheck < ApplicationRecord
  OPTION_COUNTS = { "sauna_heat" => 3, "cold_bath" => 3, "sleep" => 3, "solo" => 3 }.freeze

  belongs_to :place
  belongs_to :user, optional: true

  validates :question, inclusion: { in: OPTION_COUNTS.keys }
  validates :option, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validate :option_exists

  BLOG_SEEDS = {
    "sauna_heat" => %w[hot ok weak], "cold_bath" => %w[cold ok lukewarm], "sleep" => %w[good short_rest_only hard], "solo" => ["comfortable", nil, "awkward"]
  }.freeze

  def self.summary(place, voter_key)
    counts = where(place_id: place.id).group(:question, :option).count
    mine = voter_key ? where(place_id: place.id, voter_key: voter_key).pluck(:question, :option).to_h : {}
    OPTION_COUNTS.to_h do |q, n|
      seeds = BLOG_SEEDS[q] || []
      [q, { counts: Array.new(n) { |i| counts[[q, i]].to_i + (seeds[i] ? place.blog_notes.dig(q, seeds[i]).to_i : 0) }, my: mine[q] }]
    end
  end

  private

  def option_exists
    limit = OPTION_COUNTS[question]
    errors.add(:option, "가 올바르지 않습니다") if limit && option.to_i >= limit
  end
end

class AppEvent < ApplicationRecord
  KINDS = %w[banner_click app_install event_fab_click event_strip_click].freeze

  validates :kind, inclusion: { in: KINDS }
end

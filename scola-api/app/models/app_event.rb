class AppEvent < ApplicationRecord
  KINDS = %w[banner_click app_install].freeze

  validates :kind, inclusion: { in: KINDS }
end

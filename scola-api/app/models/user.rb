class User < ApplicationRecord
  # Include default devise modules. Others available are:
  # :confirmable, :lockable, :timeoutable, :trackable and :omniauthable
  devise :database_authenticatable, :registerable,
         :recoverable, :rememberable, :validatable,
         :jwt_authenticatable, jwt_revocation_strategy: JwtDenylist

  AVATARS = %w[shark towel bucket milk hourglass gauge egg mitt].freeze

  before_create { self.avatar ||= AVATARS.sample }
  validate :avatar_allowed

  has_many :students, dependent: :destroy
  has_many :lessons, dependent: :destroy
  has_many :reviews, dependent: :destroy
  has_many :bookmarks, dependent: :delete_all
  has_many :identities, dependent: :delete_all
  has_many :point_events, dependent: :delete_all
  has_many :review_comments, dependent: :destroy
  has_many :review_likes, dependent: :destroy
  has_many :reports, dependent: :delete_all
  has_many :blocks, dependent: :delete_all
  has_many :blocked_by, class_name: "Block", foreign_key: :blocked_user_id, dependent: :delete_all

  def level
    Points.level_for(points)
  end

  def banned?
    banned_at.present?
  end

  def blocked_user_ids
    blocks.pluck(:blocked_user_id)
  end

  def self.ransackable_attributes(_auth_object = nil)
    %w[admin banned_at created_at email id name]
  end

  def self.ransackable_associations(_auth_object = nil)
    []
  end

  private

  def avatar_allowed
    return if avatar.nil? || AVATARS.include?(avatar)
    base = "#{ENV['R2_PUBLIC_BASE'].to_s.chomp('/')}/avatars/"
    errors.add(:avatar, "을 바꿀 수 없습니다") unless avatar.start_with?(base) && avatar.length < 300
  end
end

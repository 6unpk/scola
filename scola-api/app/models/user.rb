class User < ApplicationRecord
  # Include default devise modules. Others available are:
  # :confirmable, :lockable, :timeoutable, :trackable and :omniauthable
  devise :database_authenticatable, :registerable,
         :recoverable, :rememberable, :validatable,
         :jwt_authenticatable, jwt_revocation_strategy: JwtDenylist

  AVATARS = %w[shark towel bucket milk hourglass gauge egg mitt].freeze

  before_create { self.avatar ||= AVATARS.sample }
  validates :avatar, inclusion: { in: AVATARS }, allow_nil: true

  has_many :students, dependent: :destroy
  has_many :lessons, dependent: :destroy
  has_many :reviews, dependent: :destroy
  has_many :bookmarks, dependent: :delete_all
  has_many :review_comments, dependent: :destroy
  has_many :review_likes, dependent: :destroy
  has_many :reports, dependent: :delete_all
  has_many :blocks, dependent: :delete_all
  has_many :blocked_by, class_name: "Block", foreign_key: :blocked_user_id, dependent: :delete_all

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
end

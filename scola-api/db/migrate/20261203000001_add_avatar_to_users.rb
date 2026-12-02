class AddAvatarToUsers < ActiveRecord::Migration[7.2]
  AVATARS = %w[shark towel bucket milk hourglass gauge egg mitt].freeze

  def up
    add_column :users, :avatar, :string
    execute <<~SQL
      UPDATE users SET avatar = (ARRAY[#{AVATARS.map { |a| "'#{a}'" }.join(',')}])[1 + floor(random() * #{AVATARS.size})::int]
    SQL
  end

  def down
    remove_column :users, :avatar
  end
end

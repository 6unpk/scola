class AddCommunityToReviews < ActiveRecord::Migration[7.2]
  def change
    change_table :reviews do |t|
      t.string :category, null: false, default: "visit"
      t.string :images, array: true, null: false, default: []
      t.integer :likes_count, null: false, default: 0
      t.integer :comments_count, null: false, default: 0
      t.datetime :hidden_at
    end
    change_column_null :reviews, :place_id, true
    add_index :reviews, [:category, :id]

    add_column :users, :banned_at, :datetime
    add_column :users, :community_agreed_at, :datetime

    create_table :review_comments do |t|
      t.references :review, null: false, foreign_key: true
      t.references :user, null: false, foreign_key: true
      t.text :body, null: false
      t.datetime :hidden_at
      t.timestamps
    end

    create_table :review_likes do |t|
      t.references :review, null: false, foreign_key: true
      t.references :user, null: false, foreign_key: true
      t.timestamps
    end
    add_index :review_likes, [:review_id, :user_id], unique: true

    create_table :reports do |t|
      t.references :user, null: false, foreign_key: true
      t.references :target, polymorphic: true, null: false
      t.string :reason
      t.datetime :resolved_at
      t.timestamps
    end
    add_index :reports, [:user_id, :target_type, :target_id], unique: true

    create_table :blocks do |t|
      t.references :user, null: false, foreign_key: true
      t.references :blocked_user, null: false, foreign_key: { to_table: :users }
      t.timestamps
    end
    add_index :blocks, [:user_id, :blocked_user_id], unique: true
  end
end

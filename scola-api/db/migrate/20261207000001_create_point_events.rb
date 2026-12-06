class CreatePointEvents < ActiveRecord::Migration[7.2]
  def change
    create_table :point_events do |t|
      t.references :user, null: false, foreign_key: true
      t.string :kind, null: false
      t.integer :points, null: false
      t.references :source, polymorphic: true, null: false
      t.datetime :created_at, null: false
    end
    add_index :point_events, [:user_id, :kind, :source_type, :source_id], unique: true, name: "index_point_events_unique_award"
    add_index :point_events, [:user_id, :created_at]
    add_column :users, :points, :integer, null: false, default: 0
  end
end

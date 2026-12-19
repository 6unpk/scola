class CreateAppEvents < ActiveRecord::Migration[7.2]
  def change
    create_table :app_events do |t|
      t.string :kind, null: false
      t.string :path
      t.datetime :created_at, null: false
    end
    add_index :app_events, %i[kind created_at]
  end
end

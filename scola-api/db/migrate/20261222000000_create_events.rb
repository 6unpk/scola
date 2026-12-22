class CreateEvents < ActiveRecord::Migration[7.2]
  def change
    create_table :events do |t|
      t.integer :round, null: false
      t.string :title, null: false
      t.datetime :starts_at, null: false
      t.datetime :ends_at, null: false
      t.integer :winners, null: false, default: 5
      t.boolean :published, null: false, default: false
      t.text :prize_note
      t.timestamps
    end
    add_index :events, :round, unique: true

    create_table :event_prizes do |t|
      t.references :event, null: false, foreign_key: true
      t.references :place, null: false, foreign_key: true
      t.string :label, null: false, default: "입장권 1장"
      t.timestamps
    end
  end
end

class CreateAds < ActiveRecord::Migration[7.2]
  def change
    create_table :ads do |t|
      t.references :place, null: false, foreign_key: true
      t.string :targets, array: true, null: false, default: []
      t.date :starts_on, null: false
      t.date :ends_on, null: false
      t.integer :position, null: false, default: 1
      t.boolean :active, null: false, default: true
      t.text :memo
      t.integer :views_count, null: false, default: 0
      t.integer :clicks_count, null: false, default: 0
      t.timestamps
    end
  end
end

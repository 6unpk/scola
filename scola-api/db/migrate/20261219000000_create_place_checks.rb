class CreatePlaceChecks < ActiveRecord::Migration[7.2]
  def change
    create_table :place_checks do |t|
      t.references :place, null: false, foreign_key: true
      t.references :user, foreign_key: true
      t.string :question, null: false
      t.integer :option, null: false
      t.string :voter_key, null: false
      t.timestamps
    end
    add_index :place_checks, %i[place_id question voter_key], unique: true
  end
end

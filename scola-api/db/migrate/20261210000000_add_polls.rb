class AddPolls < ActiveRecord::Migration[7.2]
  def change
    add_column :reviews, :poll_options, :string, array: true, default: [], null: false

    create_table :poll_votes do |t|
      t.references :review, null: false, foreign_key: true
      t.references :user, foreign_key: { on_delete: :nullify }
      t.integer :option, null: false
      t.string :voter_key, null: false
      t.timestamps
    end
    add_index :poll_votes, [:review_id, :voter_key], unique: true
  end
end

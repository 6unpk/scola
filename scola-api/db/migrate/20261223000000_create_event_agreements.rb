class CreateEventAgreements < ActiveRecord::Migration[7.2]
  def change
    create_table :event_agreements do |t|
      t.references :event, foreign_key: true
      t.references :place, foreign_key: true
      t.string :company, null: false
      t.string :representative, null: false
      t.string :business_number
      t.string :phone, null: false
      t.string :email
      t.string :ticket, null: false
      t.text :conditions
      t.string :delivery
      t.text :signature, null: false
      t.text :terms, null: false
      t.string :ip
      t.timestamps
    end
  end
end

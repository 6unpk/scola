class CreatePartnerInquiries < ActiveRecord::Migration[7.2]
  def change
    create_table :partner_inquiries do |t|
      t.string :company, null: false
      t.string :contact_name
      t.string :phone
      t.string :email
      t.text :message
      t.string :status, null: false, default: "new"
      t.text :note
      t.timestamps
    end
    add_index :partner_inquiries, %i[status created_at]
  end
end

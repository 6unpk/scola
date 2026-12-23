class AddPartnerToEventPrizes < ActiveRecord::Migration[7.2]
  def change
    add_column :event_prizes, :partner, :boolean, null: false, default: false
  end
end

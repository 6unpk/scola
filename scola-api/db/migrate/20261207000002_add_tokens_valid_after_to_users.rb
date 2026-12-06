class AddTokensValidAfterToUsers < ActiveRecord::Migration[7.2]
  def change
    add_column :users, :tokens_valid_after, :datetime
  end
end

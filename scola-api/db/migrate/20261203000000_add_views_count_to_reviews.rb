class AddViewsCountToReviews < ActiveRecord::Migration[7.2]
  def change
    add_column :reviews, :views_count, :integer, null: false, default: 0
  end
end

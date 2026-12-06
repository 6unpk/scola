class AddLayoutToPlaces < ActiveRecord::Migration[7.2]
  def change
    add_column :places, :layout, :jsonb
    add_column :places, :layout_updated_at, :datetime
  end
end

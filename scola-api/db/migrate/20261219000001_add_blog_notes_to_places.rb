class AddBlogNotesToPlaces < ActiveRecord::Migration[7.2]
  def change
    add_column :places, :blog_notes, :jsonb, default: {}, null: false
  end
end

ActiveAdmin.register Review do
  menu label: "커뮤니티 글", parent: "콘텐츠", priority: 2
  actions :index, :show, :destroy

  includes :place, :user

  scope("전체", :all, default: true)
  scope("숨김", :hidden) { |s| s.where.not(hidden_at: nil) }

  member_action :hide, method: :put do
    resource.hide!
    redirect_back fallback_location: admin_review_path(resource), notice: "숨겼습니다."
  end

  member_action :unhide, method: :put do
    resource.update_columns(hidden_at: nil)
    resource.send(:refresh_place_rating)
    redirect_back fallback_location: admin_review_path(resource), notice: "다시 보이게 했습니다."
  end

  index do
    selectable_column
    id_column
    column("말머리") { |review| Review::CATEGORY_LABELS[review.category] }
    column("장소") { |review| review.place && link_to(review.place.name, admin_place_path(review.place)) }
    column("작성자") { |review| review.user ? link_to(review.display_name, admin_user_path(review.user)) : review.display_name }
    column("별점") { |review| review.rating }
    column("내용") { |review| review.body.to_s.truncate(80) }
    column("사진") { |review| review.images.size }
    column("신고") { |review| review.reports.size }
    column("상태") { |review| review.hidden_at ? status_tag("숨김", class: "red") : "" }
    column("작성일", sortable: :created_at) { |review| review.created_at.strftime("%Y-%m-%d") }
    actions do |review|
      if review.hidden_at
        item "보이기", unhide_admin_review_path(review), method: :put, class: "member_link"
      else
        item "숨기기", hide_admin_review_path(review), method: :put, class: "member_link"
      end
    end
  end

  show do
    attributes_table do
      row("말머리") { |review| Review::CATEGORY_LABELS[review.category] }
      row("작성자") { |review| review.user ? link_to(review.display_name, admin_user_path(review.user)) : review.display_name }
      row :place
      row :rating
      row :body
      row("사진") { |review| safe_join(review.images.map { |url| link_to(image_tag(url, height: 120), url, target: "_blank") }, " ") }
      row :likes_count
      row :comments_count
      row :hidden_at
      row :created_at
    end
    panel "신고" do
      table_for resource.reports.includes(:user).order(created_at: :desc) do
        column("신고자") { |r| r.user.name }
        column("사유") { |r| r.reason }
        column("일시") { |r| r.created_at.strftime("%Y-%m-%d %H:%M") }
      end
    end
    panel "댓글" do
      table_for resource.comments.includes(:user).order(:id) do
        column("작성자") { |c| link_to(c.user.name, admin_user_path(c.user)) }
        column("내용") { |c| c.body }
        column("상태") { |c| c.hidden_at ? "숨김" : "" }
        column("") { |c| link_to("댓글 관리", admin_review_comment_path(c)) }
      end
    end
  end

  filter :category, as: :select, collection: -> { Review::CATEGORY_LABELS.invert }, label: "말머리"
  filter :body_cont, label: "내용"
  filter :author_name_cont, label: "작성자"
  filter :rating
  filter :created_at
end

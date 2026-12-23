ActiveAdmin.register ReviewComment do
  menu label: "커뮤니티 댓글", parent: "콘텐츠", priority: 3
  actions :index, :show, :destroy

  includes :user, :review

  member_action :hide, method: :put do
    resource.hide!
    redirect_back fallback_location: admin_review_comment_path(resource), notice: "숨겼습니다."
  end

  member_action :unhide, method: :put do
    resource.update_columns(hidden_at: nil)
    redirect_back fallback_location: admin_review_comment_path(resource), notice: "다시 보이게 했습니다."
  end

  index do
    id_column
    column("글") { |c| link_to("##{c.review_id}", admin_review_path(c.review_id)) }
    column("작성자") { |c| link_to(c.user.name, admin_user_path(c.user)) }
    column("내용") { |c| c.body.truncate(80) }
    column("상태") { |c| c.hidden_at ? status_tag("숨김", class: "red") : "" }
    column("작성일", sortable: :created_at) { |c| c.created_at.strftime("%Y-%m-%d %H:%M") }
    actions do |c|
      if c.hidden_at
        item "보이기", unhide_admin_review_comment_path(c), method: :put, class: "member_link"
      else
        item "숨기기", hide_admin_review_comment_path(c), method: :put, class: "member_link"
      end
    end
  end

  filter :body_cont, label: "내용"
  filter :created_at
end

ActiveAdmin.register User do
  menu label: "회원", priority: 8
  actions :index, :show

  includes :reviews

  member_action :ban, method: :put do
    resource.update!(banned_at: Time.current)
    resource.reviews.where(hidden_at: nil).find_each(&:hide!)
    resource.review_comments.where(hidden_at: nil).update_all(hidden_at: Time.current)
    redirect_back fallback_location: admin_user_path(resource), notice: "이용을 제한하고 글과 댓글을 숨겼습니다."
  end

  member_action :unban, method: :put do
    resource.update!(banned_at: nil)
    redirect_back fallback_location: admin_user_path(resource), notice: "이용 제한을 풀었습니다. 숨긴 글은 그대로입니다."
  end

  action_item :ban, only: :show do
    if resource.banned_at
      link_to "이용 제한 해제", unban_admin_user_path(resource), method: :put
    else
      link_to "이용 제한", ban_admin_user_path(resource), method: :put, data: { confirm: "이 회원의 커뮤니티 이용을 막고 글과 댓글을 모두 숨길까요?" }
    end
  end

  index do
    id_column
    column :email
    column :name
    column("리뷰") { |user| user.reviews.size }
    column :admin
    column("제한") { |user| user.banned_at ? status_tag("제한", class: "red") : "" }
    column("가입일", sortable: :created_at) { |user| user.created_at.strftime("%Y-%m-%d") }
    actions
  end

  filter :email_cont, label: "이메일"
  filter :name_cont, label: "이름"
  filter :admin
  filter :banned_at
  filter :created_at

  sidebar "최근 90일 일별 가입", only: :index do
    text_node column_chart(AdminMetrics.by_day(User.all, 90), height: "160px")
  end

  show do
    attributes_table do
      row :id
      row :email
      row :name
      row :admin
      row :banned_at
      row :community_agreed_at
      row :created_at
      row("리뷰 수") { |user| user.reviews.count }
    end
  end
end

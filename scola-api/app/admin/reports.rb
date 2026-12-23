ActiveAdmin.register Report do
  menu label: "신고", parent: "콘텐츠", priority: 4
  actions :index

  includes :user, :target

  scope("처리 전", :open, default: true)
  scope("전체", :all)

  member_action :resolve, method: :put do
    Report.where(target: resource.target).update_all(resolved_at: Time.current)
    redirect_back fallback_location: admin_reports_path, notice: "처리 완료로 표시했습니다."
  end

  index do
    column("대상") do |r|
      if r.target_type == "Review"
        link_to("글 ##{r.target_id}", admin_review_path(r.target_id))
      else
        link_to("댓글 ##{r.target_id}", admin_review_comment_path(r.target_id))
      end
    end
    column("내용") { |r| r.target&.body.to_s.truncate(60) }
    column("누적 신고") { |r| Report.where(target_type: r.target_type, target_id: r.target_id).count }
    column("상태") { |r| r.target&.hidden_at ? status_tag("숨김", class: "red") : "" }
    column("신고자") { |r| r.user.name }
    column("사유") { |r| r.reason }
    column("신고일", sortable: :created_at) { |r| r.created_at.strftime("%Y-%m-%d %H:%M") }
    column("") { |r| r.resolved_at ? "처리됨" : link_to("처리 완료", resolve_admin_report_path(r), method: :put) }
  end

  filter :target_type, as: :select, collection: [["글", "Review"], ["댓글", "ReviewComment"]], label: "대상"
  filter :created_at
end

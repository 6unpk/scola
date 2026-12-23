ActiveAdmin.register PartnerInquiry do
  menu label: "제휴 문의", parent: "이벤트, 제휴", priority: 3
  actions :index, :show, :edit, :update, :destroy
  permit_params :status, :note
  config.sort_order = "created_at_desc"

  scope("신규", :fresh, default: true) { |s| s.where(status: "new") }
  scope("연락함", :contacted) { |s| s.where(status: "contacted") }
  scope("완료", :done) { |s| s.where(status: "done") }
  scope("전체", :all)

  filter :company_cont, label: "업체명"
  filter :created_at

  index do
    id_column
    column("업체명") { |i| i.company }
    column("담당자") { |i| i.contact_name }
    column("전화") { |i| i.phone }
    column("이메일") { |i| i.email }
    column("내용") { |i| i.message.to_s.truncate(50) }
    column("상태") { |i| PartnerInquiry::STATUSES[i.status] }
    column("접수") { |i| i.created_at.strftime("%Y-%m-%d %H:%M") }
    actions
  end

  show title: proc { |i| i.company } do
    attributes_table do
      row("업체명") { |i| i.company }
      row("담당자") { |i| i.contact_name }
      row("전화") { |i| i.phone }
      row("이메일") { |i| i.email }
      row("내용") { |i| simple_format(i.message) }
      row("상태") { |i| PartnerInquiry::STATUSES[i.status] }
      row("메모") { |i| simple_format(i.note) }
      row("접수") { |i| i.created_at.strftime("%Y-%m-%d %H:%M") }
    end
  end

  form do |f|
    f.inputs "처리" do
      f.input :status, label: "상태", as: :select, collection: PartnerInquiry::STATUSES.invert, include_blank: false
      f.input :note, label: "메모", as: :text, input_html: { rows: 4 }
    end
    f.actions
  end
end

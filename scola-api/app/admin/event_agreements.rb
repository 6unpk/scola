ActiveAdmin.register EventAgreement do
  menu label: "참여 동의서", parent: "이벤트, 제휴", priority: 2
  actions :index, :show, :destroy
  config.sort_order = "created_at_desc"

  filter :company_cont, label: "업장명"
  filter :created_at

  index do
    id_column
    column("업장명") { |a| a.company }
    column("대표자") { |a| a.representative }
    column("전화") { |a| a.phone }
    column("이용권") { |a| a.ticket }
    column("이벤트") { |a| a.event&.title }
    column("서명 일시") { |a| a.created_at.strftime("%Y-%m-%d %H:%M") }
    actions
  end

  show title: proc { |a| "#{a.company} 참여 동의서" } do
    attributes_table do
      row("이벤트") { |a| a.event ? link_to(a.event.title, admin_event_path(a.event)) : "-" }
      row("업장명") { |a| a.company }
      row("장소 번호") { |a| a.place_id || "-" }
      row("대표자") { |a| a.representative }
      row("사업자등록번호") { |a| a.business_number }
      row("전화") { |a| a.phone }
      row("이메일") { |a| a.email }
      row("이용권") { |a| a.ticket }
      row("사용 조건") { |a| simple_format(a.conditions) }
      row("전달 방식") { |a| a.delivery }
      row("서명") { |a| image_tag(a.signature, style: "max-width:320px;border:1px solid #ddd;background:#fff;") }
      row("서명 일시") { |a| a.created_at.strftime("%Y-%m-%d %H:%M:%S") }
      row("접속 주소") { |a| a.ip }
      row("동의한 내용") { |a| simple_format(a.terms) }
    end
  end
end

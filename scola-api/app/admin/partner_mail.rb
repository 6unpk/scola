ActiveAdmin.register_page "Partner Mail" do
  menu label: "제휴 메일", parent: "이벤트, 제휴", priority: 4

  content title: "제휴 메일" do
    query = params[:name].to_s.strip
    place = Place.find_by(id: query) if query.match?(/\A\d+\z/)
    name = place&.name || query
    matches = query.present? && place.nil? ? Place.where("name ILIKE ?", "%#{Place.sanitize_sql_like(query)}%").order(visitor_review_count: :desc).limit(8) : []

    panel "업장 고르기" do
      form(action: admin_partner_mail_path, method: :get) do
        input(type: :text, name: :name, value: query, placeholder: "업장명 또는 장소 번호", style: "width:320px;margin-right:8px;")
        input(type: :submit, value: "메일 만들기")
      end
      if matches.any?
        para "DB에 있는 장소 (누르면 등록된 이름으로 바뀝니다)", style: "margin-top:12px;"
        ul { matches.each { |m| li { link_to("#{m.name} (#{(m.road_address || m.address).to_s.split.first(2).join(' ')})", admin_partner_mail_path(name: m.id)) } } }
      end
    end

    if name.present?
      panel "제목" do
        div(id: "partner-mail-subject", style: "font-size:15px;margin-bottom:10px;") { text_node PartnerMail.subject(name) }
        button("제목 복사", type: :button, "data-copy-text": "partner-mail-subject")
      end

      panel "참여 동의서 전용 링크" do
        para "이 업장만 열 수 있는 링크입니다. 참여하겠다고 회신한 업장에 메일로 보내 주세요.", style: "margin-bottom:8px;"
        div(id: "partner-agreement-link", style: "font-size:13px;word-break:break-all;margin-bottom:10px;") { text_node EventAgreement.link(name, place&.id) }
        button("링크 복사", type: :button, "data-copy-text": "partner-agreement-link")
      end

      panel "본문" do
        div(style: "margin-bottom:14px;") do
          button("서식 포함 복사 (메일 작성창에 붙여넣기)", type: :button, "data-copy-html": "partner-mail-html", style: "margin-right:8px;")
          button("텍스트만 복사", type: :button, "data-copy-text": "partner-mail-text")
          span(id: "partner-mail-status", style: "margin-left:12px;color:#2e7d32;")
        end
        div(id: "partner-mail-html") { text_node PartnerMail.html(name).html_safe }
        pre(id: "partner-mail-text", style: "display:none;") { text_node PartnerMail.text(name) }
      end

      script do
        text_node <<~JS.html_safe
          document.addEventListener('click', function (event) {
            var button = event.target.closest('[data-copy-html],[data-copy-text]');
            if (!button) return;
            var asHtml = button.hasAttribute('data-copy-html');
            var node = document.getElementById(button.getAttribute(asHtml ? 'data-copy-html' : 'data-copy-text'));
            var done = function () { document.getElementById('partner-mail-status').textContent = '복사했습니다'; };
            if (asHtml) {
              navigator.clipboard.write([new ClipboardItem({
                'text/html': new Blob([node.innerHTML], { type: 'text/html' }),
                'text/plain': new Blob([document.getElementById('partner-mail-text').textContent], { type: 'text/plain' })
              })]).then(done);
            } else {
              navigator.clipboard.writeText(node.textContent).then(done);
            }
          });
        JS
      end
    end
  end
end

module PartnerMail
  INTRO = [
    "안녕하십니까.",
    "사우나, 찜질방 정보 서비스 스콜라(scola.kr)를 운영하는 박준우입니다.",
    "%{name}에 저희 스콜라 후기 이벤트 제휴를 제안드리고자 연락드립니다.",
  ].freeze

  SECTIONS = [
    ["스콜라 소개", ["전국 사우나, 찜질방의 요금, 시설, 이용 후기를 모아 보여 드리는 서비스입니다."], []],
    ["제안 내용", ["2027년 1월, 이용 후기를 작성한 분께 사우나 이용권을 드리는 이벤트를 진행합니다.", "%{name}%{eul} 참여 업장으로 모시고자 합니다."], []],
    ["요청드리는 사항", [], ["제휴 무료 입장권 1장 제공"]],
    ["스콜라가 제공해 드리는 사항", [], [
      "이벤트 페이지에 %{name} 소개 및 노출 (스콜라를 통해 무료 마케팅 효과로 월간 페이지뷰 2만회 이상을 꾸준히 기록할 수 있습니다.)",
      "네이버 검색을 통해 유입되는 모든 사용자에게 해당 업장 이벤트 배너 상시 노출",
      "당첨자가 직접 방문한 뒤 작성한 후기를 %{name} 페이지에 게시",
      "이벤트 종료 후 조회수, 전화, 길찾기 연결 수를 정리한 결과 보고",
      "별도 추가 비용 없음",
    ]],
    ["진행 방식", [], ["이용권 형태(지류, 문자 등)는 업장에서 편하신 방식에 맞추겠습니다.", "평일 한정 등 사용 조건은 대표님께서 정하실 수 있습니다."]],
    ["회신 방법", ["참여를 원하시면 본 메일에 \"참여\"라고 회신해 주시기 바랍니다. 관련해 후속 절차를 곧바로 안내해드리겠습니다."], []],
  ].freeze

  OUTRO = ["전화 상담 혹은 기타 궁금한 사항 문의를 원하시면 아래 번호로 연락 주시면 감사하겠습니다.", "긴 글 읽어 주셔서 감사합니다."].freeze
  LOGO_URL = "https://scola.kr/brand/logo.png".freeze
  SIGNATURE = ["박준우 드림", "스콜라 (scola.kr)", "전화 01082347803", "이메일 pkjoho95@gmail.com"].freeze

  module_function

  def eul(name)
    last = name.to_s.strip[-1].to_s.ord
    last.between?(0xAC00, 0xD7A3) && ((last - 0xAC00) % 28).zero? ? "를" : "을"
  end

  def subject(name)
    "[스콜라] #{name} 후기 이벤트 제휴 제안드립니다"
  end

  def text(name)
    fill = ->(line) { format(line, name: name, eul: eul(name)) }
    parts = ["#{name} 대표님께", INTRO.map(&fill).join("\n")]
    SECTIONS.each_with_index do |(title, lines, bullets), i|
      parts << (["#{i + 1}. #{title}"] + lines.map(&fill) + bullets.map { |b| "- #{fill.call(b)}" }).join("\n")
    end
    (parts + OUTRO + [SIGNATURE.join("\n")]).join("\n\n")
  end

  def html(name)
    fill = ->(line) { ERB::Util.h(format(line, name: name, eul: eul(name))) }
    para = "margin:0 0 6px;font-size:15px;line-height:1.7;color:#333333;"
    sections = SECTIONS.each_with_index.map do |(title, lines, bullets), i|
      body = lines.map { |l| %(<p style="#{para}">#{fill.call(l)}</p>) }.join
      body += %(<ul style="margin:0;padding:0 0 0 20px;">#{bullets.map { |b| %(<li style="#{para}">#{fill.call(b)}</li>) }.join}</ul>) if bullets.any?
      %(<tr><td style="padding:18px 28px 0;"><p style="margin:0 0 8px;font-size:16px;font-weight:bold;color:#A62121;">#{i + 1}. #{ERB::Util.h(title)}</p>#{body}</td></tr>)
    end.join
    <<~HTML.delete("\n")
      <table cellpadding="0" cellspacing="0" border="0" width="600" style="width:600px;max-width:100%;border:1px solid #E8E8E8;border-radius:10px;font-family:'Apple SD Gothic Neo','Malgun Gothic',sans-serif;background:#FFFFFF;">
      <tr><td align="center" style="padding:26px 28px 22px;background:#0D0D0D;border-radius:10px 10px 0 0;border-bottom:4px solid #A62121;"><a href="https://scola.kr" style="text-decoration:none;"><img src="#{LOGO_URL}" width="200" height="56" alt="스콜라 SCOLA" style="display:block;border:0;width:200px;height:56px;"></a></td></tr>
      <tr><td style="padding:26px 28px 0;"><p style="margin:0 0 14px;font-size:18px;font-weight:bold;color:#0D0D0D;">#{ERB::Util.h(name)} 대표님께</p>#{INTRO.map { |l| %(<p style="#{para}">#{fill.call(l)}</p>) }.join}</td></tr>
      #{sections}
      <tr><td style="padding:22px 28px 0;">#{OUTRO.map { |l| %(<p style="#{para}margin-bottom:12px;">#{ERB::Util.h(l)}</p>) }.join}</td></tr>
      <tr><td style="padding:16px 28px 26px;"><table cellpadding="0" cellspacing="0" border="0" width="100%"><tr><td width="132" valign="middle" style="padding:16px 0 16px 16px;background:#F7F7F7;border-left:3px solid #A62121;"><img src="#{LOGO_URL}" width="116" height="33" alt="스콜라" style="display:block;border:0;width:116px;height:33px;"></td><td valign="middle" style="padding:14px 16px;background:#F7F7F7;">#{SIGNATURE.each_with_index.map { |l, i| %(<p style="margin:0;font-size:14px;line-height:1.7;color:#333333;#{'font-weight:bold;' if i.zero?}">#{ERB::Util.h(l)}</p>) }.join}</td></tr></table></td></tr>
      </table>
    HTML
  end
end

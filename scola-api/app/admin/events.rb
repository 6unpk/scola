ActiveAdmin.register Event do
  menu label: "이벤트", parent: "이벤트, 제휴", priority: 1
  config.filters = false
  config.sort_order = "round_desc"

  permit_params :round, :title, :starts_at, :ends_at, :winners, :published, :prize_note,
                prizes_attributes: %i[id place_id label partner _destroy]

  index do
    column("회차", :round)
    column("제목", :title)
    column("시작") { |e| e.starts_at.strftime("%Y-%m-%d %H:%M") }
    column("종료") { |e| e.ends_at.strftime("%Y-%m-%d %H:%M") }
    column("당첨 인원", :winners)
    column("공개", :published)
    column("참여자") { |e| e.ranking.size }
    actions
  end

  show title: proc { |e| "#{e.round}회차 #{e.title}" } do
    attributes_table do
      row("회차") { |e| e.round }
      row("제목") { |e| e.title }
      row("기간") { |e| "#{e.starts_at.strftime('%Y-%m-%d %H:%M')} - #{e.ends_at.strftime('%Y-%m-%d %H:%M')}" }
      row("당첨 인원") { |e| e.winners }
      row("공개") { |e| e.published }
      row("이용권 안내") { |e| e.prize_note }
    end

    panel "이용권 제공 업장" do
      table_for resource.prizes.includes(:place) do
        column("장소") { |prize| link_to(prize.place.name, admin_place_path(prize.place_id)) }
        column("이용권") { |prize| prize.label }
        column("공식 제휴") { |prize| prize.partner ? "예" : "" }
      end
    end

    panel "순위 (후기 점수만, 운영자 제외)" do
      rows = resource.ranking.first(50)
      users = User.where(id: rows.map(&:first)).index_by(&:id)
      counts = PointEvent.where(kind: "visit_post", user_id: users.keys, created_at: resource.starts_at..resource.ends_at).group(:user_id).count
      table_for rows.each_with_index.to_a do
        column("순위") { |(_, _, _), i| i < resource.winners ? "#{i + 1} (당첨권)" : i + 1 }
        column("회원") { |(id, _, _), _| link_to(users[id].name.presence || "##{id}", admin_user_path(id)) }
        column("이메일") { |(id, _, _), _| users[id].email }
        column("점수") { |(_, points, _), _| points }
        column("후기 수") { |(id, _, _), _| counts[id].to_i }
        column("마지막 적립") { |(_, _, last_at), _| last_at.in_time_zone.strftime("%Y-%m-%d %H:%M") }
        column("쓴 글") { |(id, _, _), _| link_to("보기", admin_reviews_path(q: { user_id_eq: id, created_at_gteq: resource.starts_at.to_date })) }
      end
    end
  end

  form do |f|
    f.semantic_errors(*f.object.errors.attribute_names)
    f.inputs "이벤트" do
      f.input :round, label: "회차"
      f.input :title, label: "제목"
      f.input :starts_at, label: "시작", as: :datetime_picker
      f.input :ends_at, label: "종료", as: :datetime_picker
      f.input :winners, label: "당첨 인원"
      f.input :published, label: "공개 (가장 최근에 시작하는 공개 이벤트가 /event 에 나옵니다)"
      f.input :prize_note, label: "이용권 안내 문구", as: :text, input_html: { rows: 3 }
    end
    f.inputs "이용권 제공 업장" do
      f.has_many :prizes, allow_destroy: true, new_record: "업장 추가", heading: false do |prize|
        prize.input :place_id, label: "장소 번호 (scola.kr/place/ 뒤의 숫자)", as: :number
        prize.input :label, label: "이용권"
        prize.input :partner, label: "스콜라 공식 제휴 뱃지 표시"
      end
    end
    f.actions
  end
end

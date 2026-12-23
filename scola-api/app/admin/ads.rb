ActiveAdmin.register Ad do
  menu label: "광고", parent: "이벤트, 제휴", priority: 5
  config.filters = false
  config.sort_order = "position_asc"

  permit_params :place_id, :starts_on, :ends_on, :position, :active, :memo,
                placement: [:subregions_text, :home, :search, { regions: [], post_ids: [] }]

  controller do
    def scoped_collection
      super.includes(:place)
    end
  end

  where_shown = lambda do |ad|
    posts = ad.post_ids.any? ? ["매거진 글 #{ad.post_ids.size}편"] : []
    (ad.regions + ad.subregions_text.split(", ") + [(Ad::HOME if ad.home), (Ad::SEARCH if ad.search)].compact + posts).join(", ")
  end

  index do
    column("순서", :position)
    column("업장") { |ad| link_to(ad.place.name, admin_ad_path(ad)) }
    column("노출 위치") { |ad| where_shown.call(ad) }
    column("기간") { |ad| "#{ad.starts_on} - #{ad.ends_on}" }
    column("상태") { |ad| status_tag(ad.state, class: ad.state == "진행중" ? "yes" : "no") }
    column("노출", :views_count)
    column("클릭", :clicks_count)
    column("클릭률") { |ad| ad.views_count.positive? ? "#{(ad.clicks_count * 100.0 / ad.views_count).round(1)}%" : "-" }
    actions
  end

  show title: proc { |ad| "#{ad.place.name} 광고" } do
    attributes_table do
      row("업장") { |ad| link_to(ad.place.name, "https://scola.kr/place/#{ad.place_id}", target: "_blank", rel: "noopener") }
      row("노출 위치") { |ad| where_shown.call(ad) }
      row("매거진 글") { |ad| safe_join(Post.where(id: ad.post_ids).map(&:title), tag.br) }
      row("기간") { |ad| "#{ad.starts_on} - #{ad.ends_on}" }
      row("순서") { |ad| ad.position }
      row("상태") { |ad| ad.state }
      row("노출 수") { |ad| ad.views_count }
      row("클릭 수") { |ad| ad.clicks_count }
      row("메모") { |ad| simple_format(ad.memo) }
    end
  end

  form do |f|
    f.semantic_errors(*f.object.errors.attribute_names)
    f.inputs "광고" do
      f.input :place_id, label: "장소 번호 (scola.kr/place/ 뒤의 숫자)", as: :number
      f.input :starts_on, label: "시작일", as: :datepicker
      f.input :ends_on, label: "종료일", as: :datepicker
      f.input :position, label: "순서 (작을수록 위, 한 화면에 최대 #{Ad::PER_PAGE}개)"
      f.input :active, label: "켜기 (끄면 기간 안이라도 나오지 않습니다)"
      f.input :memo, label: "메모 (계약 금액, 담당자 등)", as: :text, input_html: { rows: 3 }
    end
    f.inputs "노출 위치", for: :placement do |p|
      ad = f.object
      p.input :regions, label: "지역 페이지 (시도). 그 시도의 시군구 페이지와 검색에도 나옵니다", as: :check_boxes,
                        collection: PlacesController::REGION_PREFIXES.keys.map { |r| [r, r, { checked: ad.regions.include?(r) }] }
      p.input :subregions_text, as: :string, label: "시군구 페이지만 (쉼표로 구분, 예: 서울 강남구, 경기 성남시)", input_html: { value: ad.subregions_text }
      p.input :home, label: "홈 추천 구역", as: :boolean, input_html: { checked: ad.home }
      p.input :search, label: "검색 결과 전체 (지역을 고르지 않은 검색 포함)", as: :boolean, input_html: { checked: ad.search }
      p.input :post_ids, label: "매거진 글", as: :check_boxes,
                         collection: Post.order(id: :desc).map { |post| [post.title, post.id, { checked: ad.post_ids.include?(post.id) }] }
    end
    f.actions
  end
end

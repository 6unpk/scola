class PlacesController < ApplicationController
  skip_before_action :verify_authenticity_token
  before_action :require_admin_user, only: :update
  SEARCH_FILTER_PARAMS = %i[category region subregion is_24hours has_restaurant has_sleep_room has_massage has_gym kids_facility].freeze
  before_action :set_place, only: [:show, :update]

  SEARCH_REGION_ALIASES = {
    '강원' => ['강원특별자치도', '강원도'],
    '전북' => ['전북특별자치도', '전라북도'],
    '전라도' => ['전북특별자치도', '전라북도', '전라남도'],
    '전남광주' => ['광주광역시', '전라남도'],
    '전남광주통합특별시' => ['광주광역시', '전라남도'],
    '경상도' => ['경상북도', '경상남도'],
    '충청도' => ['충청북도', '충청남도'],
    '제주도' => ['제주특별자치도'],
    '강원도' => ['강원특별자치도', '강원도'],
    '전라북도' => ['전북특별자치도', '전라북도'],
    '서울시' => ['서울특별시', '서울 '],
    '부산시' => ['부산광역시', '부산 '],
    '인천시' => ['인천광역시', '인천 '],
    '대구시' => ['대구광역시', '대구 '],
    '대전시' => ['대전광역시', '대전 '],
    '광주시' => ['광주광역시', '경기도 광주시', '경기 광주시'],
    '울산시' => ['울산광역시', '울산 '],
  }.freeze

  SEARCH_FILLERS = %w[근교 근처 주변 인근 부근 일대 쪽].freeze

  SEARCH_SYNONYMS = {
    '스타필드' => ['아쿠아필드'],
    '여성전용' => ['여성'],
    '여탕' => ['여성'],
    '찜질' => ['찜질'],
    '불한증막' => ['한증막', '불가마'],
    '한증막' => ['불가마'],
    '숯가마' => ['참숯'],
  }.freeze

  SEARCH_CATEGORY_WORDS = {
    '사우나' => 'sauna', '목욕탕' => 'bath', '찜질방' => 'jjimjilbang', '스파' => 'spa',
    '세신' => 'seshin', '세신샵' => 'seshin', '호텔' => 'hotel', '워터파크' => 'waterpark',
    '찜질' => 'jjimjilbang', '목욕' => 'bath', '숙박' => 'hotel', '때밀이' => 'seshin',
  }.freeze

  REGION_PREFIXES = {
    '서울' => '서울특별시',
    '부산' => '부산광역시',
    '인천' => '인천광역시',
    '대구' => '대구광역시',
    '광주' => '광주광역시',
    '대전' => '대전광역시',
    '울산' => '울산광역시',
    '세종' => '세종특별자치시',
    '경기' => '경기도',
    '강원' => '강원특별자치도',
    '충북' => '충청북도',
    '충남' => '충청남도',
    '전북' => '전북특별자치도',
    '전남' => '전라남도',
    '경북' => '경상북도',
    '경남' => '경상남도',
    '제주' => '제주특별자치도',
  }.freeze

  REGION_SHORT = REGION_PREFIXES.flat_map { |short, full| [[short, short], [full, short]] }.to_h.merge(
    '강원도' => '강원', '전라북도' => '전북', '세종특별자치' => '세종'
  ).freeze

  def self.region_patterns(value)
    head, rest = value.to_s.strip.split(" ", 2)
    short = REGION_SHORT[head]
    return ["#{value}%"] unless short
    heads = REGION_SHORT.select { |_, s| s == short }.keys
    heads.map { |h| [h, rest].compact.join(" ") + (rest ? "%" : " %") }
  end

  # GET /places
  # 쿼리: q, category, gender_type, is_24hours, has_restaurant, has_sleep_room,
  #        has_massage, has_gym, kids_facility, sort, page, per
  def index
    scope = Place.all

    # 키워드 검색
    scope = keyword_scope(scope, params[:q]) if params[:q].present?

    # 카테고리 필터 (다중 선택, app_category 배열과 겹치면 매칭)
    if params[:category].present?
      cats = Array(params[:category]).reject(&:blank?)
      scope = scope.where("app_category && ARRAY[?]::varchar[]", cats) if cats.any?
    end

    # 지역 필터 (다중 선택): 행정구역명 전체로 매핑 후 주소 앞부분 매칭, 선택 지역끼리는 OR
    if params[:region].present?
      regions = Array(params[:region]).reject(&:blank?)
      if regions.any?
        clauses = []
        values  = []
        regions.flat_map { |r| self.class.region_patterns(r) }.each do |pattern|
          clauses << "COALESCE(road_address, address) ILIKE ?"
          values << pattern
        end
        scope = scope.where(clauses.join(" OR "), *values)
      end
    end

    # 2차 지역(시군구) 필터: 값은 "시도 시군구" 전체 prefix
    if params[:subregion].present?
      subs = Array(params[:subregion]).reject(&:blank?)
      if subs.any?
        clauses = []
        values  = []
        subs.flat_map { |s| self.class.region_patterns(s) }.each do |pattern|
          clauses << "COALESCE(road_address, address) ILIKE ?"
          values << pattern
        end
        scope = scope.where(clauses.join(" OR "), *values)
      end
    end

    # 불리언 필터
    %w[is_24hours has_restaurant has_sleep_room has_massage has_gym kids_facility membership_available].each do |flag|
      scope = scope.where(flag => true) if params[flag] == "true"
    end

    # 성별 구분 필터
    scope = scope.where(gender_type: params[:gender_type]) if params[:gender_type].present?

    # 대표 이미지 있는 곳만
    scope = scope.where("thumbnail IS NOT NULL AND thumbnail <> ''") if params[:has_image] == "true"

    # 정렬
    # 회원 후기 평점은 베이지안 평균으로 반영 -> 후기 표본이 적으면 기준값(PRIOR_MEAN)으로
    # 수렴하므로, 후기 1~2개짜리 장소가 만점으로 상단을 독점하지 못하게 함.
    prior_mean   = 3.8   # 사전 평균(리뷰가 없을 때의 기준 평점)
    prior_weight = 20    # 사전 표본 수(이만큼 후기가 쌓여야 실제 평점이 절반 반영)
    bayes_rating = "((COALESCE(review_count, 0) * COALESCE(rating, #{prior_mean}) + #{prior_weight} * #{prior_mean}) / (COALESCE(review_count, 0) + #{prior_weight}))"
    # 평점 기여도(≈76~100)와 방문자 수 기여도(LOG, 최대 ≈150)를 비슷한 스케일로 맞춤
    base_score   = "(#{bayes_rating} * 20 + LOG(COALESCE(visitor_review_count, 0) + 1) * 20)"
    # 인기순: 점수 기반이지만 ±50점 jitter -> 상위 그룹 내에서 매번 다른 순서
    popular_jitter  = Arel.sql("(#{base_score} + random() * 50) DESC")
    # 추천순: jitter 폭을 넓혀 품질 하한선을 유지하면서 훨씬 다양한 결과 노출
    recommend_score = Arel.sql("(#{base_score} + random() * 180) DESC")

    scope = case params[:sort]
            when "popular"   then scope.order(popular_jitter)
            when "recommend" then scope.order(recommend_score)
            when "rating"    then scope.order(rating: :desc, visitor_review_count: :desc)
            when "recent"    then scope.order(created_at: :desc)
            when "name"      then scope.order(name: :asc)
            when "daily"     then scope.order(Arel.sql("md5(naver_place_id || CURRENT_DATE::text)"))
            when "reviews"   then scope.order(Arel.sql("visitor_review_count DESC NULLS LAST"), :id)
            when "distance"  then distance_order(scope) || scope.order(recommend_score)
            else                  scope.order(recommend_score)
            end

    total = scope.count
    per   = (params[:per] || 20).to_i.clamp(1, 100)
    page  = (params[:page] || 1).to_i.clamp(1, Float::INFINITY)
    places = scope.limit(per).offset((page - 1) * per)
    record_search(total) if params[:log] == '1' && page == 1 && params[:q].present? && SEARCH_FILTER_PARAMS.none? { |key| params[key].present? }

    render json: {
      status: { code: 200 },
      meta: { total: total, page: page, per: per, total_pages: (total.to_f / per).ceil },
      data: places
    }
  end

  # GET /places/exists?ids[]=...  : 주어진 naver_place_id 중 이미 DB에 있는 것 반환
  def exists
    ids = Array(params[:ids]).map(&:to_s).reject(&:blank?)
    render json: { existing: Place.where(naver_place_id: ids).pluck(:naver_place_id) }
  end

  # GET /places/subregions?region[]=서울  : 선택 시도의 시군구 목록(데이터 기반, 개수 포함)
  def subregions
    regions = Array(params[:region]).reject(&:blank?)
    return render json: { data: [] } if regions.empty?

    patterns = regions.flat_map { |r| self.class.region_patterns(r) }
    where = patterns.map { "COALESCE(road_address, address) ILIKE ?" }.join(" OR ")
    addr2 = "split_part(COALESCE(road_address, address), ' ', 1) || ' ' || split_part(COALESCE(road_address, address), ' ', 2)"

    grouped = Place
      .where("COALESCE(road_address, address) IS NOT NULL")
      .where(where, *patterns)
      .group(Arel.sql(addr2))
    rows = grouped.count
    stamps = grouped.maximum(:updated_at)

    merged = Hash.new(0)
    updated = {}
    rows.each do |prefix2, cnt|
      head, label = prefix2.to_s.split(" ", 2)
      next if label.blank?
      short = REGION_SHORT[head] || head
      merged[[short, label]] += cnt
      updated[[short, label]] = [updated[[short, label]], stamps[prefix2]].compact.max
    end

    data = merged.sort_by { |_, cnt| -cnt }.map do |(short, label), cnt|
      { value: "#{REGION_PREFIXES[short] || short} #{label}", region: short, label: label, count: cnt, updated_at: updated[[short, label]] }
    end
    render json: { data: data }
  end

  # GET /places/markers  : 지도용 경량 마커 목록 (좌표 있는 전량, 페이지네이션 없음)
  def markers
    scope = Place.where.not(latitude: nil).where.not(longitude: nil)

    if params[:category].present?
      cats = Array(params[:category]).reject(&:blank?)
      scope = scope.where("app_category && ARRAY[?]::varchar[]", cats) if cats.any?
    end

    places = scope.select(:id, :name, :latitude, :longitude, :app_category, :thumbnail, :road_address, :address, :rating, :visitor_review_count)

    render json: {
      status: { code: 200 },
      data: places.map { |p|
        {
          id: p.id,
          name: p.name,
          latitude: p.latitude.to_f,
          longitude: p.longitude.to_f,
          app_category: p.app_category,
          thumbnail: p.thumbnail,
          road_address: p.road_address || p.address,
          rating: p.rating&.to_f,
          review_count: p.visitor_review_count,
        }
      }
    }
  end

  # GET /places/:id
  def show
    render json: { status: { code: 200 }, data: @place.as_json }
  end

  # POST /places/:id/view
  # ponytail: 방문자 dedup 없음(새로고침마다 +1). 필요해지면 IP/세션 캐시 추가.
  def view
    Place.where(id: params[:id]).update_all("views = views + 1")
    head :no_content
  end

  def track_event
    type = params[:event_type].to_s
    if PlaceEvent::EVENT_TYPES.include?(type) && Place.exists?(id: params[:id])
      PlaceEvent.create(place_id: params[:id], event_type: type)
    end
    head :no_content
  end

  # PATCH /places/:id  : 수동 데이터 보강용 (인증 필요)
  def update
    if @place.update(place_params)
      render json: { status: { code: 200 }, data: @place }
    else
      render json: { status: { code: 422 }, errors: @place.errors.full_messages }, status: :unprocessable_entity
    end
  end

  private

  def distance_order(scope)
    lat = Float(params[:lat], exception: false)
    lng = Float(params[:lng], exception: false)
    return unless lat && lng

    k = Math.cos(lat * Math::PI / 180)
    scope.where.not(latitude: nil).order(Arel.sql(format("POWER(latitude - %.7f, 2) + POWER((longitude - %.7f) * %.7f, 2)", lat, lng, k)))
  end

  def keyword_scope(scope, raw)
    tokens = raw.to_s.gsub(/[ㄱ-ㅎㅏ-ㅣ·,\/|]+/, " ").split.map { |t| strip_filler(t) }.reject(&:blank?).uniq.flat_map { |t| split_glued(t) }.uniq
    return scope if tokens.empty?

    combined = tokens.reduce(scope) { |sc, t| sc.where(token_condition(t)) }
    return combined if tokens.size == 1 || combined.exists?

    places = tokens.select { |t| location_token?(t) }
    if places.any?
      by_place = places.reduce(scope) { |sc, t| sc.where(token_condition(t)) }
      return by_place if by_place.exists?
    end
    scope.where(tokens.map { |t| token_condition(t) }.reduce(:or))
  end

  def token_hits?(token)
    Place.where(token_condition(token)).exists?
  end

  def strip_filler(token)
    return "" if SEARCH_FILLERS.include?(token)
    filler = SEARCH_FILLERS.find { |f| token.end_with?(f) && token.length > f.length + 1 }
    filler ? token.delete_suffix(filler) : token
  end

  def split_glued(token)
    return [token] if token.length < 4 || token_hits?(token)
    (2..token.length - 2).each do |i|
      head, tail = token[0...i], token[i..]
      next unless token_hits?(head)
      return [head, tail] if token_hits?(tail)
      rest = split_glued(tail)
      return [head, *rest] if rest.size > 1
    end
    [token]
  end

  def location_token?(token)
    return true if SEARCH_REGION_ALIASES.key?(token) || REGION_PREFIXES.key?(token)
    return false if SEARCH_CATEGORY_WORDS.key?(token) || %w[24시 24시간].include?(token)
    Place.where("COALESCE(road_address, address) ILIKE ?", "%#{Place.sanitize_sql_like(token)}%").exists?
  end

  def token_condition(token)
    like = "%#{Place.sanitize_sql_like(token)}%"
    text = Place.where("name ILIKE :q OR address ILIKE :q OR road_address ILIKE :q", q: like)

    SEARCH_SYNONYMS.fetch(token, []).each do |syn|
      text = text.or(Place.where("name ILIKE :q OR address ILIKE :q OR road_address ILIKE :q", q: "%#{Place.sanitize_sql_like(syn)}%"))
    end

    if token.length >= 3 && token.end_with?("역")
      stem = "%#{Place.sanitize_sql_like(token.delete_suffix('역'))}%"
      text = text.or(Place.where("name ILIKE :q OR address ILIKE :q OR road_address ILIKE :q", q: stem))
    end

    if (prefixes = SEARCH_REGION_ALIASES[token] || (REGION_PREFIXES[token] && [REGION_PREFIXES[token]]))
      prefixes.each { |pre| text = text.or(Place.where("COALESCE(road_address, address) ILIKE ?", "#{pre}%")) }
    end

    if (cat = SEARCH_CATEGORY_WORDS[token])
      text = text.or(Place.where("app_category && ARRAY[?]::varchar[]", [cat]))
    end

    text = text.or(Place.where(is_24hours: true)).or(Place.where("name ILIKE '%24%'")) if %w[24시 24시간].include?(token)

    text.arel.constraints.reduce(:and)
  end

  def require_admin_user
    return if current_user&.admin?

    render json: { status: { code: 401, message: '관리자 권한이 필요합니다.' } }, status: :unauthorized
  end

  def record_search(total)
    SearchDaily.record(params[:q], zero: total.zero?)
  end

  def set_place
    @place = Place.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: { status: { code: 404, message: '장소를 찾을 수 없습니다.' } }, status: :not_found
  end

  def place_params
    params.require(:place).permit(
      :rating, :review_count, :price_range, :open_hours,
      :gender_type, :sauna_type, :room_count,
      :sauna_temp, :hot_bath_temp, :cold_bath_temp,
      :pool_info, :age_restriction, :admission_fee,
      :is_24hours, :membership_available, :has_restaurant,
      :has_sleep_room, :has_massage, :has_gym, :kids_facility,
      :parking_count,
      app_category: [], bath_types: [], special_rooms: [], amenities: [], tags: [],
      price_tiers: {}
    )
  end
end

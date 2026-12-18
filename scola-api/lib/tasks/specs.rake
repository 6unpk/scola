namespace :specs do
  SPEC_FIELDS = %w[sauna_type sauna_temp hot_bath_temp cold_bath_temp parking parking_count pool_info].freeze
  SPEC_FLAGS = %w[is_24hours has_restaurant has_sleep_room has_massage has_gym kids_facility membership_available].freeze

  desc "수요 높은 지역부터 온도, 탕 정보가 빈 장소를 뽑아 JSON으로 저장 (읽기 전용)"
  task :targets, [:regions, :per_region, :out] => :environment do |_, args|
    ActiveRecord::Base.connection.execute("SET default_transaction_read_only = on")
    regions = (args[:regions] || 10).to_i
    per_region = (args[:per_region] || 10).to_i
    out = args[:out] || Rails.root.join("../navermap-scraper/specs_targets.json").to_s
    min_reviews = (ENV["MIN_REVIEWS"] || 20).to_i

    events = PlaceEvent.where("created_at > ?", 90.days.ago).group(:place_id).count
    terms = SearchQuery.pluck(:term, :count)
    places = Place.where("cardinality(bath_types) = 0")
                  .where("COALESCE(sauna_temp, '') = '' AND COALESCE(cold_bath_temp, '') = ''")
                  .where.not(naver_place_id: [nil, ""])
                  .pluck(:id, :naver_place_id, :name, :road_address, :address, :views, :visitor_review_count)
                  .map do |id, nid, name, ra, a, views, reviews|
                    { id: id, naver_place_id: nid, name: name, region: (ra.presence || a.to_s).split[0, 2].join(" "),
                      demand: views.to_i + events[id].to_i * 3, reviews: reviews.to_i }
                  end

    if (pct = ENV["TOP_PERCENT"].to_i).positive?
      picked = places.sort_by { |p| [-p[:demand], -p[:reviews]] }.first(Place.count * pct / 100)
      File.write(out, JSON.pretty_generate(picked))
      next puts "조회 상위 #{pct}%: #{picked.size}곳 -> #{out}"
    end

    ranked = places.group_by { |p| p[:region] }.map do |region, list|
      short = region.split.last.to_s.sub(/(시|군|구)\z/, "")
      searches = short.length >= 2 ? terms.sum { |t, c| t.include?(short) ? c : 0 } : 0
      [region, list.sum { |p| p[:demand] } + searches * 30, list]
    end.sort_by { |_, score, _| -score }

    picked = ranked.first(regions).flat_map do |region, score, list|
      chosen = list.select { |p| p[:reviews] >= min_reviews }.sort_by { |p| [-p[:demand], -p[:reviews]] }.first(per_region)
      puts "#{region} (점수 #{score}): #{chosen.size}곳"
      chosen
    end

    File.write(out, JSON.pretty_generate(picked))
    puts "\n#{picked.size}곳 -> #{out}"
  end

  desc "extract_specs.py 결과에서 빈 칸만 채우기 (DRY_RUN=1이면 미리보기)"
  task :import, [:file] => :environment do |_, args|
    file = args[:file] || Rails.root.join("../navermap-scraper/specs_results.json").to_s
    dry = ENV["DRY_RUN"].present?
    ActiveRecord::Base.connection.execute("SET default_transaction_read_only = on") if dry
    filled = 0
    log = []

    JSON.parse(File.read(file)).each do |item|
      specs = item["specs"] || {}
      place = Place.find_by(id: item["id"])
      next unless place && specs.any?

      updates = {}
      SPEC_FIELDS.each { |f| updates[f] = specs[f] if specs[f].present? && place[f].blank? }
      SPEC_FLAGS.each { |f| updates[f] = true if specs[f] == true && place[f].nil? }
      %w[bath_types special_rooms].each { |f| updates[f] = specs[f] if specs[f].present? && place[f].blank? }
      next if updates.empty?

      puts "#{dry ? '[미리보기]' : '[저장]'} #{place.name}: #{updates.map { |k, v| "#{k}=#{Array(v).join(',')}" }.join(' | ')}"
      next if dry
      place.update_columns(updates)
      log << { id: place.id, fields: updates.keys }
      filled += 1
    end

    File.write(file.sub(/\.json\z/, "_import_log_#{Time.now.strftime('%Y%m%d%H%M')}.json"), JSON.pretty_generate(log)) if log.any?
    puts "\n#{filled}곳 #{dry ? '채울 예정' : '채움'}"
  end

  desc "import 로그에 적힌 칸을 다시 비우기"
  task :revert, [:log] => :environment do |_, args|
    JSON.parse(File.read(args[:log])).each do |row|
      place = Place.find_by(id: row["id"]) or next
      place.update_columns(row["fields"].to_h { |f| [f, Place.columns_hash[f].array ? [] : nil] })
    end
    puts "되돌림 완료"
  end

  desc "블로그 발췌에서 뽑은 방문 정보를 places.blog_notes에 저장 (DRY_RUN=1이면 미리보기)"
  task :import_blog_notes, [:file] => :environment do |_, args|
    rows = JSON.parse(File.read(args[:file] || Rails.root.join("../navermap-scraper/blog_notes.json").to_s))
    places = Place.where(id: rows.map { |r| r["id"] }).index_by(&:id)
    rows.each do |r|
      place = places[r["id"]]
      next puts "없음: #{r['id']} #{r['name']}" unless place
      puts "#{place.id} #{place.name}: #{r['notes'].keys.join(', ')}"
      place.update_columns(blog_notes: r["notes"]) unless ENV["DRY_RUN"]
    end
  end
end

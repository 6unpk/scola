namespace :community do
  desc 'QUESTION="질문" OPTIONS="가|나|다" rails community:poll'
  task poll: :environment do
    post = Review.create!(category: "poll", author_name: "스콜라", body: ENV.fetch("QUESTION"), poll_options: ENV.fetch("OPTIONS").split("|").map(&:strip))
    puts "#{post.id} #{post.body} #{post.poll_options.join(' / ')}"
  end

  POLLS = [
    ["목욕탕 갈 때 꼭 챙기는 것", ["내 수건", "샴푸, 린스", "때타월", "몸만 가요"]],
    ["찜질방에서 잘 때 명당은?", ["수면실", "불가마 앞", "휴게실 바닥", "자 본 적 없어요"]],
    ["목욕탕 순서는?", ["샤워, 탕, 사우나", "샤워, 사우나, 탕", "사우나, 냉탕 반복", "그날 기분대로"]],
    ["세신 얼마나 자주 받아요?", ["매주", "한 달에 한 번", "명절 전에만", "안 받아요"]],
    ["냉탕 몇 번 들어가요?", ["안 들어가요", "한 번", "두세 번", "나올 때까지 계속"]],
    ["세신 3만 원, 어때요?", ["싸다", "적당하다", "비싸다"]],
    ["숯가마 가면 숯불에 뭐부터 올려요?", ["삼겹살", "고구마", "계란", "아무것도 안 올리고 찜질만"]],
    ["찜질방 하면 이거지", ["식혜", "맥반석 계란", "라면", "미역국"]],
  ].freeze

  desc "투표 글을 숨김 상태로 만들고 초기 표를 채운다"
  task seed_polls: :environment do
    POLLS.each do |question, options|
      next puts("skip #{question}") if Review.exists?(category: "poll", body: question)
      Review.transaction do
        post = Review.create!(category: "poll", author_name: "스콜라", body: question, poll_options: options, hidden_at: Time.current)
        weights = options.map { rand(2..10) }
        rand(25..70).times do |i|
          pick = weights.each_with_index.flat_map { |w, idx| [idx] * w }.sample
          post.poll_votes.create!(option: pick, voter_key: "seed-#{post.id}-#{i}")
        end
        puts "#{post.id} #{question} #{post.poll_options.zip(post.poll_votes.group(:option).count.values_at(*options.each_index.to_a)).inspect}"
      end
    end
  end
end

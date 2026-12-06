namespace :points do
  desc "기존 글, 댓글, 추천으로 포인트 장부를 다시 계산"
  task backfill: :environment do
    Points.backfill!
    puts "완료: #{PointEvent.count}건, 포인트 보유 회원 #{User.where('points > 0').count}명"
  end
end

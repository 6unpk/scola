class PointEvent < ApplicationRecord
  belongs_to :user
  belongs_to :source, polymorphic: true

  LABELS = {
    "visit_post" => "다녀왔어요 작성",
    "photo_bonus" => "사진 첨부 보너스",
    "post" => "글 작성",
    "comment" => "댓글 작성",
    "first_answer" => "질문에 첫 답변",
    "like_received" => "추천 받음",
  }.freeze
end

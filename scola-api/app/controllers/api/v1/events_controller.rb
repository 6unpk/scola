module Api
  module V1
    class EventsController < BaseController
      def show
        event = Event.current
        return render json: { data: nil } unless event

        rows = event.ranking
        users = User.where(id: rows.first(20).map(&:first)).index_by(&:id)
        ranking = rows.first(20).each_with_index.map do |(id, points, _), i|
          { rank: i + 1, nickname: users[id].name, avatar: users[id].avatar, level: users[id].level, points: points, mine: id == current_user&.id }
        end
        my_index = current_user && rows.index { |id, _, _| id == current_user.id }
        prizes = event.prizes.includes(:place).order(:id).map do |prize|
          place = prize.place
          { place_id: place.id, name: place.name, thumbnail: place.thumbnail, region: (place.road_address || place.address).to_s.split.first(2).join(" "), label: prize.label, partner: prize.partner }
        end
        render json: { data: {
          round: event.round, title: event.title, starts_at: event.starts_at, ends_at: event.ends_at, winners: event.winners,
          prize_note: event.prize_note, prizes: prizes, participants: rows.size, ranking: ranking,
          me: current_user && { rank: my_index && my_index + 1, points: my_index ? rows[my_index][1] : 0 }
        } }
      end
    end
  end
end

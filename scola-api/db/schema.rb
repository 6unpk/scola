# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[7.2].define(version: 2026_12_23_000002) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "plpgsql"

  create_table "active_admin_comments", force: :cascade do |t|
    t.string "namespace"
    t.text "body"
    t.string "resource_type"
    t.bigint "resource_id"
    t.string "author_type"
    t.bigint "author_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["author_type", "author_id"], name: "index_active_admin_comments_on_author"
    t.index ["namespace"], name: "index_active_admin_comments_on_namespace"
    t.index ["resource_type", "resource_id"], name: "index_active_admin_comments_on_resource"
  end

  create_table "ads", force: :cascade do |t|
    t.bigint "place_id", null: false
    t.string "targets", default: [], null: false, array: true
    t.date "starts_on", null: false
    t.date "ends_on", null: false
    t.integer "position", default: 1, null: false
    t.boolean "active", default: true, null: false
    t.text "memo"
    t.integer "views_count", default: 0, null: false
    t.integer "clicks_count", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["place_id"], name: "index_ads_on_place_id"
  end

  create_table "app_events", force: :cascade do |t|
    t.string "kind", null: false
    t.string "path"
    t.datetime "created_at", null: false
    t.index ["kind", "created_at"], name: "index_app_events_on_kind_and_created_at"
  end

  create_table "attendances", force: :cascade do |t|
    t.bigint "lesson_id", null: false
    t.bigint "student_id", null: false
    t.date "date", null: false
    t.string "status", default: "present", null: false
    t.text "note"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["lesson_id", "student_id", "date"], name: "index_attendances_on_lesson_id_and_student_id_and_date", unique: true
    t.index ["lesson_id"], name: "index_attendances_on_lesson_id"
    t.index ["student_id"], name: "index_attendances_on_student_id"
  end

  create_table "blocks", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "blocked_user_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["blocked_user_id"], name: "index_blocks_on_blocked_user_id"
    t.index ["user_id", "blocked_user_id"], name: "index_blocks_on_user_id_and_blocked_user_id", unique: true
    t.index ["user_id"], name: "index_blocks_on_user_id"
  end

  create_table "bookmarks", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "place_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["place_id"], name: "index_bookmarks_on_place_id"
    t.index ["user_id", "place_id"], name: "index_bookmarks_on_user_id_and_place_id", unique: true
    t.index ["user_id"], name: "index_bookmarks_on_user_id"
  end

  create_table "event_agreements", force: :cascade do |t|
    t.bigint "event_id"
    t.bigint "place_id"
    t.string "company", null: false
    t.string "representative", null: false
    t.string "business_number"
    t.string "phone", null: false
    t.string "email"
    t.string "ticket", null: false
    t.text "conditions"
    t.string "delivery"
    t.text "signature", null: false
    t.text "terms", null: false
    t.string "ip"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["event_id"], name: "index_event_agreements_on_event_id"
    t.index ["place_id"], name: "index_event_agreements_on_place_id"
  end

  create_table "event_prizes", force: :cascade do |t|
    t.bigint "event_id", null: false
    t.bigint "place_id", null: false
    t.string "label", default: "입장권 1장", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.boolean "partner", default: false, null: false
    t.index ["event_id"], name: "index_event_prizes_on_event_id"
    t.index ["place_id"], name: "index_event_prizes_on_place_id"
  end

  create_table "events", force: :cascade do |t|
    t.integer "round", null: false
    t.string "title", null: false
    t.datetime "starts_at", null: false
    t.datetime "ends_at", null: false
    t.integer "winners", default: 5, null: false
    t.boolean "published", default: false, null: false
    t.text "prize_note"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["round"], name: "index_events_on_round", unique: true
  end

  create_table "identities", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "provider", null: false
    t.string "uid", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["provider", "uid"], name: "index_identities_on_provider_and_uid", unique: true
    t.index ["user_id"], name: "index_identities_on_user_id"
  end

  create_table "jwt_denylist", force: :cascade do |t|
    t.string "jti", null: false
    t.datetime "exp", null: false
    t.index ["jti"], name: "index_jwt_denylist_on_jti"
  end

  create_table "lesson_enrollments", force: :cascade do |t|
    t.bigint "lesson_id", null: false
    t.bigint "student_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["lesson_id", "student_id"], name: "index_lesson_enrollments_on_lesson_id_and_student_id", unique: true
    t.index ["lesson_id"], name: "index_lesson_enrollments_on_lesson_id"
    t.index ["student_id"], name: "index_lesson_enrollments_on_student_id"
  end

  create_table "lessons", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "name", null: false
    t.string "subject"
    t.string "days_of_week", default: [], null: false, array: true
    t.time "start_time", null: false
    t.time "end_time", null: false
    t.string "status", default: "active", null: false
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_lessons_on_user_id"
  end

  create_table "partner_inquiries", force: :cascade do |t|
    t.string "company", null: false
    t.string "contact_name"
    t.string "phone"
    t.string "email"
    t.text "message"
    t.string "status", default: "new", null: false
    t.text "note"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["status", "created_at"], name: "index_partner_inquiries_on_status_and_created_at"
  end

  create_table "place_checks", force: :cascade do |t|
    t.bigint "place_id", null: false
    t.bigint "user_id"
    t.string "question", null: false
    t.integer "option", null: false
    t.string "voter_key", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["place_id", "question", "voter_key"], name: "index_place_checks_on_place_id_and_question_and_voter_key", unique: true
    t.index ["place_id"], name: "index_place_checks_on_place_id"
    t.index ["user_id"], name: "index_place_checks_on_user_id"
  end

  create_table "place_events", force: :cascade do |t|
    t.bigint "place_id", null: false
    t.string "event_type", null: false
    t.datetime "created_at", null: false
    t.index ["event_type", "created_at"], name: "index_place_events_on_event_type_and_created_at"
    t.index ["place_id", "created_at"], name: "index_place_events_on_place_id_and_created_at"
  end

  create_table "place_suggestions", force: :cascade do |t|
    t.bigint "place_id", null: false
    t.bigint "user_id"
    t.string "author_name"
    t.jsonb "payload", default: {}, null: false
    t.text "note"
    t.string "status", default: "pending", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["place_id"], name: "index_place_suggestions_on_place_id"
    t.index ["status"], name: "index_place_suggestions_on_status"
    t.index ["user_id"], name: "index_place_suggestions_on_user_id"
  end

  create_table "places", force: :cascade do |t|
    t.string "naver_place_id", null: false
    t.string "name", null: false
    t.string "naver_category"
    t.string "search_keyword"
    t.string "address"
    t.string "road_address"
    t.string "phone"
    t.string "homepage"
    t.text "description"
    t.string "thumbnail"
    t.decimal "longitude", precision: 10, scale: 7
    t.decimal "latitude", precision: 10, scale: 7
    t.string "business_hours"
    t.string "business_hours_detail", default: [], array: true
    t.integer "visitor_review_count"
    t.integer "blog_review_count"
    t.string "admission_fee"
    t.jsonb "price_info", default: []
    t.string "parking"
    t.integer "parking_count"
    t.string "gender_type"
    t.string "sauna_type"
    t.integer "room_count"
    t.string "sauna_temp"
    t.string "hot_bath_temp"
    t.string "cold_bath_temp"
    t.string "bath_types", default: [], array: true
    t.string "special_rooms", default: [], array: true
    t.string "amenities", default: [], array: true
    t.string "pool_info"
    t.string "age_restriction"
    t.boolean "is_24hours"
    t.boolean "membership_available"
    t.boolean "has_restaurant"
    t.boolean "has_sleep_room"
    t.boolean "has_massage"
    t.boolean "has_gym"
    t.boolean "kids_facility"
    t.jsonb "price_tiers", default: {}
    t.string "app_category", default: [], array: true
    t.decimal "rating", precision: 3, scale: 1
    t.integer "review_count"
    t.string "tags", default: [], array: true
    t.string "open_hours"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.jsonb "place_profile", default: {}
    t.jsonb "review_summary", default: {}
    t.integer "views", default: 0, null: false
    t.datetime "stats_refreshed_at"
    t.jsonb "layout"
    t.datetime "layout_updated_at"
    t.jsonb "blog_notes", default: {}, null: false
    t.index ["app_category"], name: "index_places_on_app_category"
    t.index ["latitude", "longitude"], name: "index_places_on_latitude_and_longitude"
    t.index ["naver_place_id"], name: "index_places_on_naver_place_id", unique: true
    t.index ["road_address"], name: "index_places_on_road_address"
  end

  create_table "point_events", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "kind", null: false
    t.integer "points", null: false
    t.string "source_type", null: false
    t.bigint "source_id", null: false
    t.datetime "created_at", null: false
    t.index ["source_type", "source_id"], name: "index_point_events_on_source"
    t.index ["user_id", "created_at"], name: "index_point_events_on_user_id_and_created_at"
    t.index ["user_id", "kind", "source_type", "source_id"], name: "index_point_events_unique_award", unique: true
    t.index ["user_id"], name: "index_point_events_on_user_id"
  end

  create_table "poll_votes", force: :cascade do |t|
    t.bigint "review_id", null: false
    t.bigint "user_id"
    t.integer "option", null: false
    t.string "voter_key", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["review_id", "voter_key"], name: "index_poll_votes_on_review_id_and_voter_key", unique: true
    t.index ["review_id"], name: "index_poll_votes_on_review_id"
    t.index ["user_id"], name: "index_poll_votes_on_user_id"
  end

  create_table "posts", force: :cascade do |t|
    t.string "title", null: false
    t.string "slug", null: false
    t.text "body"
    t.text "excerpt"
    t.string "thumbnail"
    t.string "category"
    t.string "author_name", default: "스콜라 팀"
    t.boolean "published", default: false, null: false
    t.datetime "published_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "meta_title"
    t.text "meta_description"
    t.string "keywords"
    t.integer "views", default: 0, null: false
    t.integer "likes", default: 0, null: false
    t.integer "shares", default: 0, null: false
    t.index ["published"], name: "index_posts_on_published"
    t.index ["published_at"], name: "index_posts_on_published_at"
    t.index ["slug"], name: "index_posts_on_slug", unique: true
  end

  create_table "reports", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "target_type", null: false
    t.bigint "target_id", null: false
    t.string "reason"
    t.datetime "resolved_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["target_type", "target_id"], name: "index_reports_on_target"
    t.index ["user_id", "target_type", "target_id"], name: "index_reports_on_user_id_and_target_type_and_target_id", unique: true
    t.index ["user_id"], name: "index_reports_on_user_id"
  end

  create_table "review_comments", force: :cascade do |t|
    t.bigint "review_id", null: false
    t.bigint "user_id", null: false
    t.text "body", null: false
    t.datetime "hidden_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["review_id"], name: "index_review_comments_on_review_id"
    t.index ["user_id"], name: "index_review_comments_on_user_id"
  end

  create_table "review_likes", force: :cascade do |t|
    t.bigint "review_id", null: false
    t.bigint "user_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["review_id", "user_id"], name: "index_review_likes_on_review_id_and_user_id", unique: true
    t.index ["review_id"], name: "index_review_likes_on_review_id"
    t.index ["user_id"], name: "index_review_likes_on_user_id"
  end

  create_table "reviews", force: :cascade do |t|
    t.bigint "user_id"
    t.bigint "place_id"
    t.text "body"
    t.integer "rating"
    t.date "visited_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "author_name"
    t.string "tags", default: [], array: true
    t.string "category", default: "visit", null: false
    t.string "images", default: [], null: false, array: true
    t.integer "likes_count", default: 0, null: false
    t.integer "comments_count", default: 0, null: false
    t.datetime "hidden_at"
    t.integer "views_count", default: 0, null: false
    t.string "poll_options", default: [], null: false, array: true
    t.index ["category", "id"], name: "index_reviews_on_category_and_id"
    t.index ["place_id"], name: "index_reviews_on_place_id"
    t.index ["user_id"], name: "index_reviews_on_user_id"
  end

  create_table "search_dailies", force: :cascade do |t|
    t.string "term", null: false
    t.date "date", null: false
    t.integer "count", default: 0, null: false
    t.integer "zero_count", default: 0, null: false
    t.index ["date"], name: "index_search_dailies_on_date"
    t.index ["term", "date"], name: "index_search_dailies_on_term_and_date", unique: true
  end

  create_table "search_queries", force: :cascade do |t|
    t.string "term", null: false
    t.integer "count", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["count"], name: "index_search_queries_on_count"
    t.index ["term"], name: "index_search_queries_on_term", unique: true
  end

  create_table "students", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "name", null: false
    t.date "birth_date"
    t.string "gender"
    t.string "school"
    t.string "grade"
    t.string "phone"
    t.string "parent_name"
    t.string "parent_phone"
    t.string "parent_relationship"
    t.date "enrollment_date"
    t.string "status", default: "active", null: false
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_students_on_user_id"
  end

  create_table "users", force: :cascade do |t|
    t.string "email", default: "", null: false
    t.string "encrypted_password", default: "", null: false
    t.string "reset_password_token"
    t.datetime "reset_password_sent_at"
    t.datetime "remember_created_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "name"
    t.boolean "admin", default: false, null: false
    t.datetime "banned_at"
    t.datetime "community_agreed_at"
    t.string "avatar"
    t.integer "points", default: 0, null: false
    t.datetime "tokens_valid_after"
    t.index ["email"], name: "index_users_on_email", unique: true
    t.index ["reset_password_token"], name: "index_users_on_reset_password_token", unique: true
  end

  add_foreign_key "ads", "places"
  add_foreign_key "attendances", "lessons"
  add_foreign_key "attendances", "students"
  add_foreign_key "blocks", "users"
  add_foreign_key "blocks", "users", column: "blocked_user_id"
  add_foreign_key "bookmarks", "places"
  add_foreign_key "bookmarks", "users"
  add_foreign_key "event_agreements", "events"
  add_foreign_key "event_agreements", "places"
  add_foreign_key "event_prizes", "events"
  add_foreign_key "event_prizes", "places"
  add_foreign_key "identities", "users"
  add_foreign_key "lesson_enrollments", "lessons"
  add_foreign_key "lesson_enrollments", "students"
  add_foreign_key "lessons", "users"
  add_foreign_key "place_checks", "places"
  add_foreign_key "place_checks", "users"
  add_foreign_key "place_events", "places"
  add_foreign_key "place_suggestions", "places"
  add_foreign_key "point_events", "users"
  add_foreign_key "poll_votes", "reviews"
  add_foreign_key "poll_votes", "users", on_delete: :nullify
  add_foreign_key "reports", "users"
  add_foreign_key "review_comments", "reviews"
  add_foreign_key "review_comments", "users"
  add_foreign_key "review_likes", "reviews"
  add_foreign_key "review_likes", "users"
  add_foreign_key "reviews", "places"
  add_foreign_key "reviews", "users"
  add_foreign_key "students", "users"
end

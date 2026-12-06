import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../config';
import UserAvatar from './UserAvatar';
import { CATEGORY_NAME, timeAgo, type CommunityPost } from '../community';

export function Stars({ value, size = 13 }: { value: number; size?: number }) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3, 4, 5].map((n) => <Ionicons key={n} name={n <= value ? 'star' : 'star-outline'} size={size} color="#F2A71B" />)}
    </View>
  );
}

const LEVEL_COLORS = ['#4A90D9', '#5FB3A1', '#E8734A', '#8C4A3A', '#A62121', '#0D0D0D'];

export function LevelTag({ level }: { level?: number | null }) {
  if (!level) return null;
  const c = LEVEL_COLORS[Math.min(Math.max(level, 1), 6) - 1];
  return (
    <View style={{ paddingHorizontal: 5, borderRadius: 999, backgroundColor: c }}>
      <Text style={{ fontSize: 10, lineHeight: 15, fontWeight: '800', color: colors.white }}>Lv.{level}</Text>
    </View>
  );
}

export function PostHead({ post }: { post: CommunityPost }) {
  return (
    <View style={styles.head}>
      <View style={[styles.badge, post.category === 'visit' && styles.badgeVisit]}>
        <Text style={[styles.badgeText, post.category === 'visit' && { color: colors.primary }]}>{CATEGORY_NAME[post.category]}</Text>
      </View>
      <UserAvatar avatar={post.author.avatar} size={22} />
      <Text style={styles.author} numberOfLines={1}>{post.author.nickname ?? '알 수 없음'}</Text>
      <LevelTag level={post.author.level} />
      <Text style={styles.time}>{timeAgo(post.created_at)}</Text>
    </View>
  );
}

export default function PostCard({ post, onPress }: { post: CommunityPost; onPress: () => void }) {
  return (
    <Pressable style={({ pressed }) => [styles.card, pressed && styles.pressed]} onPress={onPress}>
      <PostHead post={post} />
      {post.place && (
        <View style={styles.place}>
          <Ionicons name="location" size={13} color={colors.primary} />
          <Text style={styles.placeName} numberOfLines={1}>{post.place.name}</Text>
          {post.rating != null && <Stars value={post.rating} size={12} />}
        </View>
      )}
      {!!post.body && <Text style={styles.body} numberOfLines={4}>{post.body}</Text>}
      {post.images.length > 0 && (
        <View style={styles.images}>
          {post.images.slice(0, 3).map((uri, i) => (
            <View key={uri} style={styles.imageWrap}>
              <Image source={{ uri }} style={styles.image} />
              {i === 2 && post.images.length > 3 && (
                <View style={styles.more}><Text style={styles.moreText}>+{post.images.length - 3}</Text></View>
              )}
            </View>
          ))}
        </View>
      )}
      <View style={styles.foot}>
        <Ionicons name={post.liked ? 'heart' : 'heart-outline'} size={15} color={post.liked ? colors.primary : colors.gray500} />
        <Text style={styles.count}>{post.likes_count}</Text>
        <Ionicons name="chatbubble-outline" size={14} color={colors.gray500} style={{ marginLeft: 10 }} />
        <Text style={styles.count}>{post.comments_count}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.gray100, borderRadius: radius.lg, padding: 14 },
  pressed: { backgroundColor: colors.primaryLight },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.full, backgroundColor: colors.bg },
  badgeVisit: { backgroundColor: colors.primaryLight },
  badgeText: { fontSize: 11, fontWeight: '700', color: colors.gray700 },
  author: { flexShrink: 1, fontSize: 13, fontWeight: '700', color: colors.dark },
  time: { fontSize: 12, color: colors.gray400 },
  place: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 10 },
  placeName: { flexShrink: 1, fontSize: 13, fontWeight: '700', color: colors.dark, marginRight: 4 },
  body: { marginTop: 8, fontSize: 15, lineHeight: 22, color: colors.dark },
  images: { flexDirection: 'row', gap: 6, marginTop: 10 },
  imageWrap: { flex: 1, aspectRatio: 1, maxWidth: '33%', borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.gray100 },
  image: { width: '100%', height: '100%' },
  more: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' },
  moreText: { color: colors.white, fontSize: 16, fontWeight: '800' },
  foot: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 12 },
  count: { fontSize: 12, color: colors.gray500 },
});

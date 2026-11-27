import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { SearchPlace } from '../api';
import { colors, radius } from '../config';
import { categoryText, highlights, placeDistance, priceLabel, shortArea } from '../placeInfo';
import type { Coords } from '../useLocation';
import { useAuth } from '../auth';
import { toggleBookmark, useBookmarks } from '../bookmarks';
import type { RootNavigation } from '../navigation';

export default function PlaceRow({ place, coords, onPress }: { place: SearchPlace; coords: Coords | null; onPress: () => void }) {
  const distance = placeDistance(place, coords);
  const price = priceLabel(place.price_info);
  const rating = place.rating != null ? Number(place.rating) : null;
  const meta = [categoryText(place.app_category), shortArea(place.road_address ?? place.address)].filter(Boolean).join('  |  ');
  const tags = highlights(place);
  const nav = useNavigation<RootNavigation>();
  const auth = useAuth();
  const saved = useBookmarks().ids.has(place.id);
  const onHeart = () => {
    if (!auth) nav.navigate('Web', { path: '/login', title: '로그인' });
    else toggleBookmark(place);
  };

  return (
    <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]} onPress={onPress}>
      <Image source={place.thumbnail ? { uri: place.thumbnail } : require('../../assets/icon.png')} style={styles.thumb} />
      <View style={styles.body}>
        <View style={styles.titleLine}>
          <Text style={styles.name} numberOfLines={1}>{place.name}</Text>
          {distance && <Text style={styles.distance}>{distance}</Text>}
          <Pressable hitSlop={10} onPress={onHeart} accessibilityLabel={saved ? '저장 취소' : '저장하기'}>
            <Ionicons name={saved ? 'heart' : 'heart-outline'} size={20} color={saved ? colors.primary : colors.gray400} />
          </Pressable>
        </View>
        {!!meta && <Text style={styles.meta} numberOfLines={1}>{meta}</Text>}
        <View style={styles.infoLine}>
          {price ? <Text style={styles.price} numberOfLines={1}>{price}</Text> : <Text style={styles.noPrice}>요금 정보 없음</Text>}
          {rating != null && (
            <View style={styles.stat}>
              <Ionicons name="star" size={11} color="#EAB308" />
              <Text style={styles.statText}>{rating.toFixed(1)}</Text>
            </View>
          )}
          {!!place.visitor_review_count && <Text style={styles.statText}>리뷰 {place.visitor_review_count.toLocaleString('ko-KR')}</Text>}
        </View>
        {(place.is_24hours || tags.length > 0) && (
          <View style={styles.tags}>
            {place.is_24hours && <View style={[styles.tag, styles.tagStrong]}><Text style={[styles.tagText, styles.tagStrongText]}>24시간</Text></View>}
            {tags.map((t) => (
              <View key={t} style={styles.tag}><Text style={styles.tagText} numberOfLines={1}>{t}</Text></View>
            ))}
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', gap: 12, padding: 12, backgroundColor: colors.white,
    borderWidth: 1, borderColor: colors.gray100, borderRadius: radius.lg,
  },
  pressed: { backgroundColor: colors.primaryLight },
  thumb: { width: 88, height: 88, borderRadius: radius.md, borderWidth: 1, borderColor: colors.gray200, backgroundColor: colors.gray100 },
  body: { flex: 1, minWidth: 0 },
  titleLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flex: 1, fontSize: 16, fontWeight: '800', color: colors.dark },
  distance: { fontSize: 13, fontWeight: '800', color: colors.primary },
  meta: { fontSize: 12, color: colors.gray500, marginTop: 3 },
  infoLine: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  price: { flexShrink: 1, fontSize: 14, fontWeight: '800', color: colors.dark },
  noPrice: { fontSize: 12, color: colors.gray400 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  statText: { fontSize: 12, fontWeight: '600', color: colors.gray700 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 8 },
  tag: { maxWidth: '100%', paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.full, backgroundColor: colors.bg },
  tagText: { fontSize: 11, fontWeight: '600', color: colors.gray700 },
  tagStrong: { backgroundColor: colors.primaryLight },
  tagStrongText: { color: colors.primary },
});

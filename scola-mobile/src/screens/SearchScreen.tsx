import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, FlatList, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useFocusEffect, useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { fetchPlaces, type SearchPlace } from '../api';
import { CATEGORY_LABEL, REGIONS, colors, radius } from '../config';
import { useLocation } from '../useLocation';
import PlaceRow from '../components/PlaceRow';
import DarkHeader from '../components/DarkHeader';
import { refreshBookmarks } from '../bookmarks';
import type { RootNavigation, TabParamList } from '../navigation';

type Sort = 'distance' | 'reviews';
const CATEGORIES = ['sauna', 'jjimjilbang', 'bath', 'spa', 'seshin'];

export default function SearchScreen() {
  const nav = useNavigation<RootNavigation>();
  const route = useRoute<RouteProp<TabParamList, 'Search'>>();
  const insets = useSafeAreaInsets();
  const location = useLocation();
  const inputRef = useRef<TextInput>(null);

  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [category, setCategory] = useState<string | undefined>();
  const [region, setRegion] = useState<string | undefined>();
  const [h24, setH24] = useState(false);
  const [sortChoice, setSortChoice] = useState<Sort | null>(null);
  const [regionOpen, setRegionOpen] = useState(false);

  const [items, setItems] = useState<SearchPlace[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const requestId = useRef(0);
  useFocusEffect(useCallback(() => { refreshBookmarks(); }, []));

  const params = route.params;
  useEffect(() => {
    if (!params) return;
    setText(params.q ?? '');
    setQ(params.q ?? '');
    setCategory(params.category);
    setRegion(params.region);
    setH24(!!params.is_24hours);
    if (params.focus) setTimeout(() => inputRef.current?.focus(), 250);
  }, [params]);

  const waitingForLocation = sortChoice !== 'reviews' && (location.status === 'unknown' || location.status === 'locating');
  const sort: Sort = sortChoice ?? (location.coords ? 'distance' : 'reviews');
  const coords = sort === 'distance' ? location.coords : null;

  const load = useCallback(async (nextPage: number) => {
    const id = ++requestId.current;
    setLoading(true);
    setFailed(false);
    try {
      const res = await fetchPlaces({
        q, category, region, is_24hours: h24, sort, page: nextPage,
        lat: coords?.latitude, lng: coords?.longitude,
      });
      if (id !== requestId.current) return;
      setItems((prev) => (nextPage === 1 ? res.data : [...prev, ...res.data]));
      setTotal(res.meta.total);
      setPages(res.meta.total_pages);
      setPage(nextPage);
    } catch {
      if (id === requestId.current) setFailed(true);
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [q, category, region, h24, sort, coords]);

  useEffect(() => {
    if (waitingForLocation) return;
    load(1);
  }, [load, waitingForLocation]);

  const chooseDistance = async () => {
    setSortChoice('distance');
    if (!location.coords) await location.request();
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (sort === 'distance') await location.refresh();
    await load(1);
    setRefreshing(false);
  };

  const resetFilters = () => {
    setText(''); setQ(''); setCategory(undefined); setRegion(undefined); setH24(false);
  };

  const distanceBlocked = sortChoice === 'distance' && location.status === 'denied';
  const hasFilter = !!(q || category || region || h24);

  return (
    <View style={styles.screen}>
      <DarkHeader>
        <View style={styles.inputWrap}>
          <Ionicons name="search" size={17} color={colors.gray500} />
          <TextInput
            ref={inputRef}
            style={styles.input}
            value={text}
            onChangeText={setText}
            onSubmitEditing={() => setQ(text.trim())}
            placeholder="지역, 역 이름, 시설명"
            placeholderTextColor={colors.gray400}
            returnKeyType="search"
            clearButtonMode="never"
            autoCorrect={false}
          />
          {!!text && (
            <Pressable hitSlop={10} onPress={() => { setText(''); setQ(''); }}>
              <Ionicons name="close-circle" size={18} color={colors.gray400} />
            </Pressable>
          )}
        </View>
      </DarkHeader>

      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} keyboardShouldPersistTaps="handled">
          <Chip label="가까운순" icon="navigate" active={sort === 'distance'} onPress={chooseDistance} />
          <Chip label="리뷰 많은순" active={sort === 'reviews'} onPress={() => setSortChoice('reviews')} />
          <View style={styles.divider} />
          <Chip label={region ?? '지역'} icon="chevron-down" iconRight active={!!region} onPress={() => setRegionOpen(true)} />
          <Chip label="24시간" active={h24} onPress={() => setH24((v) => !v)} />
          {CATEGORIES.map((c) => (
            <Chip key={c} label={CATEGORY_LABEL[c]} active={category === c} onPress={() => setCategory((v) => (v === c ? undefined : c))} />
          ))}
        </ScrollView>
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryText}>
          {loading && page === 1 ? '찾는 중' : `${total.toLocaleString('ko-KR')}곳`}
          {sort === 'distance' && location.label ? `  |  ${location.label} 기준` : ''}
        </Text>
        {hasFilter && (
          <Pressable hitSlop={8} onPress={resetFilters}><Text style={styles.reset}>초기화</Text></Pressable>
        )}
      </View>

      {distanceBlocked && (
        <Text style={styles.notice}>위치 권한이 꺼져 있어 리뷰 많은순으로 보여드려요. 설정에서 위치를 허용하면 가까운 곳부터 볼 수 있어요.</Text>
      )}

      <FlatList
        data={items}
        keyExtractor={(p) => String(p.id)}
        renderItem={({ item }) => (
          <PlaceRow place={item} coords={location.coords} onPress={() => nav.navigate('Web', { path: `/place/${item.id}`, title: item.name })} />
        )}
        contentContainerStyle={styles.listContent}
        onEndReached={() => { if (!loading && page < pages) load(page + 1); }}
        onEndReachedThreshold={0.6}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListFooterComponent={loading ? <ActivityIndicator style={{ margin: 24 }} color={colors.primary} /> : null}
        ListEmptyComponent={
          loading || waitingForLocation ? null : (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>{failed ? '불러오지 못했어요' : '조건에 맞는 곳이 없어요'}</Text>
              <Pressable style={styles.emptyBtn} onPress={failed ? () => load(1) : resetFilters}>
                <Text style={styles.emptyBtnText}>{failed ? '다시 시도' : '조건 초기화'}</Text>
              </Pressable>
            </View>
          )
        }
      />

      <Modal visible={regionOpen} transparent animationType="fade" onRequestClose={() => setRegionOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setRegionOpen(false)}>
          <Pressable style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}>
            <Text style={styles.sheetTitle}>지역 선택</Text>
            <View style={styles.regionGrid}>
              <RegionCell label="전체" active={!region} onPress={() => { setRegion(undefined); setRegionOpen(false); }} />
              {REGIONS.map((r) => (
                <RegionCell key={r.slug} label={r.name} active={region === r.name} onPress={() => { setRegion(r.name); setRegionOpen(false); }} />
              ))}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function Chip({ label, active, onPress, icon, iconRight }: {
  label: string; active: boolean; onPress: () => void; icon?: keyof typeof Ionicons.glyphMap; iconRight?: boolean;
}) {
  const color = active ? colors.white : colors.dark;
  const glyph = icon ? <Ionicons name={icon} size={12} color={color} /> : null;
  return (
    <Pressable style={[styles.chip, active && styles.chipActive]} onPress={onPress}>
      {!iconRight && glyph}
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
      {iconRight && glyph}
    </Pressable>
  );
}

function RegionCell({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable style={[styles.regionCell, active && styles.chipActive]} onPress={onPress}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  inputWrap: {
    marginTop: 8, height: 44, borderRadius: radius.full, backgroundColor: colors.white,
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16,
  },
  input: { flex: 1, fontSize: 15, color: colors.dark, paddingVertical: 0 },
  filterBar: { paddingVertical: 12 },
  chips: { paddingHorizontal: 16, gap: 6, alignItems: 'center' },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, height: 34,
    borderRadius: radius.full, borderWidth: 1, borderColor: colors.gray200, backgroundColor: colors.white,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.dark },
  chipTextActive: { color: colors.white },
  divider: { width: 1.5, height: 18, backgroundColor: colors.gray200, marginHorizontal: 4 },
  summary: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 8 },
  summaryText: { fontSize: 13, fontWeight: '700', color: colors.gray700 },
  reset: { fontSize: 13, fontWeight: '600', color: colors.primary },
  notice: { marginHorizontal: 20, marginBottom: 8, padding: 10, borderRadius: radius.md, backgroundColor: colors.primaryLight, fontSize: 12, color: colors.primary, lineHeight: 17 },
  listContent: { paddingHorizontal: 16, paddingBottom: 24, gap: 10 },
  empty: { alignItems: 'center', paddingTop: 60, gap: 14 },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: colors.gray700 },
  emptyBtn: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: radius.full, backgroundColor: colors.primary },
  emptyBtnText: { color: colors.white, fontSize: 13, fontWeight: '700' },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { backgroundColor: colors.white, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: 20 },
  sheetTitle: { fontSize: 17, fontWeight: '800', color: colors.dark, marginBottom: 14 },
  regionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  regionCell: {
    width: '22.6%', height: 42, alignItems: 'center', justifyContent: 'center',
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.gray200,
  },
});

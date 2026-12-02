import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import DarkHeader from '../components/DarkHeader';
import PostCard from '../components/PostCard';
import { CATEGORIES, fetchFeed, type Category, type CommunityPost } from '../community';
import { useAuth } from '../auth';
import { colors, radius } from '../config';
import type { RootNavigation } from '../navigation';

export default function CommunityScreen() {
  const nav = useNavigation<RootNavigation>();
  const auth = useAuth();
  const [category, setCategory] = useState<Category | null>(null);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [next, setNext] = useState<number | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [refreshing, setRefreshing] = useState(false);
  const loadingMore = useRef(false);

  const load = useCallback(async (cat: Category | null) => {
    try {
      const res = await fetchFeed(cat);
      setPosts(res.data);
      setNext(res.meta.next_before);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useFocusEffect(useCallback(() => { load(category); }, [load, category]));

  const pick = (cat: Category | null) => {
    setCategory(cat);
    setStatus('loading');
    setPosts([]);
  };

  const loadMore = async () => {
    if (!next || loadingMore.current) return;
    loadingMore.current = true;
    try {
      const res = await fetchFeed(category, next);
      setPosts((p) => [...p, ...res.data]);
      setNext(res.meta.next_before);
    } finally {
      loadingMore.current = false;
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await load(category);
    setRefreshing(false);
  };

  const write = () => (auth ? nav.navigate('CommunityWrite', { category: category ?? undefined }) : nav.navigate('Web', { path: '/login', title: '로그인' }));

  return (
    <View style={styles.screen}>
      <DarkHeader title="커뮤니티">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {[{ key: null, label: '전체' }, ...CATEGORIES].map((c) => {
            const active = c.key === category;
            return (
              <Pressable key={c.label} style={[styles.chip, active && styles.chipActive]} onPress={() => pick(c.key)}>
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{c.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </DarkHeader>

      <FlatList
        data={posts}
        keyExtractor={(p) => String(p.id)}
        renderItem={({ item }) => <PostCard post={item} onPress={() => nav.navigate('CommunityPost', { id: item.id })} />}
        contentContainerStyle={styles.list}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListFooterComponent={next ? <ActivityIndicator color={colors.primary} style={{ marginVertical: 16 }} /> : null}
        ListEmptyComponent={
          status === 'loading' ? <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
          : status === 'error' ? (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>글을 불러오지 못했어요</Text>
              <Pressable style={styles.btn} onPress={() => load(category)}><Text style={styles.btnText}>다시 시도</Text></Pressable>
            </View>
          ) : (
            <View style={styles.empty}>
              <Ionicons name="chatbubbles-outline" size={32} color={colors.gray400} />
              <Text style={styles.emptyTitle}>아직 글이 없어요</Text>
              <Text style={styles.emptySub}>다녀온 곳 이야기나 궁금한 점을 먼저 남겨 보세요</Text>
            </View>
          )
        }
      />

      <Pressable style={styles.fab} onPress={write}>
        <Ionicons name="create-outline" size={20} color={colors.white} />
        <Text style={styles.fabText}>글쓰기</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  chips: { gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.full, backgroundColor: 'rgba(255,255,255,0.12)' },
  chipActive: { backgroundColor: colors.primary },
  chipText: { fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.75)' },
  chipTextActive: { color: colors.white },
  list: { padding: 16, gap: 10, paddingBottom: 100 },
  empty: { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: colors.dark },
  emptySub: { fontSize: 13, color: colors.gray500 },
  btn: { marginTop: 8, paddingHorizontal: 18, height: 40, borderRadius: radius.full, backgroundColor: colors.primary, justifyContent: 'center' },
  btnText: { color: colors.white, fontWeight: '700' },
  fab: {
    position: 'absolute', right: 16, bottom: 20, flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 18, height: 48, borderRadius: radius.full, backgroundColor: colors.primary,
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 4,
  },
  fabText: { color: colors.white, fontSize: 15, fontWeight: '800' },
});

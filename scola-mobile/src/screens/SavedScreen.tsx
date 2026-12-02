import { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import PlaceRow from '../components/PlaceRow';
import { refreshBookmarks, useBookmarks } from '../bookmarks';
import { useAuth } from '../auth';
import { useLocation } from '../useLocation';
import { colors, radius } from '../config';
import type { RootNavigation } from '../navigation';

export default function SavedScreen() {
  const nav = useNavigation<RootNavigation>();
  const auth = useAuth();
  const { places } = useBookmarks();
  const location = useLocation();
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(useCallback(() => { refreshBookmarks(); }, []));

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshBookmarks();
    setRefreshing(false);
  };

  if (!auth) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>로그인하면 저장한 곳을 볼 수 있어요</Text>
        <Pressable style={styles.btn} onPress={() => nav.navigate('Web', { path: '/login', title: '로그인' })}>
          <Text style={styles.btnText}>로그인</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.screen}
      data={places}
      keyExtractor={(p) => String(p.id)}
      renderItem={({ item }) => (
        <PlaceRow place={item} coords={location.coords} onPress={() => nav.navigate('Web', { path: `/place/${item.id}`, title: item.name })} />
      )}
      contentContainerStyle={styles.list}
      ListHeaderComponent={places.length > 0 ? <Text style={styles.count}>{places.length}곳</Text> : null}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Ionicons name="heart-outline" size={32} color={colors.gray400} />
          <Text style={styles.emptyTitle}>아직 저장한 곳이 없어요</Text>
          <Text style={styles.emptySub}>장소 카드의 하트를 누르면 여기에 모여요</Text>
          <Pressable style={styles.btn} onPress={() => nav.navigate('Tabs', { screen: 'Search', params: {} })}>
            <Text style={styles.btnText}>장소 찾아보기</Text>
          </Pressable>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  list: { padding: 16, gap: 10, flexGrow: 1 },
  count: { fontSize: 13, fontWeight: '700', color: colors.gray700, marginBottom: 2 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 32, backgroundColor: colors.bg },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: colors.dark },
  emptySub: { fontSize: 13, color: colors.gray500 },
  btn: { marginTop: 8, paddingHorizontal: 20, paddingVertical: 11, borderRadius: radius.full, backgroundColor: colors.primary },
  btnText: { color: colors.white, fontSize: 14, fontWeight: '700' },
});

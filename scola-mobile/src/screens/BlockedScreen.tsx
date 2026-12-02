import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { fetchBlocks, unblockUser } from '../community';
import { colors, radius } from '../config';

export default function BlockedScreen() {
  const [users, setUsers] = useState<{ id: number; nickname: string }[] | null>(null);

  const load = useCallback(() => { fetchBlocks().then(setUsers).catch(() => setUsers([])); }, []);
  useFocusEffect(load);

  const unblock = (id: number) => unblockUser(id).then(load).catch(() => Alert.alert('알림', '잠시 후 다시 시도해 주세요.'));

  return (
    <FlatList
      style={styles.screen}
      data={users ?? []}
      keyExtractor={(u) => String(u.id)}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <Text style={styles.name}>{item.nickname}</Text>
          <Pressable style={styles.btn} onPress={() => unblock(item.id)}>
            <Text style={styles.btnText}>차단 해제</Text>
          </Pressable>
        </View>
      )}
      ListEmptyComponent={users ? <Text style={styles.empty}>차단한 사용자가 없어요</Text> : null}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  list: { padding: 16, gap: 8 },
  row: {
    flexDirection: 'row', alignItems: 'center', padding: 14, backgroundColor: colors.white,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.gray100,
  },
  name: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.dark },
  btn: { paddingHorizontal: 12, height: 34, borderRadius: radius.full, borderWidth: 1, borderColor: colors.gray200, justifyContent: 'center' },
  btnText: { fontSize: 13, fontWeight: '700', color: colors.gray700 },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 14, color: colors.gray500 },
});

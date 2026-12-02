import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../config';
import type { RootNavigation } from '../navigation';
import DarkHeader from '../components/DarkHeader';
import UserAvatar from '../components/UserAvatar';
import { useAuth } from '../auth';
import { useBookmarks } from '../bookmarks';

type Row = { label: string; icon: keyof typeof Ionicons.glyphMap; path?: string; url?: string };

const GROUPS: { title: string; rows: Row[] }[] = [
  {
    title: '둘러보기',
    rows: [
      { label: '사우나 즐기는 법', icon: 'book-outline', path: '/guide' },
      { label: '스콜라 소개', icon: 'information-circle-outline', path: '/about' },
    ],
  },
  {
    title: '함께 만들기',
    rows: [
      { label: '장소 제보하기', icon: 'add-circle-outline', url: 'https://www.instagram.com/scolakr' },
      { label: '제휴 문의', icon: 'briefcase-outline', path: '/partners' },
    ],
  },
  {
    title: '약관',
    rows: [
      { label: '이용약관', icon: 'document-text-outline', path: '/terms' },
      { label: '개인정보처리방침', icon: 'shield-checkmark-outline', path: '/privacy' },
    ],
  },
];

export default function MyScreen() {
  const nav = useNavigation<RootNavigation>();
  const auth = useAuth();
  const savedCount = useBookmarks().places.length;

  const open = (row: Row) => {
    if (row.url) Linking.openURL(row.url).catch(() => {});
    else if (row.path) nav.navigate('Web', { path: row.path, title: row.label });
  };

  return (
    <View style={styles.screen}>
      <DarkHeader title="내 정보" />
      <ScrollView contentContainerStyle={{ paddingTop: 20, paddingBottom: 40 }}>

        <Pressable style={({ pressed }) => [styles.card, pressed && styles.pressed]} onPress={() => nav.navigate('Web', auth ? { path: '/mypage', title: '내 정보' } : { path: '/login', title: '로그인' })}>
          {auth ? <UserAvatar avatar={auth.user?.avatar} size={56} /> : <Image source={require('../../assets/splash/shark.png')} style={styles.mascot} resizeMode="contain" />}
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{auth ? `${auth.user?.nickname ?? '회원'}님` : '저장한 곳, 내가 쓴 후기'}</Text>
            <Text style={styles.cardSub}>{auth ? '내가 쓴 후기, 계정 설정' : '로그인하면 마음에 드는 곳을 저장하고 후기를 남길 수 있어요'}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.gray400} />
        </Pressable>

        {!auth && (
          <View style={styles.authRow}>
            <Pressable style={[styles.authBtn, styles.authPrimary]} onPress={() => nav.navigate('Web', { path: '/login', title: '로그인' })}>
              <Text style={[styles.authText, { color: colors.white }]}>로그인</Text>
            </Pressable>
            <Pressable style={styles.authBtn} onPress={() => nav.navigate('Web', { path: '/register', title: '회원가입' })}>
              <Text style={styles.authText}>회원가입</Text>
            </Pressable>
          </View>
        )}

        <View style={[styles.list, { marginTop: 16 }]}>
          <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]} onPress={() => nav.navigate('Saved')}>
            <Ionicons name="heart" size={19} color={colors.primary} />
            <Text style={styles.rowText}>저장한 곳</Text>
            {auth && savedCount > 0 && <Text style={styles.count}>{savedCount}곳</Text>}
            <Ionicons name="chevron-forward" size={16} color={colors.gray400} />
          </Pressable>
          {auth && (
            <>
              <Pressable style={({ pressed }) => [styles.row, styles.rowTopDivider, pressed && styles.pressed]} onPress={() => nav.navigate('Blocked')}>
                <Ionicons name="ban-outline" size={19} color={colors.gray700} />
                <Text style={styles.rowText}>차단한 사용자</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.gray400} />
              </Pressable>
              <Pressable style={({ pressed }) => [styles.row, styles.rowTopDivider, pressed && styles.pressed]} onPress={() => nav.navigate('Web', { path: '/mypage', title: '내 정보' })}>
                <Ionicons name="person-remove-outline" size={19} color={colors.gray700} />
                <Text style={styles.rowText}>회원 탈퇴</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.gray400} />
              </Pressable>
            </>
          )}
        </View>

        {GROUPS.map((g) => (
          <View key={g.title} style={styles.group}>
            <Text style={styles.groupTitle}>{g.title}</Text>
            <View style={styles.list}>
              {g.rows.map((r, i) => (
                <Pressable
                  key={r.label}
                  style={({ pressed }) => [styles.row, i < g.rows.length - 1 && styles.rowDivider, pressed && styles.pressed]}
                  onPress={() => open(r)}
                >
                  <Ionicons name={r.icon} size={19} color={colors.gray700} />
                  <Text style={styles.rowText}>{r.label}</Text>
                  <Ionicons name={r.url ? 'open-outline' : 'chevron-forward'} size={16} color={colors.gray400} />
                </Pressable>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  card: {
    marginHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16,
    backgroundColor: colors.white, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.gray100,
  },
  pressed: { backgroundColor: colors.primaryLight },
  mascot: { width: 52, height: 64 },
  cardTitle: { fontSize: 16, fontWeight: '800', color: colors.dark },
  cardSub: { fontSize: 12, color: colors.gray500, marginTop: 4, lineHeight: 17 },
  authRow: { flexDirection: 'row', gap: 8, marginHorizontal: 16, marginTop: 10 },
  authBtn: {
    flex: 1, height: 46, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.white, borderWidth: 1, borderColor: colors.gray100,
  },
  authPrimary: { backgroundColor: colors.primary },
  authText: { fontSize: 14, fontWeight: '700', color: colors.dark },
  group: { marginTop: 26 },
  groupTitle: { fontSize: 17, fontWeight: '900', color: colors.dark, letterSpacing: -0.4, paddingHorizontal: 20, marginBottom: 10 },
  list: { marginHorizontal: 16, backgroundColor: colors.white, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.gray100, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, height: 52 },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.gray100 },
  rowTopDivider: { borderTopWidth: 1, borderTopColor: colors.gray100 },
  rowText: { flex: 1, fontSize: 15, color: colors.dark },
  count: { fontSize: 14, fontWeight: '700', color: colors.primary },
});

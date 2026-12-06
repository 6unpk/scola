import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Dimensions, FlatList, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useFocusEffect, useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LevelTag, PostHead, Stars } from '../components/PostCard';
import OptionSheet, { type SheetOption } from '../components/OptionSheet';
import AgreementModal from '../components/AgreementModal';
import UserAvatar from '../components/UserAvatar';
import {
  ApiError, REPORT_REASONS, addComment, blockUser, deleteComment, deletePost, fetchPost, report, setLike, timeAgo,
  type CommunityComment, type CommunityPost,
} from '../community';
import { useAuth } from '../auth';
import { colors, radius } from '../config';
import type { RootNavigation, RootStackParamList } from '../navigation';

type Detail = CommunityPost & { comments: CommunityComment[] };

const IMAGE_WIDTH = Dimensions.get('window').width - 32;

export default function CommunityPostScreen() {
  const nav = useNavigation<RootNavigation>();
  const { id } = useRoute<RouteProp<RootStackParamList, 'CommunityPost'>>().params;
  const insets = useSafeAreaInsets();
  const auth = useAuth();
  const [post, setPost] = useState<Detail | null>(null);
  const [missing, setMissing] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [sheet, setSheet] = useState<{ title?: string; options: SheetOption[] } | null>(null);
  const [agreeing, setAgreeing] = useState(false);

  const load = useCallback(async () => {
    try {
      setPost(await fetchPost(id));
    } catch {
      setMissing(true);
    }
  }, [id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const login = () => nav.navigate('Web', { path: '/login', title: '로그인' });
  const fail = (e: unknown) => Alert.alert('알림', e instanceof Error ? e.message : '잠시 후 다시 시도해 주세요.');

  const askReport = (type: 'post' | 'comment', targetId: number) => {
    setSheet({
      title: '신고 사유를 골라 주세요',
      options: REPORT_REASONS.map((reason) => ({
        label: reason,
        onPress: () => report(type, targetId, reason)
          .then(() => Alert.alert('신고가 접수됐어요', '운영자가 24시간 안에 검토할게요.'))
          .catch(fail),
      })),
    });
  };

  const askBlock = (userId: number, nickname: string | null) => {
    Alert.alert(`${nickname ?? '이 사용자'}님을 차단할까요?`, '차단하면 이 사용자의 글과 댓글이 더 이상 보이지 않아요. 내 정보에서 풀 수 있어요.', [
      { text: '취소', style: 'cancel' },
      {
        text: '차단', style: 'destructive',
        onPress: () => blockUser(userId).then(() => {
          if (post?.author.id === userId) nav.goBack();
          else load();
        }).catch(fail),
      },
    ]);
  };

  const postMenu = () => {
    if (!post) return;
    if (!auth) return login();
    if (post.mine) {
      setSheet({
        options: [{
          label: '글 수정',
          onPress: () => nav.navigate('CommunityWrite', { editId: post.id }),
        }, {
          label: '글 삭제', danger: true,
          onPress: () => Alert.alert('글을 삭제할까요?', '삭제하면 되돌릴 수 없어요.', [
            { text: '취소', style: 'cancel' },
            { text: '삭제', style: 'destructive', onPress: () => deletePost(post.id).then(() => nav.goBack()).catch(fail) },
          ]),
        }],
      });
      return;
    }
    const options: SheetOption[] = [{ label: '글 신고', danger: true, onPress: () => askReport('post', post.id) }];
    if (post.author.id) options.push({ label: '작성자 차단', danger: true, onPress: () => askBlock(post.author.id!, post.author.nickname) });
    setSheet({ options });
  };

  const commentMenu = (c: CommunityComment) => {
    if (!auth) return login();
    if (c.mine) {
      setSheet({
        options: [{
          label: '댓글 삭제', danger: true,
          onPress: () => deleteComment(c.id).then(load).catch(fail),
        }],
      });
      return;
    }
    setSheet({
      options: [
        { label: '댓글 신고', danger: true, onPress: () => askReport('comment', c.id) },
        { label: '작성자 차단', danger: true, onPress: () => askBlock(c.author.id!, c.author.nickname) },
      ],
    });
  };

  useLayoutEffect(() => {
    nav.setOptions({
      headerRight: () => (
        <Pressable onPress={postMenu} hitSlop={10}>
          <Ionicons name="ellipsis-horizontal" size={22} color={colors.dark} />
        </Pressable>
      ),
    });
  });

  const toggleLike = async () => {
    if (!post) return;
    if (!auth) return login();
    const on = !post.liked;
    setPost({ ...post, liked: on, likes_count: post.likes_count + (on ? 1 : -1) });
    try {
      const res = await setLike(post.id, on);
      setPost((p) => p && { ...p, liked: res.liked, likes_count: res.likes_count });
    } catch (e) {
      setPost((p) => p && { ...p, liked: !on, likes_count: p.likes_count + (on ? -1 : 1) });
      fail(e);
    }
  };

  const send = async () => {
    if (!auth) return login();
    const body = draft.trim();
    if (!body || !post) return;
    setSending(true);
    try {
      await addComment(post.id, body);
      setDraft('');
      await load();
    } catch (e) {
      if (e instanceof ApiError && e.code === 'agreement_required') setAgreeing(true);
      else fail(e);
    } finally {
      setSending(false);
    }
  };

  if (missing) {
    return (
      <View style={styles.center}>
        <Text style={styles.missing}>삭제됐거나 볼 수 없는 글이에요</Text>
      </View>
    );
  }
  if (!post) return <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>;

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={insets.top + 44}>
      <ScrollView contentContainerStyle={styles.content}>
        <PostHead post={post} />

        {post.place && (
          <Pressable style={styles.place} onPress={() => nav.navigate('Web', { path: `/place/${post.place!.id}`, title: post.place!.name })}>
            <Image source={post.place.thumbnail ? { uri: post.place.thumbnail } : require('../../assets/icon.png')} style={styles.placeThumb} />
            <View style={{ flex: 1 }}>
              <Text style={styles.placeName} numberOfLines={1}>{post.place.name}</Text>
              <Text style={styles.placeAddr} numberOfLines={1}>{post.place.address}</Text>
              {post.rating != null && <View style={{ marginTop: 4 }}><Stars value={post.rating} /></View>}
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.gray400} />
          </Pressable>
        )}

        {!!post.body && <Text style={styles.body}>{post.body}</Text>}
        {post.tags.length > 0 && (
          <View style={styles.tags}>
            {post.tags.map((t) => <View key={t} style={styles.tag}><Text style={styles.tagText}>{t}</Text></View>)}
          </View>
        )}

        {post.images.length > 0 && (
          <FlatList
            horizontal
            pagingEnabled
            data={post.images}
            keyExtractor={(u) => u}
            showsHorizontalScrollIndicator={false}
            style={styles.gallery}
            renderItem={({ item }) => <Image source={{ uri: item }} style={styles.photo} resizeMode="cover" />}
          />
        )}

        <View style={styles.actions}>
          <Pressable style={styles.action} onPress={toggleLike} hitSlop={8}>
            <Ionicons name={post.liked ? 'heart' : 'heart-outline'} size={20} color={post.liked ? colors.primary : colors.gray700} />
            <Text style={styles.actionText}>좋아요 {post.likes_count}</Text>
          </Pressable>
          <View style={styles.action}>
            <Ionicons name="chatbubble-outline" size={18} color={colors.gray700} />
            <Text style={styles.actionText}>댓글 {post.comments.length}</Text>
          </View>
        </View>

        {post.comments.map((c) => (
          <View key={c.id} style={styles.comment}>
            <View style={styles.commentHead}>
              <UserAvatar avatar={c.author.avatar} size={24} />
              <Text style={styles.commentAuthor}>{c.author.nickname ?? '알 수 없음'}</Text>
              <LevelTag level={c.author.level} />
              <Text style={styles.commentTime}>{timeAgo(c.created_at)}</Text>
              <Pressable onPress={() => commentMenu(c)} hitSlop={10} style={{ marginLeft: 'auto' }}>
                <Ionicons name="ellipsis-horizontal" size={16} color={colors.gray400} />
              </Pressable>
            </View>
            <Text style={styles.commentBody}>{c.body}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={[styles.inputBar, { paddingBottom: insets.bottom + 8 }]}>
        {auth ? (
          <>
            <TextInput
              style={styles.input}
              value={draft}
              onChangeText={setDraft}
              placeholder="댓글을 남겨 보세요"
              placeholderTextColor={colors.gray400}
              maxLength={500}
              multiline
            />
            <Pressable style={[styles.send, (!draft.trim() || sending) && { opacity: 0.4 }]} onPress={send} disabled={!draft.trim() || sending}>
              <Ionicons name="arrow-up" size={18} color={colors.white} />
            </Pressable>
          </>
        ) : (
          <Pressable style={styles.loginBar} onPress={login}>
            <Text style={styles.loginText}>로그인하고 댓글 남기기</Text>
          </Pressable>
        )}
      </View>

      <OptionSheet title={sheet?.title} options={sheet?.options ?? null} onClose={() => setSheet(null)} />
      <AgreementModal visible={agreeing} onClose={() => setAgreeing(false)} onAgreed={() => { setAgreeing(false); send(); }} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  missing: { fontSize: 15, color: colors.gray500 },
  content: { padding: 16, paddingBottom: 24 },
  place: {
    flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, padding: 10,
    borderWidth: 1, borderColor: colors.gray100, borderRadius: radius.lg,
  },
  placeThumb: { width: 52, height: 52, borderRadius: radius.md, backgroundColor: colors.gray100 },
  placeName: { fontSize: 15, fontWeight: '800', color: colors.dark },
  placeAddr: { fontSize: 12, color: colors.gray500, marginTop: 2 },
  body: { marginTop: 14, fontSize: 16, lineHeight: 25, color: colors.dark },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.full, backgroundColor: colors.primaryLight },
  tagText: { fontSize: 12, fontWeight: '600', color: colors.primary },
  gallery: { marginTop: 14, borderRadius: radius.lg },
  photo: { width: IMAGE_WIDTH, height: IMAGE_WIDTH, borderRadius: radius.lg, backgroundColor: colors.gray100 },
  actions: { flexDirection: 'row', gap: 18, marginTop: 16, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: colors.gray100 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionText: { fontSize: 14, fontWeight: '600', color: colors.gray700 },
  comment: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.gray100 },
  commentHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  commentAuthor: { fontSize: 13, fontWeight: '700', color: colors.dark },
  commentTime: { fontSize: 12, color: colors.gray400 },
  commentBody: { marginTop: 4, fontSize: 15, lineHeight: 22, color: colors.dark },
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingHorizontal: 12, paddingTop: 8,
    borderTopWidth: 1, borderTopColor: colors.gray100, backgroundColor: colors.white,
  },
  input: {
    flex: 1, minHeight: 40, maxHeight: 110, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 10,
    borderRadius: radius.xl, backgroundColor: colors.bg, fontSize: 16, color: colors.dark,
  },
  send: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  loginBar: { flex: 1, height: 44, borderRadius: radius.md, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  loginText: { fontSize: 14, fontWeight: '700', color: colors.primary },
});

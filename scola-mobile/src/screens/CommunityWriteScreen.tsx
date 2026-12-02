import { useEffect, useLayoutEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import AgreementModal from '../components/AgreementModal';
import { ApiError, CATEGORIES, createPost, fetchPost, updatePost, uploadImage, type Category } from '../community';
import { fetchPlaces, type SearchPlace } from '../api';
import { colors, radius } from '../config';
import type { RootNavigation, RootStackParamList } from '../navigation';

const MAX_IMAGES = 4;

export default function CommunityWriteScreen() {
  const nav = useNavigation<RootNavigation>();
  const params = useRoute<RouteProp<RootStackParamList, 'CommunityWrite'>>().params;
  const editId = params?.editId;
  const [category, setCategory] = useState<Category>(params?.category ?? 'visit');
  const [body, setBody] = useState('');
  const [rating, setRating] = useState(0);
  const [place, setPlace] = useState<Pick<SearchPlace, 'id' | 'name' | 'road_address' | 'address'> | null>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchPlace[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [agreeing, setAgreeing] = useState(false);

  const visit = category === 'visit';

  useEffect(() => {
    if (!editId) return;
    nav.setOptions({ title: '글 수정' });
    fetchPost(editId).then((p) => {
      setCategory(p.category);
      setBody(p.body ?? '');
      setRating(p.rating ?? 0);
      setImages(p.images);
      if (p.place) setPlace({ id: p.place.id, name: p.place.name, road_address: p.place.address, address: null });
    }).catch(() => Alert.alert('알림', '글을 불러오지 못했어요.'));
  }, [editId, nav]);
  const ready = visit ? !!place && rating > 0 : body.trim().length > 0;

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) { setResults([]); return; }
    const t = setTimeout(() => {
      fetchPlaces({ q, sort: 'reviews', page: 1 }).then((r) => setResults(r.data.slice(0, 6))).catch(() => {});
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  const pickImages = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: MAX_IMAGES - images.length,
      quality: 1,
    });
    if (!res.canceled) setImages((cur) => [...cur, ...res.assets.map((a) => a.uri)].slice(0, MAX_IMAGES));
  };

  const submit = async () => {
    if (!ready || busy) return;
    setBusy(true);
    try {
      const urls = [];
      for (const uri of images) urls.push(uri.startsWith('https://') ? uri : await uploadImage(uri));
      const fields = { body: body.trim(), place_id: place?.id, rating: visit ? rating : undefined, images: urls };
      const post = editId ? await updatePost(editId, fields) : await createPost({ category, ...fields });
      if (editId) nav.goBack();
      else nav.replace('CommunityPost', { id: post.id });
    } catch (e) {
      if (e instanceof ApiError && e.code === 'agreement_required') setAgreeing(true);
      else Alert.alert('등록하지 못했어요', e instanceof Error ? e.message : '잠시 후 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  };

  useLayoutEffect(() => {
    nav.setOptions({
      headerRight: () => (
        <Pressable onPress={submit} disabled={!ready || busy} hitSlop={10}>
          {busy ? <ActivityIndicator color={colors.primary} />
            : <Text style={[styles.submit, !ready && { color: colors.gray400 }]}>등록</Text>}
        </Pressable>
      ),
    });
  });

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={[styles.cats, !!editId && { display: 'none' }]}>
          {CATEGORIES.map((c) => (
            <Pressable key={c.key} style={[styles.cat, category === c.key && styles.catActive]} onPress={() => setCategory(c.key)}>
              <Text style={[styles.catText, category === c.key && styles.catTextActive]}>{c.label}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>{visit ? '다녀온 곳' : '장소 (선택)'}</Text>
        {place ? (
          <View style={styles.picked}>
            <Ionicons name="location" size={16} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.pickedName} numberOfLines={1}>{place.name}</Text>
              <Text style={styles.pickedAddr} numberOfLines={1}>{place.road_address ?? place.address}</Text>
            </View>
            <Pressable onPress={() => setPlace(null)} hitSlop={10}><Ionicons name="close-circle" size={20} color={colors.gray400} /></Pressable>
          </View>
        ) : (
          <View>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={16} color={colors.gray500} />
              <TextInput
                style={styles.searchInput}
                value={query}
                onChangeText={setQuery}
                placeholder="장소 이름으로 찾기"
                placeholderTextColor={colors.gray400}
              />
            </View>
            {results.map((p) => (
              <Pressable key={p.id} style={styles.result} onPress={() => { setPlace(p); setQuery(''); setResults([]); }}>
                <Text style={styles.resultName} numberOfLines={1}>{p.name}</Text>
                <Text style={styles.resultAddr} numberOfLines={1}>{p.road_address ?? p.address}</Text>
              </Pressable>
            ))}
          </View>
        )}

        {visit && (
          <>
            <Text style={styles.label}>별점</Text>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Pressable key={n} onPress={() => setRating(n)} hitSlop={4}>
                  <Ionicons name={n <= rating ? 'star' : 'star-outline'} size={32} color="#F2A71B" />
                </Pressable>
              ))}
            </View>
          </>
        )}

        <Text style={styles.label}>내용{visit ? ' (선택)' : ''}</Text>
        <TextInput
          style={styles.body}
          value={body}
          onChangeText={setBody}
          placeholder={visit ? '물 온도, 시설, 붐비는 정도, 꿀팁을 남겨 주세요' : category === 'question' ? '궁금한 점을 적어 주세요' : '자유롭게 이야기해 주세요'}
          placeholderTextColor={colors.gray400}
          multiline
          maxLength={1000}
          textAlignVertical="top"
        />
        <Text style={styles.counter}>{body.length}/1000</Text>

        <Text style={styles.label}>사진 ({images.length}/{MAX_IMAGES})</Text>
        <View style={styles.images}>
          {images.map((uri) => (
            <View key={uri} style={styles.imageWrap}>
              <Image source={{ uri }} style={styles.image} />
              <Pressable style={styles.remove} onPress={() => setImages((cur) => cur.filter((u) => u !== uri))} hitSlop={6}>
                <Ionicons name="close" size={14} color={colors.white} />
              </Pressable>
            </View>
          ))}
          {images.length < MAX_IMAGES && (
            <Pressable style={[styles.imageWrap, styles.add]} onPress={pickImages}>
              <Ionicons name="camera-outline" size={24} color={colors.gray500} />
            </Pressable>
          )}
        </View>
        <View style={styles.notice}>
          <Ionicons name="warning-outline" size={16} color={colors.primary} />
          <Text style={styles.noticeText}>
            탕, 탈의실, 사우나 안에서 찍은 사진과 다른 사람이 나온 사진은 올릴 수 없어요. 어기면 글이 삭제되고 이용이 제한돼요.
          </Text>
        </View>
      </ScrollView>
      <AgreementModal visible={agreeing} onClose={() => setAgreeing(false)} onAgreed={() => { setAgreeing(false); submit(); }} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { padding: 16, paddingBottom: 40 },
  submit: { fontSize: 16, fontWeight: '800', color: colors.primary },
  cats: { flexDirection: 'row', gap: 8 },
  cat: { flex: 1, height: 40, borderRadius: radius.full, borderWidth: 1, borderColor: colors.gray200, alignItems: 'center', justifyContent: 'center' },
  catActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  catText: { fontSize: 14, fontWeight: '700', color: colors.gray700 },
  catTextActive: { color: colors.white },
  label: { marginTop: 22, marginBottom: 8, fontSize: 14, fontWeight: '800', color: colors.dark },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 46, paddingHorizontal: 14, borderRadius: radius.md, backgroundColor: colors.bg },
  searchInput: { flex: 1, fontSize: 16, color: colors.dark },
  result: { paddingVertical: 10, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: colors.gray100 },
  resultName: { fontSize: 15, fontWeight: '700', color: colors.dark },
  resultAddr: { fontSize: 12, color: colors.gray500, marginTop: 2 },
  picked: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: radius.md, borderWidth: 1, borderColor: colors.gray100 },
  pickedName: { fontSize: 15, fontWeight: '800', color: colors.dark },
  pickedAddr: { fontSize: 12, color: colors.gray500, marginTop: 2 },
  stars: { flexDirection: 'row', gap: 6 },
  body: { minHeight: 160, padding: 14, borderRadius: radius.md, backgroundColor: colors.bg, fontSize: 16, lineHeight: 24, color: colors.dark },
  counter: { alignSelf: 'flex-end', marginTop: 6, fontSize: 12, color: colors.gray400 },
  images: { flexDirection: 'row', gap: 8 },
  imageWrap: { width: 76, height: 76, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.gray100 },
  image: { width: '100%', height: '100%' },
  remove: { position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' },
  add: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.gray200, borderStyle: 'dashed', backgroundColor: colors.white },
  notice: { flexDirection: 'row', gap: 8, marginTop: 14, padding: 12, borderRadius: radius.md, backgroundColor: colors.primaryLight },
  noticeText: { flex: 1, fontSize: 13, lineHeight: 19, color: colors.dark },
});

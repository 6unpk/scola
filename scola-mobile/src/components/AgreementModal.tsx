import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../config';
import { RULES, agreeToRules } from '../community';

export default function AgreementModal({ visible, onAgreed, onClose }: { visible: boolean; onAgreed: () => void; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const agree = async () => {
    setBusy(true);
    try {
      await agreeToRules();
      onAgreed();
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.box}>
          <Text style={styles.title}>커뮤니티 이용 규칙</Text>
          <Text style={styles.sub}>글과 댓글을 쓰려면 아래 규칙에 동의해 주세요. 규칙을 어기는 내용은 허용하지 않아요.</Text>
          {RULES.map((r) => (
            <View key={r} style={styles.rule}>
              <Text style={styles.dot}>-</Text>
              <Text style={styles.ruleText}>{r}</Text>
            </View>
          ))}
          <Pressable style={styles.primary} onPress={agree} disabled={busy}>
            {busy ? <ActivityIndicator color={colors.white} /> : <Text style={styles.primaryText}>동의하고 계속하기</Text>}
          </Pressable>
          <Pressable style={styles.ghost} onPress={onClose}>
            <Text style={styles.ghostText}>취소</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 24 },
  box: { backgroundColor: colors.white, borderRadius: radius.xl, padding: 22 },
  title: { fontSize: 19, fontWeight: '900', color: colors.dark },
  sub: { fontSize: 13, color: colors.gray500, marginTop: 6, marginBottom: 12, lineHeight: 19 },
  rule: { flexDirection: 'row', gap: 6, marginTop: 8 },
  dot: { fontSize: 14, color: colors.primary, fontWeight: '800' },
  ruleText: { flex: 1, fontSize: 14, lineHeight: 20, color: colors.dark },
  primary: { marginTop: 20, height: 48, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: colors.white, fontSize: 15, fontWeight: '800' },
  ghost: { height: 44, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  ghostText: { color: colors.gray500, fontSize: 14, fontWeight: '600' },
});

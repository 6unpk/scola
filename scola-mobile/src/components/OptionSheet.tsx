import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius } from '../config';

export type SheetOption = { label: string; danger?: boolean; onPress: () => void };

export default function OptionSheet({ title, options, onClose }: { title?: string; options: SheetOption[] | null; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={!!options} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 8 }]}>
          {title && <Text style={styles.title}>{title}</Text>}
          {options?.map((o) => (
            <Pressable key={o.label} style={({ pressed }) => [styles.row, pressed && styles.pressed]} onPress={() => { onClose(); o.onPress(); }}>
              <Text style={[styles.label, o.danger && { color: colors.primary }]}>{o.label}</Text>
            </Pressable>
          ))}
          <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]} onPress={onClose}>
            <Text style={[styles.label, { color: colors.gray500 }]}>취소</Text>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.white, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, paddingTop: 8 },
  title: { fontSize: 13, color: colors.gray500, textAlign: 'center', paddingVertical: 10 },
  row: { height: 52, alignItems: 'center', justifyContent: 'center' },
  pressed: { backgroundColor: colors.bg },
  label: { fontSize: 16, fontWeight: '600', color: colors.dark },
});

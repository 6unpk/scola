import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../config';

export default function DarkHeader({ title, children }: { title?: string; children?: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top }]}>
      {title && <View style={styles.titleRow}><Text style={styles.title}>{title}</Text></View>}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.dark, paddingHorizontal: 16, paddingBottom: 12 },
  titleRow: { height: 52, justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '900', color: colors.white, letterSpacing: -0.5 },
});

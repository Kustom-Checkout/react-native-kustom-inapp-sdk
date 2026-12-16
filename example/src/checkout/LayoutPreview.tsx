import { StyleSheet, View } from 'react-native';
import { useTheme } from '../common/ui/theme';
import type { Layout } from './layouts';

// A small drawing of the screen: lines are the merchant's content, the solid block is the checkout.
export default function LayoutPreview({ layout }: { layout: Layout }) {
  const { border, page, text } = useTheme();
  const { hasCustomHeader, hasTallContentAbove, isScrolledByApp } = layout;

  const lines = (count: number) =>
    Array.from({ length: count }, (_, index) => (
      <View
        key={index}
        style={[
          styles.line,
          { backgroundColor: border },
          index % 2 === 1 && styles.shortLine,
        ]}
      />
    ));

  return (
    <View
      style={[styles.phone, { borderColor: text, backgroundColor: page }]}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      <View
        style={[
          styles.header,
          { backgroundColor: border },
          hasCustomHeader && styles.tallHeader,
        ]}
      />
      <View
        style={[
          styles.content,
          isScrolledByApp && styles.page,
          (hasTallContentAbove || hasCustomHeader) && styles.continues,
        ]}
      >
        {isScrolledByApp && lines(hasTallContentAbove ? 5 : 2)}
        <View style={[styles.checkout, { backgroundColor: text }]} />
        {isScrolledByApp &&
          !hasTallContentAbove &&
          !hasCustomHeader &&
          lines(2)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  phone: { width: 32, height: 48, borderWidth: 1.5, overflow: 'hidden' },
  header: { height: 5 },
  tallHeader: { height: 14 },
  content: { flex: 1 },
  page: { padding: 4, gap: 3 },
  // The checkout goes on below the edge of the screen.
  continues: { paddingBottom: 0 },
  line: { height: 2 },
  shortLine: { width: '60%' },
  checkout: { flex: 1 },
});

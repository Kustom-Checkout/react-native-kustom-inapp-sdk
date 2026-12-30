import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../common/ui/theme';
import LayoutPreview from './LayoutPreview';
import type { Layout } from './layouts';

type Props = {
  layout: Layout;
  isSelected: boolean;
  onSelect: () => void;
  testID: string;
};

export default function LayoutCard({
  layout,
  isSelected,
  onSelect,
  testID,
}: Props) {
  const { border, selected, surface, text } = useTheme();

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: isSelected }}
      accessibilityLabel={`${layout.title}. ${layout.description}`}
      onPress={onSelect}
      testID={testID}
      style={[
        styles.card,
        { borderColor: border, backgroundColor: surface },
        isSelected && [
          styles.selectedCard,
          { borderColor: text, backgroundColor: selected },
        ],
      ]}
    >
      <LayoutPreview layout={layout} />
      <View style={styles.texts}>
        <Text style={[styles.title, { color: text }]}>{layout.title}</Text>
        <Text style={[styles.description, { color: text }]}>
          {layout.description}
        </Text>
      </View>
      <View style={[styles.radio, { borderColor: text }]}>
        {isSelected && <View style={[styles.dot, { backgroundColor: text }]} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 62,
    // One more than the selected card, whose border is one wider, so nothing moves.
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
  selectedCard: {
    borderWidth: 2,
    paddingVertical: 5,
    paddingHorizontal: 11,
  },
  texts: { flex: 1 },
  title: { fontSize: 15, lineHeight: 20, fontWeight: '500' },
  description: { fontSize: 13, lineHeight: 18 },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
});

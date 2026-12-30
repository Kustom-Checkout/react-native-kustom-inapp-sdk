import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../App';
import { useTheme } from '../common/ui/theme';
import testProps from '../common/util/TestProps';

type Props = NativeStackScreenProps<AppStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const { page } = useTheme();

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: page }}
      contentContainerStyle={styles.content}
    >
      <MenuItem
        title="Checkout layouts"
        description="Try the checkout full screen or inside a merchant's page."
        testID="navLayoutOptions"
        onPress={() => navigation.navigate('LayoutOptions')}
      />
      <MenuItem
        title="Kustom Checkout"
        description="Set a snippet, suspend and resume, and see the events."
        testID="navKustomCheckoutView"
        onPress={() => navigation.navigate('KustomCheckout')}
      />
    </ScrollView>
  );
}

function MenuItem({
  title,
  description,
  testID,
  onPress,
}: {
  title: string;
  description: string;
  testID: string;
  onPress: () => void;
}) {
  const { border, surface, text } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.item, { borderColor: border, backgroundColor: surface }]}
      {...testProps(testID)}
    >
      <View style={styles.texts}>
        <Text style={[styles.title, { color: text }]}>{title}</Text>
        <Text style={[styles.description, { color: text }]}>{description}</Text>
      </View>
      <Text style={[styles.title, { color: text }]}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: 24, gap: 8 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderWidth: 1,
  },
  texts: { flex: 1, gap: 4 },
  title: { fontSize: 16, lineHeight: 24, fontWeight: '500' },
  description: { fontSize: 14, lineHeight: 20 },
});

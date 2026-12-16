import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppStackParamList } from '../App';
import { useTheme } from '../common/ui/theme';
import PrimaryButton from '../common/ui/view/PrimaryButton';

type Props = NativeStackScreenProps<AppStackParamList, 'Confirmation'>;

// The SDK only reports that the purchase is complete. Showing a confirmation is up to the merchant's app.
export default function ConfirmationScreen({ navigation, route }: Props) {
  const { border, page, surface, text } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const { orderId } = route.params;

  return (
    <View style={[styles.screen, { backgroundColor: page }]}>
      <View style={styles.content}>
        <Text
          accessibilityRole="header"
          style={[styles.heading, { color: text }]}
        >
          Thank you for your order
        </Text>
        {orderId && (
          <View
            style={[
              styles.card,
              { borderColor: border, backgroundColor: surface },
            ]}
          >
            <Text style={[styles.label, { color: text }]}>Order ID</Text>
            <Text selectable style={[styles.value, { color: text }]}>
              {orderId}
            </Text>
          </View>
        )}
      </View>
      <View
        style={[
          styles.footer,
          { borderColor: border, paddingBottom: Math.max(bottom, 16) },
        ]}
      >
        <PrimaryButton
          title="Back to layouts"
          onPress={navigation.goBack}
          testID="backToLayouts"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flex: 1, padding: 24, gap: 24 },
  heading: { fontSize: 28, lineHeight: 34, fontWeight: '400' },
  card: { padding: 16, gap: 4, borderWidth: 1 },
  label: { fontSize: 14, lineHeight: 20 },
  value: { fontSize: 16, lineHeight: 24, fontWeight: '500' },
  footer: { borderTopWidth: 1, paddingHorizontal: 24, paddingTop: 12 },
});

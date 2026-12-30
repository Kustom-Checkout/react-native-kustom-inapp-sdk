import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppStackParamList } from '../App';
import testProps from '../common/util/TestProps';
import type { OrderSummary } from './orderSummary';

type Props = NativeStackScreenProps<AppStackParamList, 'Confirmation'>;

type Row = {
  title: string;
  value?: string;
  isStacked?: boolean;
  isSmall?: boolean;
};

// Same sizes and colours as the confirmation screens in the native test apps.
const light = {
  background: '#F2F2F7',
  card: '#FFFFFF',
  text: '#000000',
  secondary: '#8E8E93',
  separator: '#E5E5EA',
  success: '#34C759',
};

const dark: typeof light = {
  background: '#000000',
  card: '#1C1C1E',
  text: '#FFFFFF',
  secondary: '#8E8E93',
  separator: '#38383A',
  success: '#30D158',
};

const useColors = () => (useColorScheme() === 'dark' ? dark : light);

const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

const formatTime = (timestamp: number) => {
  const date = new Date(timestamp);
  const [hours, minutes] = [date.getHours(), date.getMinutes()].map((part) =>
    String(part).padStart(2, '0')
  );
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}, ${hours}:${minutes}`;
};

const getSections = (order: OrderSummary): { title: string; rows: Row[] }[] => [
  {
    title: 'Order',
    rows: [
      { title: 'Order ID', value: order.orderId, isStacked: true },
      {
        title: 'Completed',
        value: order.completedAt ? formatTime(order.completedAt) : undefined,
      },
    ],
  },
  {
    title: 'Customer',
    rows: [
      { title: 'Email', value: order.email },
      { title: 'City', value: order.city },
      { title: 'Country', value: order.country },
    ],
  },
  {
    title: 'Delivery',
    rows: [{ title: 'Shipping method', value: order.shippingMethod }],
  },
  {
    title: 'Details',
    rows: [
      {
        title: 'Confirmation URL',
        value: order.confirmationUrl,
        isStacked: true,
        isSmall: true,
      },
    ],
  },
];

// The SDK only reports that the purchase is complete. Showing a confirmation is up to the merchant's app.
export default function ConfirmationScreen({ navigation, route }: Props) {
  const colors = useColors();
  const { bottom } = useSafeAreaInsets();
  const sections = getSections(route.params.order)
    .map(({ title, rows }) => ({ title, rows: rows.filter((r) => r.value) }))
    .filter(({ rows }) => rows.length > 0);

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingBottom: bottom + 32 }]}
    >
      <View style={[styles.icon, { backgroundColor: colors.success }]}>
        <View style={[styles.check, { borderColor: colors.background }]} />
      </View>
      <Text
        accessibilityRole="header"
        style={[styles.title, { color: colors.text }]}
      >
        Thank you for your order
      </Text>
      <Text style={[styles.description, { color: colors.secondary }]}>
        Your order is complete
      </Text>

      {sections.map(({ title, rows }) => (
        <View key={title} style={styles.section}>
          <Text
            accessibilityRole="header"
            style={[styles.sectionTitle, { color: colors.secondary }]}
          >
            {title.toUpperCase()}
          </Text>
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            {rows.map((row, index) => (
              <View key={row.title}>
                {index > 0 && (
                  <View
                    style={[
                      styles.separator,
                      { backgroundColor: colors.separator },
                    ]}
                  />
                )}
                <View style={row.isStacked ? styles.stackedRow : styles.row}>
                  <Text
                    style={[
                      styles.rowText,
                      { color: colors.text },
                      !row.isStacked && styles.sideTitle,
                    ]}
                  >
                    {row.title}
                  </Text>
                  <Text
                    selectable
                    style={[
                      styles.rowText,
                      { color: colors.secondary },
                      !row.isStacked && styles.sideValue,
                      row.isSmall && styles.smallValue,
                    ]}
                  >
                    {row.value}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      ))}

      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.popToTop()}
        style={styles.done}
        {...testProps('confirmationDone')}
      >
        <Text style={styles.doneText}>Done</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 36, paddingHorizontal: 16 },
  icon: {
    // The native icon's circle is 20 of its 24 units wide.
    width: 54,
    height: 54,
    margin: 5,
    borderRadius: 27,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    width: 15,
    height: 28,
    marginBottom: 6,
    borderRightWidth: 5,
    borderBottomWidth: 5,
    transform: [{ rotate: '45deg' }],
  },
  title: {
    marginTop: 20,
    marginHorizontal: 8,
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
  description: {
    marginTop: 8,
    marginBottom: 4,
    marginHorizontal: 8,
    fontSize: 17,
    textAlign: 'center',
  },
  section: { marginTop: 28, gap: 8 },
  sectionTitle: { marginHorizontal: 16, fontSize: 15, fontWeight: '500' },
  card: { borderRadius: 20, overflow: 'hidden' },
  separator: { height: StyleSheet.hairlineWidth, marginHorizontal: 16 },
  row: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  stackedRow: { gap: 4, paddingHorizontal: 16, paddingVertical: 12 },
  rowText: { fontSize: 17 },
  // Shares of the row: sized to its text, Android cuts the last letter when bold text is on.
  sideTitle: { flex: 2 },
  sideValue: { flex: 3, textAlign: 'right' },
  smallValue: { fontSize: 13 },
  done: {
    height: 48,
    marginTop: 44,
    borderRadius: 8,
    backgroundColor: '#EAFE53',
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneText: { fontSize: 17, fontWeight: '500', color: '#000000' },
});

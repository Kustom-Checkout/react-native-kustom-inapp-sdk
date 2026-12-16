import React, { useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  KustomCheckoutView,
  type KustomCheckoutViewProps,
} from 'react-native-kustom-inapp-sdk';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppStackParamList } from '../App';
import { useTheme } from '../common/ui/theme';
import PrimaryButton from '../common/ui/view/PrimaryButton';
import { getLayout } from './layouts';

// Same cast as in KustomCheckoutScreen: root pins react 18, example pins react 19.
const CheckoutView = KustomCheckoutView as unknown as React.ComponentType<
  KustomCheckoutViewProps & React.RefAttributes<KustomCheckoutView>
>;

type ProductEvent = Parameters<
  NonNullable<KustomCheckoutViewProps['onEvent']>
>[0];

const HEADER_HEIGHT = 212;

type Props = NativeStackScreenProps<AppStackParamList, 'Layout'>;

export default function LayoutScreen({ route, navigation }: Props) {
  const { id, snippet, shouldDelayLoad, shouldShowConfirmation } = route.params;
  const { hasCustomHeader, hasTallContentAbove, isScrolledByApp } =
    getLayout(id);
  const { border, page, text } = useTheme();
  const checkoutRef = useRef<KustomCheckoutView>(null);

  const orderId = useRef<string>(undefined);
  const [shouldLoad, setShouldLoad] = useState(!shouldDelayLoad);

  useEffect(() => {
    if (shouldLoad) {
      checkoutRef.current?.setSnippet(snippet);
    }
  }, [shouldLoad, snippet]);

  const handleEvent = ({ action, params }: ProductEvent) => {
    console.log('onEvent', action, JSON.stringify(params));
    if (action === 'load') {
      orderId.current = params.order_id;
    }
    if (action === 'complete' && shouldShowConfirmation) {
      navigation.replace('Confirmation', { orderId: orderId.current });
    }
  };

  const checkout = (
    <CheckoutView
      ref={checkoutRef}
      returnUrl="returnUrl://"
      onEvent={handleEvent}
      onError={(error) => console.log('onError', JSON.stringify(error))}
    />
  );

  return (
    <View style={[styles.screen, { backgroundColor: page }]}>
      {hasCustomHeader && <MerchantHeader onBack={navigation.goBack} />}
      {isScrolledByApp ? (
        <ScrollView
          style={styles.screen}
          contentInsetAdjustmentBehavior={
            hasCustomHeader ? 'never' : 'automatic'
          }
          testID="hostScrollView"
        >
          <View
            style={[
              styles.merchantContent,
              styles.above,
              { borderColor: border },
              hasTallContentAbove && styles.tall,
            ]}
          >
            <Text style={[styles.heading, { color: text }]}>Your order</Text>
            <Text style={[styles.body, { color: text }]}>
              1 × Example product
            </Text>
            <Text style={[styles.body, { color: text }]}>Free shipping</Text>
          </View>
          {checkout}
          <View
            style={[
              styles.merchantContent,
              styles.below,
              { borderColor: border },
            ]}
          >
            <Text style={[styles.body, { color: text }]}>
              Terms · Privacy · Contact
            </Text>
          </View>
        </ScrollView>
      ) : (
        checkout
      )}
      {!shouldLoad && (
        <View style={styles.delayedLoad} pointerEvents="box-none">
          <PrimaryButton
            title="Load checkout"
            onPress={() => setShouldLoad(true)}
            testID="loadCheckout"
          />
        </View>
      )}
    </View>
  );
}

function MerchantHeader({ onBack }: { onBack: () => void }) {
  const isDark = useColorScheme() === 'dark';
  const { page, text } = useTheme();
  const { top } = useSafeAreaInsets();

  return (
    <View
      style={[styles.header, { backgroundColor: text, paddingTop: top }]}
      testID="merchantHeader"
    >
      {Platform.OS === 'android' && (
        <StatusBar barStyle={isDark ? 'dark-content' : 'light-content'} />
      )}
      <Pressable accessibilityRole="button" onPress={onBack} hitSlop={12}>
        <Text style={[styles.body, { color: page }]}>‹ Back</Text>
      </Pressable>
      <Text style={[styles.heading, { color: page }]}>Merchant store</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    height: HEADER_HEIGHT,
    paddingHorizontal: 16,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  merchantContent: { paddingHorizontal: 16, paddingVertical: 24, gap: 4 },
  above: { borderBottomWidth: 1 },
  below: { borderTopWidth: 1 },
  tall: { height: 1300 },
  delayedLoad: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: { fontSize: 20, lineHeight: 28, fontWeight: '500' },
  body: { fontSize: 16, lineHeight: 24 },
});

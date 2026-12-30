import type { KustomCheckoutViewProps } from 'react-native-kustom-inapp-sdk';

export type ProductEvent = Parameters<
  NonNullable<KustomCheckoutViewProps['onEvent']>
>[0];

// What the checkout's events told us about the order. Missing means no event carried it.
export type OrderSummary = {
  orderId?: string;
  completedAt?: number;
  email?: string;
  city?: string;
  country?: string;
  shippingMethod?: string;
  confirmationUrl?: string;
};

type Params = Record<string, unknown>;

const getText = (params: Params, key: string) => {
  const value = params[key];
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
};

const getParams = (params: Params, key: string) =>
  (params[key] ?? {}) as Params;

const getCountry = (address: Params) =>
  getText(address, 'country')?.toUpperCase();

const withAddress = (order: OrderSummary, address: Params) => ({
  ...order,
  email: getText(address, 'email') ?? order.email,
  city: getText(address, 'city') ?? order.city,
  country: getCountry(address) ?? order.country,
});

const withShippingMethod = (order: OrderSummary, option: Params) => ({
  ...order,
  shippingMethod: getText(option, 'name') ?? order.shippingMethod,
});

export const updateOrderSummary = (
  order: OrderSummary,
  { action, params }: ProductEvent
): OrderSummary => {
  switch (action) {
    case 'load':
      return withShippingMethod(
        withAddress(
          { ...order, orderId: getText(params, 'order_id') ?? order.orderId },
          getParams(params, 'shipping_address')
        ),
        getParams(params, 'shipping_option_change')
      );
    case 'change':
    case 'shipping_address_change':
      return withAddress(order, params);
    case 'billing_address_change':
      // Only fills what the shipping address left empty.
      return {
        ...order,
        email: order.email ?? getText(params, 'email'),
        city: order.city ?? getText(params, 'city'),
        country: order.country ?? getCountry(params),
      };
    case 'shipping_option_change':
      return withShippingMethod(order, params);
    case 'complete':
      return {
        ...order,
        confirmationUrl: getText(params, 'uri'),
        completedAt: Date.now(),
      };
    default:
      return order;
  }
};

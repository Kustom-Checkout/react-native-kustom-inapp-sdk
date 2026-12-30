export type Layout = {
  title: string;
  description: string;
  isScrolledByApp?: boolean;
  hasTallContentAbove?: boolean;
  hasCustomHeader?: boolean;
};

export const layouts = {
  fullScreen: {
    title: 'Full screen',
    description: 'Fills the screen, scrolls by itself',
  },
  scrollingPage: {
    title: 'In a scrolling page',
    description: 'Merchant content above and below',
    isScrolledByApp: true,
  },
  longPage: {
    title: 'Far down a long page',
    description: 'Lots of merchant content first',
    isScrolledByApp: true,
    hasTallContentAbove: true,
  },
  customHeader: {
    title: 'Below a custom header',
    description: "Under the merchant's own header",
    isScrolledByApp: true,
    hasCustomHeader: true,
  },
} as const satisfies Record<string, Layout>;

export type LayoutId = keyof typeof layouts;

export const layoutIds = Object.keys(layouts) as LayoutId[];

export const getLayout = (id: LayoutId): Layout => layouts[id];

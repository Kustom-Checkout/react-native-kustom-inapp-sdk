import { Platform, StatusBar, useColorScheme } from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './home/HomeScreen';
import ConfirmationScreen from './checkout/ConfirmationScreen';
import KustomCheckoutScreen from './checkout/KustomCheckoutScreen';
import LayoutOptionsScreen from './checkout/LayoutOptionsScreen';
import LayoutScreen from './checkout/LayoutScreen';
import { getLayout, type LayoutId } from './checkout/layouts';
import type { OrderSummary } from './checkout/orderSummary';
import { useTheme } from './common/ui/theme';

const Stack = createNativeStackNavigator<AppStackParamList>();

const AppStack = ({ snippet }: { snippet?: string }) => {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerBackButtonDisplayMode: 'minimal',
        headerTitleAlign: 'center',
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Kustom Mobile SDK Example' }}
      />
      <Stack.Screen
        name="KustomCheckout"
        component={KustomCheckoutScreen}
        initialParams={{ presetSnippet: snippet }}
      />
      <Stack.Screen
        name="LayoutOptions"
        component={LayoutOptionsScreen}
        initialParams={{ presetSnippet: snippet }}
        options={{ title: 'Checkout' }}
      />
      <Stack.Screen
        name="Layout"
        component={LayoutScreen}
        options={({ route }) => ({
          title: getLayout(route.params.id).title,
          headerShown: !getLayout(route.params.id).hasCustomHeader,
        })}
      />
      <Stack.Screen name="Confirmation" component={ConfirmationScreen} />
    </Stack.Navigator>
  );
};

function App({ snippet }: { snippet?: string }) {
  const isDark = useColorScheme() === 'dark';
  const base = isDark ? DarkTheme : DefaultTheme;
  const { bar, border, page, text } = useTheme();
  const colors = {
    ...base.colors,
    background: page,
    card: bar,
    border,
    text,
    primary: text,
  };

  return (
    <NavigationContainer theme={{ ...base, colors }}>
      {/* iOS picks a readable colour by itself. */}
      {Platform.OS === 'android' && (
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      )}
      <AppStack snippet={snippet} />
    </NavigationContainer>
  );
}

type AppStackParamList = {
  Home: undefined;
  KustomCheckout: { presetSnippet?: string } | undefined;
  LayoutOptions: { presetSnippet?: string } | undefined;
  Layout: {
    id: LayoutId;
    snippet: string;
    shouldDelayLoad: boolean;
    shouldShowConfirmation: boolean;
  };
  Confirmation: { order: OrderSummary };
};

export default App;
export type { AppStackParamList };

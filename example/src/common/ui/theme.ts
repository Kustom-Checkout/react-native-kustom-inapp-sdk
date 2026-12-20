import { useColorScheme } from 'react-native';

type Theme = {
  page: string;
  surface: string;
  selected: string;
  border: string;
  text: string;
  bar: string;
};

// Kustom Design System, "Pages and tools".
const light: Theme = {
  page: '#FDFBF4',
  surface: '#FFFFFF',
  selected: '#F8F5E5',
  border: '#D4CFBC',
  text: '#161616',
  bar: '#EAFE53',
};

const dark: Theme = {
  page: '#161616',
  surface: '#1F1F1F',
  selected: '#262626',
  border: '#3A3A38',
  text: '#FDFBF4',
  bar: '#161616',
};

export const useTheme = () => (useColorScheme() === 'dark' ? dark : light);

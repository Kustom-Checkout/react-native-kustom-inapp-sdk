import { Platform, Settings } from 'react-native';

// Lets a test run preset the snippet instead of typing it:
// xcrun simctl spawn <udid> defaults write kustominappsdk.example snippet -string "..."
// On Android it comes from the launch intent, see MainActivity.kt.
export const getPresetSnippet = (launchSnippet?: string): string =>
  (Platform.OS === 'ios' ? Settings.get('snippet') : launchSnippet) ?? '';

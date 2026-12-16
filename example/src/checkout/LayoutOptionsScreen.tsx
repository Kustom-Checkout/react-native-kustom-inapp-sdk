import { useState } from 'react';
import {
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppStackParamList } from '../App';
import { useTheme } from '../common/ui/theme';
import testProps from '../common/util/TestProps';
import { getPresetSnippet } from '../common/util/presetSnippet';
import LayoutCard from './LayoutCard';
import { getLayout, layoutIds, type LayoutId } from './layouts';

type Props = NativeStackScreenProps<AppStackParamList, 'LayoutOptions'>;

export default function LayoutOptionsScreen({ navigation, route }: Props) {
  const { border, page, surface, text } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const [snippet, setSnippet] = useState(() =>
    getPresetSnippet(route.params?.presetSnippet)
  );
  const [selectedId, setSelectedId] = useState<LayoutId>('fullScreen');
  const canOpen = snippet.trim() !== '';

  return (
    <View style={[styles.screen, { backgroundColor: page }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <View style={styles.section}>
          <SectionHeading
            title="Checkout snippet"
            hint="Paste the html_snippet from an order."
          />
          <View
            style={[
              styles.inputBox,
              { borderColor: border, backgroundColor: surface },
            ]}
          >
            <TextInput
              style={[styles.input, { color: text }]}
              defaultValue={snippet}
              placeholder={'<div id="klarna-checkout-container"…'}
              placeholderTextColor={`${text}99`}
              multiline
              autoCorrect={false}
              autoCapitalize="none"
              spellCheck={false}
              {...testProps('layoutSnippetInput')}
              onChangeText={setSnippet}
            />
          </View>
        </View>

        <View style={styles.section} accessibilityRole="radiogroup">
          <SectionHeading
            title="Layout"
            hint="The solid area is the checkout."
          />
          <View style={styles.cards}>
            {layoutIds.map((id) => (
              <LayoutCard
                key={id}
                layout={getLayout(id)}
                isSelected={id === selectedId}
                onSelect={() => {
                  Keyboard.dismiss();
                  setSelectedId(id);
                }}
                testID={`layout-${id}`}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            borderColor: border,
            backgroundColor: page,
            paddingBottom: Math.max(bottom, 16),
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !canOpen }}
          disabled={!canOpen}
          onPress={() =>
            navigation.navigate('Layout', { id: selectedId, snippet })
          }
          style={[
            styles.button,
            { backgroundColor: text },
            !canOpen && styles.disabledButton,
          ]}
          {...testProps('openCheckout')}
        >
          <Text style={[styles.buttonText, { color: page }]}>
            Open checkout
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function SectionHeading({ title, hint }: { title: string; hint: string }) {
  const { text } = useTheme();

  return (
    <View>
      <Text
        accessibilityRole="header"
        style={[styles.heading, { color: text }]}
      >
        {title}
      </Text>
      <Text style={[styles.hint, { color: text }]}>{hint}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 24, gap: 24 },
  section: { gap: 12 },
  heading: { fontSize: 20, lineHeight: 28, fontWeight: '500' },
  hint: { fontSize: 14, lineHeight: 20 },
  inputBox: { height: 80, padding: 12, borderWidth: 1 },
  input: {
    flex: 1,
    padding: 0,
    paddingTop: 0,
    fontSize: 13,
    textAlignVertical: 'top',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  cards: { gap: 8 },
  footer: { borderTopWidth: 1, paddingHorizontal: 24, paddingTop: 12 },
  button: { height: 48, alignItems: 'center', justifyContent: 'center' },
  disabledButton: { opacity: 0.35 },
  buttonText: { fontSize: 16, fontWeight: '500' },
});

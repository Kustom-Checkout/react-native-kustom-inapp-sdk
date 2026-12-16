import { useState } from 'react';
import {
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppStackParamList } from '../App';
import { useTheme } from '../common/ui/theme';
import PrimaryButton from '../common/ui/view/PrimaryButton';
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
  const [shouldShowConfirmation, setShouldShowConfirmation] = useState(true);
  const [shouldDelayLoad, setShouldDelayLoad] = useState(false);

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

        <View style={styles.section}>
          <SectionHeading title="Options" />
          <View style={styles.options}>
            <OptionSwitch
              title="Show confirmation page"
              isOn={shouldShowConfirmation}
              onChange={setShouldShowConfirmation}
              testID="showConfirmation"
            />
            <OptionSwitch
              title="Delay load"
              hint="Load the checkout when you tap a button."
              isOn={shouldDelayLoad}
              onChange={setShouldDelayLoad}
              testID="delayLoad"
            />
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
        <PrimaryButton
          title="Open checkout"
          isDisabled={snippet.trim() === ''}
          onPress={() =>
            navigation.navigate('Layout', {
              id: selectedId,
              snippet,
              shouldDelayLoad,
              shouldShowConfirmation,
            })
          }
          testID="openCheckout"
        />
      </View>
    </View>
  );
}

function SectionHeading({ title, hint }: { title: string; hint?: string }) {
  const { text } = useTheme();

  return (
    <View>
      <Text
        accessibilityRole="header"
        style={[styles.heading, { color: text }]}
      >
        {title}
      </Text>
      {hint && <Text style={[styles.hint, { color: text }]}>{hint}</Text>}
    </View>
  );
}

function OptionSwitch({
  title,
  hint,
  isOn,
  onChange,
  testID,
}: {
  title: string;
  hint?: string;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
  testID: string;
}) {
  const { border, surface, text } = useTheme();

  return (
    <View style={styles.option}>
      <View style={styles.optionTexts}>
        <Text style={[styles.optionTitle, { color: text }]}>{title}</Text>
        {hint && <Text style={[styles.hint, { color: text }]}>{hint}</Text>}
      </View>
      <Switch
        accessibilityLabel={title}
        accessibilityHint={hint}
        value={isOn}
        onValueChange={onChange}
        trackColor={{ true: text, false: border }}
        thumbColor={surface}
        ios_backgroundColor={border}
        testID={testID}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 24, paddingVertical: 20, gap: 20 },
  section: { gap: 8 },
  heading: { fontSize: 18, lineHeight: 24, fontWeight: '500' },
  hint: { fontSize: 13, lineHeight: 18 },
  inputBox: { height: 64, padding: 10, borderWidth: 1 },
  input: {
    flex: 1,
    padding: 0,
    paddingTop: 0,
    fontSize: 12,
    textAlignVertical: 'top',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  cards: { gap: 8 },
  footer: { borderTopWidth: 1, paddingHorizontal: 24, paddingTop: 12 },
  options: { gap: 12 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  optionTexts: { flex: 1 },
  optionTitle: { fontSize: 15, lineHeight: 20 },
});

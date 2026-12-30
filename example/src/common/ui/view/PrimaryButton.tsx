import { Pressable, StyleSheet, Text } from 'react-native';
import testProps from '../../util/TestProps';
import { useTheme } from '../theme';

type Props = {
  title: string;
  onPress: () => void;
  isDisabled?: boolean;
  testID: string;
};

export default function PrimaryButton({
  title,
  onPress,
  isDisabled = false,
  testID,
}: Props) {
  const { page, text } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={[
        styles.button,
        { backgroundColor: text },
        isDisabled && styles.disabled,
      ]}
      {...testProps(testID)}
    >
      <Text style={[styles.title, { color: page }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.35 },
  title: { fontSize: 16, fontWeight: '500' },
});

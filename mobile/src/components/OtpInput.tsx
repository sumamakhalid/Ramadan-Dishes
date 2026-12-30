import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { fontFor, makeStyles, radius, spacing } from '@/theme';
import { AppText } from './AppText';

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  error?: string | null;
  /** Called when all digits are entered. */
  onComplete?: (value: string) => void;
  autoFocus?: boolean;
}

export interface OtpInputHandle {
  focus: () => void;
}

/**
 * N separate digit boxes backed by ONE hidden TextInput, so typing auto-advances,
 * backspace goes back, and pasting or SMS/email autofill fills every box at once.
 */
export const OtpInput = forwardRef<OtpInputHandle, OtpInputProps>(function OtpInputField(
  { value, onChange, length = 6, error, onComplete, autoFocus },
  ref,
) {
  const styles = useStyles();
  const { t } = useTranslation();
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);

  useImperativeHandle(ref, () => ({ focus: () => inputRef.current?.focus() }));

  const handleChange = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, length);
    onChange(digits);
    if (digits.length === length) {
      onComplete?.(digits);
    }
  };

  const activeIndex = Math.min(value.length, length - 1);

  return (
    <View>
      <Pressable
        onPress={() => inputRef.current?.focus()}
        accessible={false} // Digits read from left to right in Urdu too.
        style={[styles.row, { flexDirection: 'row' }]}>
        {Array.from({ length }).map((_, i) => {
          const isActive = focused && i === activeIndex;
          return (
            <View
              key={i}
              style={[
                styles.box,
                value[i] ? styles.filled : null,
                isActive && styles.active,
                !!error && styles.errorBox,
              ]}>
              <AppText
                style={[fontFor(24, 'extrabold'), styles.digit, value[i] ? styles.digitFilled : null]}
                align="center">
                {value[i] ?? ''}
              </AppText>
            </View>
          );
        })}
      </Pressable>

      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={length}
        autoFocus={autoFocus}
        caretHidden
        accessibilityLabel={t('auth.otp')}
        testID="otp-input"
        style={styles.hiddenInput}
      />

      {error ? (
        <AppText variant="caption" color="error" style={styles.error}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
});

const useStyles = makeStyles(colors => ({
  row: { justifyContent: 'space-between', gap: spacing.sm },
  box: {
    flex: 1,
    aspectRatio: 0.85,
    maxWidth: 56,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.surfaceMuted,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: { borderColor: colors.sun, backgroundColor: colors.sun },
  active: { borderColor: colors.text },
  errorBox: { borderColor: colors.error },
  digit: { color: colors.text, lineHeight: 30 },
  digitFilled: { color: colors.onSun },
  // Kept in the layout (not display:none) so it can receive focus and paste.
  hiddenInput: { position: 'absolute', width: 1, height: 1, opacity: 0, left: 0, top: 0 },
  error: { marginTop: spacing.xs },
}));

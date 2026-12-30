import React, { forwardRef, useState } from 'react';
import { Pressable, TextInput, TextInputProps, View } from 'react-native';
import { Eye, EyeOff, LucideIcon } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { HIT_SLOP, MAX_FONT_SCALE, fontFor, makeStyles, radius, spacing, useColors, useTypography } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { Row } from './Row';

interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string | null;
  hint?: string;
  icon?: LucideIcon;
  /** Shows a show/hide toggle and hides the text by default. */
  password?: boolean;
  containerStyle?: TextInputProps['style'];
}

/** Labelled text field with an optional icon, hint, error and password toggle. */
export const Input = forwardRef<React.ComponentRef<typeof TextInput>, InputProps>(function InputField(
  { label, error, hint, icon, password, keyboardType, onFocus, onBlur, containerStyle, ...rest },
  ref,
) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const { font, isRTL } = useTypography();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(!!password);

  const verbatim = password || keyboardType === 'email-address';
  // No lineHeight on single-line inputs: on Android (new architecture) a lineHeight,
  // even one later overridden with undefined, can leave the typed text undrawn.
  // Email addresses and passwords are Latin whatever the language.
  const base = verbatim ? fontFor(16) : font(16);
  const direction = {
    textAlign: isRTL && (!verbatim || !rest.value) ? 'right' : 'left',
    writingDirection: isRTL && !verbatim ? 'rtl' : 'ltr',
  } as const;
  const fontStyle = { fontFamily: base.fontFamily, fontSize: base.fontSize };

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <AppText variant="label" style={styles.label}>
          {label}
        </AppText>
      ) : null}

      <Row gap={spacing.sm} style={[styles.field, focused && styles.fieldFocused, !!error && styles.fieldError]}>
        {icon ? <Icon icon={icon} size={20} color={colors.muted} /> : null}
        <TextInput
          ref={ref}
          placeholderTextColor={colors.muted}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          keyboardType={keyboardType}
          secureTextEntry={hidden}
          autoCapitalize={verbatim ? 'none' : rest.autoCapitalize}
          autoCorrect={verbatim ? false : rest.autoCorrect}
          onFocus={e => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
          style={[styles.input, fontStyle, direction]}
        />
        {password ? (
          <Pressable
            hitSlop={HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel={hidden ? t('auth.showPassword') : t('auth.hidePassword')}
            onPress={() => setHidden(h => !h)}>
            <Icon icon={hidden ? Eye : EyeOff} size={20} color={colors.muted} />
          </Pressable>
        ) : null}
      </Row>

      {error ? (
        <AppText variant="caption" color="error" style={styles.message}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" color="muted" style={styles.message}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
});

const useStyles = makeStyles(colors => ({
  container: { alignSelf: 'stretch' },
  label: { marginBottom: spacing.sm },
  field: {
    minHeight: 56,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.surfaceMuted,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.lg,
  },
  fieldFocused: { borderColor: colors.text, backgroundColor: colors.background },
  fieldError: { borderColor: colors.error },
  // Explicit height: Android sometimes measures a controlled TextInput's text area as 0
  // (the field is then only its padding tall and the typed text is invisible).
  input: { flex: 1, color: colors.text, minHeight: 48, paddingVertical: 0, textAlignVertical: 'center' },
  message: { marginTop: spacing.xs },
}));

import React from 'react';
import { Pressable, View } from 'react-native';
import { changeLanguage } from '@/i18n/changeLanguage';
import { Language } from '@/i18n/languages';
import { useLanguageStore } from '@/store/languageStore';
import { fontFor, makeStyles, radius, spacing, useColors } from '@/theme';
import { AppText } from './AppText';

const OPTIONS: { value: Language; label: string }[] = [
  { value: 'en', label: 'EN' },
  { value: 'ur', label: 'اردو' },
];

/**
 * "EN | اردو" pill. Order stays fixed (EN on the left) in both languages so
 * the control doesn't jump around under the user's finger.
 */
export function LanguageToggle({ testID = 'language-toggle' }: { testID?: string }) {
  const styles = useStyles();
  const colors = useColors();
  const language = useLanguageStore(s => s.language);

  return (
    <View style={[styles.pill, { flexDirection: 'row' }]} testID={testID} accessibilityRole="radiogroup">
      {OPTIONS.map(option => {
        const active = option.value === language;
        return (
          <Pressable
            key={option.value}
            testID={`${testID}-${option.value}`}
            accessibilityRole="radio"
            accessibilityLabel={option.value === 'ur' ? 'اردو' : 'English'}
            hitSlop={{ top: 4, bottom: 4 }}
            accessibilityState={{ selected: active }}
            onPress={() => changeLanguage(option.value)}
            style={[styles.segment, active && styles.active]}>
            {/* Each label uses its own script's font regardless of the UI language. */}
            <AppText
              align="center"
              style={[fontFor(13, 'bold', option.value), { color: active ? colors.onInk : colors.textSecondary }]}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  pill: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    padding: 4,
  },
  segment: {
    minWidth: 50,
    // Fits the Urdu label's full Nastaliq line (13pt × 2.5).
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: { backgroundColor: colors.ink },
}));

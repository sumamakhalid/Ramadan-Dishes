import React from 'react';
import { Pressable, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { changeLanguage } from '@/i18n/changeLanguage';
import { Language } from '@/i18n/languages';
import { useLanguageStore } from '@/store/languageStore';
import { toast } from '@/store/toastStore';
import i18n from '@/i18n';
import { fontFor, makeStyles, radius, spacing, useColors } from '@/theme';
import { AppText } from './AppText';
import { BottomSheet } from './BottomSheet';
import { Icon } from './Icon';
import { Row } from './Row';

const OPTIONS: { value: Language; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'ur', label: 'اردو' },
];

/** Bottom sheet to pick the app language (each option in its own script). */
export function LanguageSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const language = useLanguageStore(s => s.language);

  const pick = (value: Language) => {
    onClose();
    if (value !== language) {
      changeLanguage(value);
      toast.success(i18n.t('profile.languageSaved'));
    }
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title={t('profile.chooseLanguage')} testID="language-sheet">
      <View style={styles.list}>
        {OPTIONS.map(option => {
          const selected = option.value === language;
          return (
            <Pressable
              key={option.value}
              onPress={() => pick(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              style={[styles.option, selected && styles.selected]}
              testID={`language-${option.value}`}>
              <Row justify="space-between">
                <AppText color={selected ? 'onInk' : 'text'} style={fontFor(17, 'semibold', option.value)}>
                  {option.label}
                </AppText>
                {selected ? <Icon icon={Check} color={colors.onInk} size={20} strokeWidth={2.6} /> : null}
              </Row>
            </Pressable>
          );
        })}
      </View>
    </BottomSheet>
  );
}

const useStyles = makeStyles(colors => ({
  list: { gap: spacing.sm },
  option: {
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  selected: { backgroundColor: colors.ink },
}));

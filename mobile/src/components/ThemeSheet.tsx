import React from 'react';
import { Pressable, View } from 'react-native';
import { Check, Moon, Smartphone, Sun } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { ThemeMode, useSettingsStore } from '@/store/settingsStore';
import { makeStyles, radius, spacing, useColors } from '@/theme';
import { AppText } from './AppText';
import { BottomSheet } from './BottomSheet';
import { Icon } from './Icon';
import { Row } from './Row';

const OPTIONS: { value: ThemeMode; icon: LucideIcon }[] = [
  { value: 'system', icon: Smartphone },
  { value: 'light', icon: Sun },
  { value: 'dark', icon: Moon },
];

/** Bottom sheet to pick light mode, dark mode, or follow the phone. */
export function ThemeSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const themeMode = useSettingsStore(s => s.themeMode);
  const setThemeMode = useSettingsStore(s => s.setThemeMode);

  const pick = (value: ThemeMode) => {
    onClose();
    setThemeMode(value);
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title={t('profile.chooseAppearance')} testID="theme-sheet">
      <View style={styles.list}>
        {OPTIONS.map(option => {
          const selected = option.value === themeMode;
          return (
            <Pressable
              key={option.value}
              onPress={() => pick(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              style={[styles.option, selected && styles.selected]}
              testID={`theme-${option.value}`}>
              <Row justify="space-between">
                <Row gap={spacing.md} align="center">
                  <Icon icon={option.icon} color={selected ? colors.onInk : colors.textSecondary} size={20} />
                  <AppText variant="label" color={selected ? 'onInk' : 'text'}>
                    {t(`profile.theme.${option.value}`)}
                  </AppText>
                </Row>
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
    paddingVertical: spacing.lg,
  },
  selected: { backgroundColor: colors.ink },
}));

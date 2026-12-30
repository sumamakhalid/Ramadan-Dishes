import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components';
import { HIT_SLOP, useColors } from '@/theme';

/** Back arrow for the stack header. Points to the right in Urdu. */
export function HeaderBackButton({ tint: tintProp }: { tint?: string }) {
  const colors = useColors();
  const tint = tintProp ?? colors.text;
  const navigation = useNavigation();
  const { t } = useTranslation();

  if (!navigation.canGoBack()) {
    return null;
  }

  return (
    <Pressable
      hitSlop={HIT_SLOP}
      onPress={() => navigation.goBack()}
      accessibilityRole="button"
      accessibilityLabel={t('common.back')}
      style={styles.button}>
      <Icon icon={ArrowLeft} directional color={tint} size={24} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { padding: 4 },
});

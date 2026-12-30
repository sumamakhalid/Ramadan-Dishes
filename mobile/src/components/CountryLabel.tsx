import React from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { makeStyles, radius, spacing } from '@/theme';
import { CUISINES } from '@/utils/cuisines';
import { AppText } from './AppText';

/** Flag and name of a dish's country, in that country's colour. Shows nothing for one this version doesn't know. */
export function CountryLabel({ cuisine }: { cuisine?: string | null }) {
  const styles = useStyles();
  const { t } = useTranslation();
  const country = cuisine ? CUISINES[cuisine] : undefined;
  if (!country) {
    return null;
  }
  return (
    <View style={[styles.label, { backgroundColor: country.bg }]}>
      <AppText variant="caption" weight="bold" style={{ color: country.fg }} numberOfLines={1}>
        {`${country.flag} ${t(`interests.options.${cuisine}`)}`}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles(() => ({
  label: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: spacing.sm + 2, paddingVertical: 3 },
}));

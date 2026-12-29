import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { onlineManager } from '@tanstack/react-query';
import { WifiOff } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { makeStyles, spacing, useColors } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { Row } from './Row';

/** Small bar at the top of the screen while the device has no connection. */
export function OfflineBanner() {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [online, setOnline] = useState(onlineManager.isOnline());

  useEffect(() => onlineManager.subscribe(setOnline), []);

  if (online) {
    return null;
  }

  return (
    <View
      pointerEvents="none"
      style={[styles.bar, { paddingTop: insets.top + spacing.xxs }]}
      testID="offline-banner"
      accessibilityLiveRegion="polite">
      <Row gap={spacing.xs} justify="center">
        <Icon icon={WifiOff} size={14} color={colors.onInk} />
        <AppText variant="caption" weight="semibold" style={styles.text}>
          {t('offline.banner')}
        </AppText>
      </Row>
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 900,
    elevation: 900,
    backgroundColor: colors.ink,
    paddingBottom: spacing.xxs,
  },
  text: { color: colors.onInk },
}));

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { UserRound } from 'lucide-react-native';
import { fontFor, makeStyles, useColors } from '@/theme';
import { AppText } from './AppText';
import { CachedImage } from './CachedImage';
import { Icon } from './Icon';

/** Photo, else initials, else a generic person icon (guests). */
export function Avatar({ uri, name, size = 72 }: { uri?: string | null; name?: string | null; size?: number }) {
  const styles = useStyles();
  const colors = useColors();
  const initials = (name ?? '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
      {uri ? (
        <CachedImage uri={uri} style={StyleSheet.absoluteFill} />
      ) : initials ? (
        <AppText style={[fontFor(size * 0.38, 'extrabold'), styles.initials]} align="center">
          {initials}
        </AppText>
      ) : (
        <Icon icon={UserRound} size={size * 0.5} color={colors.onPink} />
      )}
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  circle: { backgroundColor: colors.pink, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  initials: { color: colors.onPink },
}));

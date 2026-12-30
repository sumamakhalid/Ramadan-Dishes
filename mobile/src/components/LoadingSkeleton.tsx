import React, { useEffect, useRef } from 'react';
import { Animated, DimensionValue, StyleProp, View, ViewStyle } from 'react-native';
import { makeStyles, radius, spacing, useColors } from '@/theme';

interface SkeletonProps {
  width?: DimensionValue;
  height?: DimensionValue;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

/** A pulsing placeholder block. */
export function Skeleton({ width = '100%', height = 16, borderRadius = radius.sm, style }: SkeletonProps) {
  const colors = useColors();
  const opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.5, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return <Animated.View style={[{ width, height, borderRadius, backgroundColor: colors.skeleton, opacity }, style]} />;
}

type Preset = 'dishCard' | 'dishGrid' | 'categoryCard' | 'list' | 'detail';

interface LoadingSkeletonProps {
  variant?: Preset;
  count?: number;
  style?: StyleProp<ViewStyle>;
}

/** Ready-made skeletons that match the real components' shapes. */
export function LoadingSkeleton({ variant = 'list', count = 3, style }: LoadingSkeletonProps) {
  const styles = useStyles();
  const items = Array.from({ length: count });

  switch (variant) {
    case 'dishCard':
      return (
        <View style={[styles.rowWrap, style]}>
          {items.map((_, i) => (
            <View key={i} style={styles.dishCard}>
              <Skeleton height={184} borderRadius={radius.card} />
              <Skeleton width="80%" height={14} style={styles.gapSm} />
              <Skeleton width="50%" height={12} style={styles.gapXs} />
            </View>
          ))}
        </View>
      );
    case 'dishGrid':
      return (
        <View style={[styles.grid, style]}>
          {items.map((_, i) => (
            <View key={i} style={styles.gridItem}>
              <Skeleton height={184} borderRadius={radius.card} />
              <Skeleton width="85%" height={14} style={styles.gapSm} />
              <Skeleton width="55%" height={12} style={styles.gapXs} />
            </View>
          ))}
        </View>
      );
    case 'categoryCard':
      return (
        <View style={style}>
          {items.map((_, i) => (
            <Skeleton key={i} height={120} borderRadius={radius.card} style={styles.gapMd} />
          ))}
        </View>
      );
    case 'detail':
      return (
        <View style={style}>
          <Skeleton height={260} borderRadius={0} />
          <View style={styles.padded}>
            <Skeleton width="70%" height={26} />
            <Skeleton width="100%" height={14} style={styles.gapMd} />
            <Skeleton width="90%" height={14} style={styles.gapXs} />
            <Skeleton height={64} borderRadius={radius.card} style={styles.gapMd} />
            {items.map((_, i) => (
              <Skeleton key={i} height={18} style={styles.gapMd} />
            ))}
          </View>
        </View>
      );
    default:
      return (
        <View style={style}>
          {items.map((_, i) => (
            <View key={i} style={styles.listItem}>
              <Skeleton width={92} height={92} borderRadius={radius.md} />
              <View style={styles.flex}>
                <Skeleton width="70%" height={14} />
                <Skeleton width="40%" height={12} style={styles.gapXs} />
              </View>
            </View>
          ))}
        </View>
      );
  }
}

const useStyles = makeStyles(() => ({
  rowWrap: { flexDirection: 'row', gap: spacing.md },
  dishCard: { width: 184 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.lg },
  gridItem: { width: '48%' },
  listItem: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', marginBottom: spacing.lg },
  flex: { flex: 1 },
  padded: { padding: spacing.lg },
  gapXs: { marginTop: spacing.xs },
  gapSm: { marginTop: spacing.sm },
  gapMd: { marginTop: spacing.md },
}));

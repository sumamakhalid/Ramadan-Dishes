import React from 'react';
import { View } from 'react-native';
import { useInterestsStore } from '@/store/interestsStore';
import { makeStyles, spacing } from '@/theme';
import type { CatalogueDish } from '@/types/api';
import { groupByCuisine } from '@/utils/groupByCuisine';
import { CuisineTile } from './CuisineTile';

interface CuisineGridProps {
  /** Only countries that have one of these dishes are shown. */
  dishes: CatalogueDish[];
  onPick: (cuisine: string) => void;
}

/** Two-column grid of countries, the ones this person likes first. */
export function CuisineGrid({ dishes, onPick }: CuisineGridProps) {
  const styles = useStyles();
  const groups = groupByCuisine(
    dishes,
    useInterestsStore(s => s.interests),
  );
  return (
    <View style={styles.grid}>
      {groups.map((group, index) => (
        <CuisineTile
          key={group.cuisine}
          {...group}
          onPress={() => onPick(group.cuisine)}
          // An odd last tile spans the full width.
          style={index === groups.length - 1 && groups.length % 2 === 1 ? styles.full : styles.half}
        />
      ))}
    </View>
  );
}

const useStyles = makeStyles(() => ({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.md },
  half: { width: '48.3%' },
  full: { width: '100%' },
}));

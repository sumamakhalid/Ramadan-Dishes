import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Globe, Leaf, Timer } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useInterestsStore } from '@/store/interestsStore';
import { spacing } from '@/theme';
import type { DishFilters } from '@/types/api';
import { pickedCuisines } from '@/utils/dishFilters';
import { Chip } from './Chip';

export const QUICK_MINUTES = 30;

interface FilterChipsProps {
  value: DishFilters;
  onChange: (value: DishFilters) => void;
  /** Show an "All" chip that clears the filters. */
  showAll?: boolean;
  /** Leaves out "My countries", for a page about one country. */
  oneCountry?: boolean;
}

/** My countries / Vegetarian / Under 30 min toggles (and optional "All"), in reading order. */
export function FilterChips({ value, onChange, showAll, oneCountry }: FilterChipsProps) {
  const { t } = useTranslation();
  const mine = pickedCuisines(useInterestsStore(s => s.interests));
  const none = !value.vegetarian && !value.maxTime && !value.cuisines;

  const chips = [
    ...(showAll
      ? [{ key: 'all', icon: undefined, label: t('filters.all'), selected: none, onPress: () => onChange({}) }]
      : []),
    ...(mine.length && !oneCountry
      ? [
          {
            key: 'countries',
            icon: Globe,
            label: t('filters.myCountries'),
            selected: !!value.cuisines,
            onPress: () => onChange({ ...value, cuisines: value.cuisines ? undefined : mine }),
          },
        ]
      : []),
    {
      key: 'veg',
      label: t('filters.vegetarian'),
      icon: Leaf,
      selected: !!value.vegetarian,
      onPress: () => onChange({ ...value, vegetarian: !value.vegetarian }),
    },
    {
      key: 'quick',
      label: t('filters.quick'),
      icon: Timer,
      selected: !!value.maxTime,
      onPress: () => onChange({ ...value, maxTime: value.maxTime ? undefined : QUICK_MINUTES }),
    },
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.row, { flexDirection: 'row' }]}>
      {chips.map(chip => (
        <Chip
          key={chip.key}
          label={chip.label}
          icon={chip.icon}
          selected={chip.selected}
          onPress={chip.onPress}
          testID={`filter-${chip.key}`}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm, paddingVertical: spacing.xs, flexGrow: 1 },
});

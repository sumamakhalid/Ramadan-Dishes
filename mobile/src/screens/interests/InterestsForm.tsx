import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Button, Chip, Icon, Row, ScreenContainer } from '@/components';
import { useInterestsStore } from '@/store/interestsStore';
import { makeStyles, radius, spacing } from '@/theme';
import { CUISINES } from '@/utils/cuisines';
import { allGroupsChosen, INTEREST_GROUPS } from '@/utils/interests';

interface InterestsFormProps {
  submitLabel: string;
  onSaved?: () => void;
  /** First opening: shows the title, and needs a choice in every group to continue. */
  firstTime?: boolean;
  /** For people who already have an account: shows a link to log in instead. */
  onLogin?: () => void;
}

export function InterestsForm({ submitLabel, onSaved, firstTime = false, onLogin }: InterestsFormProps) {
  const styles = useStyles();
  const { t } = useTranslation();
  const save = useInterestsStore(s => s.save);
  const [chosen, setChosen] = useState(() => useInterestsStore.getState().interests);

  const toggle = (id: string) =>
    setChosen(now => (now.includes(id) ? now.filter(other => other !== id) : [...now, id]));

  const incomplete = firstTime && !allGroupsChosen(chosen);
  const submit = () => {
    save(chosen);
    onSaved?.();
  };

  return (
    <ScreenContainer
      scroll
      edges={firstTime ? ['top', 'bottom'] : ['bottom']}
      contentStyle={styles.content}
      footer={
        <View style={styles.footer}>
          {incomplete ? (
            <AppText variant="caption" color="textSecondary" align="center">
              {t('interests.chooseAll')}
            </AppText>
          ) : null}
          <Button title={submitLabel} size="lg" disabled={incomplete} onPress={submit} testID="interests-save" />
          {onLogin ? (
            <Button title={t('interests.haveAccount')} variant="ghost" onPress={onLogin} testID="interests-login" />
          ) : null}
        </View>
      }>
      {firstTime ? (
        <>
          <AppText variant="h1" accessibilityRole="header" style={styles.title}>
            {t('interests.question')}
          </AppText>
        </>
      ) : null}
      <AppText variant="body" color="textSecondary" style={firstTime && styles.hint}>
        {t(firstTime ? 'interests.hint' : 'interests.editHint')}
      </AppText>

      {INTEREST_GROUPS.map(group => (
        <View key={group.key} style={styles.group}>
          <AppText variant="h3" accessibilityRole="header">
            {t(`interests.groups.${group.key}`)}
          </AppText>
          <View style={styles.chips}>
            {group.options.map(option => {
              const name = option.id.split(':')[1];
              const country = group.key === 'cuisines' ? CUISINES[name] : undefined;
              const selected = chosen.includes(option.id);
              return country ? (
                <Pressable
                  key={option.id}
                  onPress={() => toggle(option.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={({ pressed }) => [styles.country, { backgroundColor: country.bg }, pressed && styles.pressed]}
                  testID={`interest-${option.id}`}>
                  <Row justify="space-between">
                    <AppText variant="h3">{country.flag}</AppText>
                    <View
                      style={[styles.tick, { borderColor: country.fg }, selected && { backgroundColor: country.fg }]}>
                      {selected ? <Icon icon={Check} size={15} color={country.bg} strokeWidth={3.5} /> : null}
                    </View>
                  </Row>
                  <AppText variant="label" weight="extrabold" style={{ color: country.fg }} numberOfLines={2}>
                    {t(`interests.options.${name}`)}
                  </AppText>
                </Pressable>
              ) : (
                <Chip
                  key={option.id}
                  label={t(`interests.options.${name}`)}
                  leading={option.emoji}
                  selected={selected}
                  onPress={() => toggle(option.id)}
                  testID={`interest-${option.id}`}
                />
              );
            })}
          </View>
        </View>
      ))}
    </ScreenContainer>
  );
}

const useStyles = makeStyles(() => ({
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm },
  title: { marginTop: spacing.lg },
  footer: { gap: spacing.sm },
  hint: { marginTop: spacing.sm },
  group: { marginTop: spacing.xxl, gap: spacing.md },
  country: {
    width: '31.4%',
    height: 92,
    borderRadius: radius.md,
    padding: spacing.md,
    justifyContent: 'space-between',
  },
  pressed: { transform: [{ scale: 0.97 }] },
  tick: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
}));

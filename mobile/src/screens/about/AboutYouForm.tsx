import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Button, Chip, Row, ScreenContainer } from '@/components';
import { useAboutYouStore } from '@/store/aboutYouStore';
import { useLanguageStore } from '@/store/languageStore';
import { makeStyles, radius, spacing } from '@/theme';
import { AboutYou, allAnswered, DIETS, FOODS, REGIONS } from '@/utils/aboutYou';
import { nationalityOptions } from '@/utils/nationalities';
import { OptionPicker } from './OptionPicker';

interface AboutYouFormProps {
  submitLabel: string;
  onSaved?: () => void;
  /** First opening: shows the title, and needs an answer to every question to continue. */
  firstTime?: boolean;
}

export function AboutYouForm({ submitLabel, onSaved, firstTime = false }: AboutYouFormProps) {
  const styles = useStyles();
  const { t } = useTranslation();
  const save = useAboutYouStore(s => s.save);
  const [answers, setAnswers] = useState<AboutYou>(() => useAboutYouStore.getState().answers);
  const update = (change: Partial<AboutYou>) => setAnswers(now => ({ ...now, ...change }));
  const language = useLanguageStore(s => s.language);
  const nationalities = useMemo(() => nationalityOptions(language), [language]);
  const regions = useMemo(
    () => REGIONS.map(({ id, emoji }) => ({ id, emoji, label: t(`aboutYou.regions.${id}`) })),
    [t],
  );

  const toggleFood = (id: string) =>
    setAnswers(now => ({
      ...now,
      foods: now.foods.includes(id) ? now.foods.filter(other => other !== id) : [...now.foods, id],
    }));

  const incomplete = firstTime && !allAnswered(answers);
  const submit = () => {
    save(answers);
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
          <Button title={submitLabel} size="lg" disabled={incomplete} onPress={submit} testID="about-save" />
        </View>
      }>
      {firstTime ? (
        <>
          <AppText variant="h1" accessibilityRole="header" style={styles.title}>
            {t('aboutYou.question')}
          </AppText>
        </>
      ) : null}
      <AppText variant="body" color="textSecondary" style={firstTime && styles.hint}>
        {t('aboutYou.hint')}
      </AppText>

      <View style={styles.sections}>
        <OptionPicker
          label={t('aboutYou.region')}
          placeholder={t('aboutYou.chooseRegion')}
          options={regions}
          value={answers.region}
          onChange={region => update({ region })}
          required={firstTime}
          testID="about-region"
        />
        <OptionPicker
          label={t('aboutYou.nationality')}
          placeholder={t('aboutYou.chooseNationality')}
          options={nationalities}
          value={answers.nationality}
          onChange={nationality => update({ nationality })}
          required={firstTime}
          searchable
          testID="about-nationality"
        />

        <View style={styles.group}>
          <AppText variant="h3">{t('aboutYou.diet')}</AppText>
          <Row gap={spacing.md} align="stretch">
            {DIETS.map(({ id, emoji }) => {
              const selected = answers.diet === id;
              return (
                <Pressable
                  key={id}
                  onPress={() => update({ diet: selected ? undefined : id })}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[styles.diet, selected && (id === 'veg' ? styles.veg : styles.nonVeg)]}
                  testID={`diet-${id}`}>
                  <AppText variant="h1">{emoji}</AppText>
                  <AppText
                    variant="label"
                    weight="bold"
                    align="center"
                    color={!selected ? 'text' : id === 'veg' ? 'onLime' : 'onPeach'}>
                    {t(`aboutYou.diets.${id}`)}
                  </AppText>
                  <AppText
                    variant="caption"
                    color={!selected ? 'textSecondary' : id === 'veg' ? 'onLime' : 'onPeach'}
                    align="center">
                    {t(`aboutYou.dietHints.${id}`)}
                  </AppText>
                </Pressable>
              );
            })}
          </Row>
        </View>

        <View style={styles.group}>
          <AppText variant="h3">{t('aboutYou.foods')}</AppText>
          <View style={styles.chips}>
            {FOODS.map(({ id, emoji }) => (
              <Chip
                key={id}
                label={t(`aboutYou.foodOptions.${id}`)}
                leading={emoji}
                selected={answers.foods.includes(id)}
                onPress={() => toggleFood(id)}
                testID={`food-${id}`}
              />
            ))}
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}

const useStyles = makeStyles(colors => ({
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm },
  title: { marginTop: spacing.lg },
  footer: { gap: spacing.sm },
  hint: { marginTop: spacing.sm },
  sections: { marginTop: spacing.xl, gap: spacing.xxl },
  group: { gap: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  diet: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  veg: { backgroundColor: colors.lime },
  nonVeg: { backgroundColor: colors.peach },
}));

import React from 'react';
import { View } from 'react-native';
import { Bookmark, BookmarkCheck, Clock, Sparkles, Users } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { toApiError } from '@/api/errors';
import { AppText, Button, Icon, Row } from '@/components';
import { useSaveRecipe } from '@/hooks/api';
import { makeStyles, radius, spacing, useColors } from '@/theme';
import type { AssistantRecipe, DishListItem } from '@/types/api';

interface AiRecipeCardProps {
  recipe: AssistantRecipe;
  saveToken?: string | null;
  onOpen: (dish: DishListItem) => void;
}

/** A recipe the AI wrote, clearly marked, because nobody has tested it. */
export function AiRecipeCard({ recipe, saveToken, onOpen }: AiRecipeCardProps) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const { mutate: save, data: saved, isPending, error } = useSaveRecipe();

  return (
    <View style={styles.card} testID="ai-recipe">
      <Row gap={spacing.xs} style={styles.badge}>
        <Icon icon={Sparkles} size={15} color={colors.onSun} strokeWidth={2.4} />
        <AppText variant="caption" weight="bold" style={styles.badgeText}>
          {t('assistant.recipe.badge')}
        </AppText>
      </Row>
      <AppText variant="h2" selectable accessibilityRole="header">
        {recipe.name}
      </AppText>
      <Row gap={spacing.lg} wrap>
        <Row gap={spacing.xs}>
          <Icon icon={Clock} size={17} color={colors.textSecondary} />
          <AppText variant="label" color="textSecondary">
            {t('common.minutes', { count: recipe.minutes })}
          </AppText>
        </Row>
        <Row gap={spacing.xs}>
          <Icon icon={Users} size={17} color={colors.textSecondary} />
          <AppText variant="label" color="textSecondary">
            {t('common.servings', { count: recipe.servings })}
          </AppText>
        </Row>
      </Row>

      <AppText variant="h3" style={styles.heading}>
        {t('recipe.ingredients')}
      </AppText>
      {recipe.ingredients.map((item, index) => (
        <AppText key={index} variant="body" selectable>
          {item.amount ? <AppText weight="bold">{`${item.amount} `}</AppText> : null}
          {item.name}
        </AppText>
      ))}

      <AppText variant="h3" style={styles.heading}>
        {t('recipe.steps')}
      </AppText>
      {recipe.steps.map((step, index) => (
        <Row key={index} gap={spacing.md} align="flex-start">
          <AppText variant="body" weight="bold" color="primary">
            {index + 1}
          </AppText>
          <AppText variant="body" selectable style={styles.step}>
            {step}
          </AppText>
        </Row>
      ))}

      <AppText variant="caption" color="muted" style={styles.heading}>
        {t('assistant.recipe.warning')}
      </AppText>

      {saved ? (
        <>
          <Row gap={spacing.xs} style={styles.heading} accessibilityLiveRegion="polite">
            <Icon icon={BookmarkCheck} size={18} color={colors.success} strokeWidth={2.4} />
            <AppText variant="label" weight="bold" color="success" style={styles.step}>
              {t('assistant.recipe.saved')}
            </AppText>
          </Row>
          <Button title={t('assistant.recipe.open')} onPress={() => onOpen(saved)} testID="ai-recipe-open" />
        </>
      ) : saveToken ? (
        <>
          <Button
            title={t(isPending ? 'assistant.recipe.saving' : 'assistant.recipe.save')}
            icon={Bookmark}
            loading={isPending}
            onPress={() => save(saveToken)}
            style={styles.heading}
            testID="ai-recipe-save"
          />
          {error ? (
            <AppText variant="caption" color="error" accessibilityLiveRegion="polite">
              {toApiError(error).message}
            </AppText>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  card: { backgroundColor: colors.surface, borderRadius: radius.card, padding: spacing.lg, gap: spacing.sm },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.sun,
    borderRadius: radius.card,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  badgeText: { color: colors.onSun },
  heading: { marginTop: spacing.sm },
  step: { flex: 1 },
}));

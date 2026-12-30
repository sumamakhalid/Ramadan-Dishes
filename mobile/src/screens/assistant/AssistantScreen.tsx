import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMutation } from '@tanstack/react-query';
import { ChefHat, Send } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { assistantApi } from '@/api/endpoints';
import { toApiError } from '@/api/errors';
import { AppText, Chip, DishCard, EmptyState, Icon, Row, TextLink } from '@/components';
import { useKeyboardOffset } from '@/hooks/useKeyboardOffset';
import type { RootStackScreenProps } from '@/navigation/types';
import { isVegetarian } from '@/store/aboutYouStore';
import { useAuthStore } from '@/store/authStore';
import { myCuisines } from '@/store/interestsStore';
import { MAX_FONT_SCALE, makeStyles, radius, spacing, useColors, useTypography } from '@/theme';
import type { DishListItem } from '@/types/api';
import { AssistantTurn, toHistory } from '@/utils/assistantHistory';
import { AiRecipeCard } from './AiRecipeCard';

const MAX_LENGTH = 500;
const SUGGESTIONS = ['quick', 'ingredients', 'recipe', 'swap'] as const;

/** Chat that suggests dishes from the app and answers cooking questions. */
export function AssistantScreen({ navigation }: RootStackScreenProps<'Assistant'>) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const { font, isRTL } = useTypography();
  const insets = useSafeAreaInsets();
  const keyboardOffset = useKeyboardOffset(true);
  const loggedIn = useAuthStore(s => s.status === 'authenticated');

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const nextId = useRef(1);
  const lastTurnY = useRef(0);
  const shownAnswer = useRef<AssistantTurn['answer']>(undefined);
  const [turns, setTurns] = useState<AssistantTurn[]>([]);
  const [text, setText] = useState('');
  const { mutateAsync, isPending } = useMutation({
    mutationFn: (input: { question: string; earlier: AssistantTurn[] }) =>
      assistantApi.askAssistant(input.question, toHistory(input.earlier), {
        cuisines: myCuisines(),
        vegetarian: isVegetarian(),
      }),
  });

  const ask = useCallback(
    async (rawQuestion: string, retryId?: number) => {
      const question = rawQuestion.trim();
      if (!question || isPending) {
        return;
      }
      const id = retryId ?? nextId.current++;
      const earlier = turns.filter(turn => turn.id !== id);
      setTurns([...earlier, { id, question }]);

      let result: Partial<AssistantTurn>;
      try {
        result = { answer: await mutateAsync({ question, earlier }) };
      } catch (e) {
        const error = toApiError(e);
        result = { error: error.status === 503 ? t('assistant.unavailable') : error.message };
      }
      setTurns(current => current.map(turn => (turn.id === id ? { ...turn, ...result } : turn)));
    },
    [isPending, mutateAsync, t, turns],
  );

  const send = () => {
    if (text.trim() && !isPending) {
      ask(text);
      setText('');
    }
  };

  // An answer can be longer than the screen, so stop at its question and let people read from the top.
  const showLatest = () => {
    const latest = turns[turns.length - 1];
    if (latest?.answer) {
      // Once per answer: saving a recipe also changes the height, and shouldn't move the page.
      if (shownAnswer.current === latest.answer) {
        return;
      }
      shownAnswer.current = latest.answer;
      scrollRef.current?.scrollTo({ y: lastTurnY.current - spacing.sm, animated: true });
    } else if (latest) {
      scrollRef.current?.scrollToEnd({ animated: true });
    }
  };

  if (!loggedIn) {
    return (
      <EmptyState
        icon={ChefHat}
        title={t('assistant.guestTitle')}
        message={t('assistant.guestMessage')}
        actionLabel={t('auth.login')}
        onAction={() => useAuthStore.getState().leaveGuestMode()}
      />
    );
  }

  const openDish = (dish: DishListItem) => navigation.navigate('RecipeDetail', { slug: dish.slug, name: dish.name });
  const remaining = turns[turns.length - 1]?.answer?.remaining;
  const canSend = !!text.trim() && !isPending;
  const base = font(15);
  const direction = { textAlign: isRTL ? 'right' : 'left', writingDirection: isRTL ? 'rtl' : 'ltr' } as const;

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior="padding"
      keyboardVerticalOffset={keyboardOffset}
      testID="assistant-screen">
      <ScrollView
        ref={scrollRef}
        style={styles.root}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={showLatest}>
        {turns.length === 0 ? (
          <View>
            <AppText variant="h1">{t('assistant.introTitle')}</AppText>
            <AppText variant="body" color="textSecondary" style={styles.intro}>
              {t('assistant.introMessage')}
            </AppText>
            <View style={styles.suggestions}>
              {SUGGESTIONS.map(key => {
                const suggestion = t(`assistant.suggestions.${key}`);
                return <Chip key={key} label={suggestion} onPress={() => ask(suggestion)} />;
              })}
            </View>
          </View>
        ) : null}

        {turns.map((turn, index) => (
          <View
            key={turn.id}
            style={styles.turn}
            onLayout={event => {
              if (index === turns.length - 1) {
                lastTurnY.current = event.nativeEvent.layout.y;
              }
            }}>
            <View style={[styles.bubble, styles.question]}>
              <AppText variant="body" style={styles.questionText}>
                {turn.question}
              </AppText>
            </View>
            {turn.answer ? (
              <>
                <View style={[styles.bubble, styles.answer]}>
                  <AppText variant="body" selectable>
                    {turn.answer.reply}
                  </AppText>
                </View>
                {turn.answer.recipe ? (
                  <AiRecipeCard recipe={turn.answer.recipe} saveToken={turn.answer.save_token} onOpen={openDish} />
                ) : null}
                {turn.answer.dishes.map(dish => (
                  <DishCard key={dish.id} dish={dish} variant="list" onPress={() => openDish(dish)} />
                ))}
              </>
            ) : turn.error ? (
              <View style={[styles.bubble, styles.error]}>
                <AppText variant="body" color="error">
                  {turn.error}
                </AppText>
                <TextLink label={t('common.retry')} onPress={() => ask(turn.question, turn.id)} />
              </View>
            ) : (
              <Row gap={spacing.sm} style={[styles.bubble, styles.answer]} accessibilityLiveRegion="polite">
                <ActivityIndicator size="small" color={colors.primary} />
                <AppText variant="body" color="textSecondary">
                  {t('assistant.thinking')}
                </AppText>
              </Row>
            )}
          </View>
        ))}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
        <Row gap={spacing.sm} align="flex-end">
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={t('assistant.placeholder')}
            placeholderTextColor={colors.muted}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            maxLength={MAX_LENGTH}
            multiline
            style={[styles.input, { fontFamily: base.fontFamily, fontSize: base.fontSize }, direction]}
            testID="assistant-input"
          />
          <Pressable
            onPress={send}
            disabled={!canSend}
            accessibilityRole="button"
            accessibilityLabel={t('assistant.send')}
            accessibilityState={{ disabled: !canSend }}
            style={[styles.send, !canSend && styles.sendDisabled]}
            testID="assistant-send">
            <Icon icon={Send} size={20} color={colors.onInk} />
          </Pressable>
        </Row>
        <AppText variant="caption" color="muted" align="center" style={styles.note}>
          {remaining !== undefined && remaining <= 5
            ? t('assistant.remaining', { count: remaining })
            : t('assistant.note')}
        </AppText>
      </View>
    </KeyboardAvoidingView>
  );
}

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, flexGrow: 1 },
  intro: { marginTop: spacing.sm },
  suggestions: { marginTop: spacing.lg, gap: spacing.sm, alignItems: 'flex-start' },
  turn: { gap: spacing.sm, marginBottom: spacing.lg },
  bubble: { maxWidth: '88%', borderRadius: radius.card, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  question: { alignSelf: 'flex-end', backgroundColor: colors.lilac },
  questionText: { color: colors.onLilac },
  answer: { alignSelf: 'flex-start', backgroundColor: colors.surface },
  error: { alignSelf: 'flex-start', alignItems: 'flex-start', gap: spacing.xs, backgroundColor: colors.errorLight },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    backgroundColor: colors.background,
  },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    color: colors.text,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.card,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    textAlignVertical: 'center',
  },
  send: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: { opacity: 0.4 },
  note: { marginTop: spacing.xs },
}));

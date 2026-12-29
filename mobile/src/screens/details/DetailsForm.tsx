import React, { useMemo, useRef } from 'react';
import { KeyboardAvoidingView, TextInput, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Cake, Mail, Phone, UserRound } from 'lucide-react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { AppText, Button, Chip, FormInput, Input, Row, ScreenContainer, TextLink } from '@/components';
import { useKeyboardOffset } from '@/hooks/useKeyboardOffset';
import { useAuthStore } from '@/store/authStore';
import { usePersonalDetailsStore } from '@/store/personalDetailsStore';
import { makeStyles, spacing } from '@/theme';
import { createDetailsSchema, formatBirthDate, GENDERS, NO_DETAILS, PersonalDetails } from '@/utils/personalDetails';

type Ref = React.ComponentRef<typeof TextInput>;

interface DetailsFormProps {
  submitLabel: string;
  onSaved?: () => void;
  /** First opening: shows the title and Skip, and needs at least one answer to continue. */
  firstTime?: boolean;
}

export function DetailsForm({ submitLabel, onSaved, firstTime = false }: DetailsFormProps) {
  const styles = useStyles();
  const { t } = useTranslation();
  const user = useAuthStore(s => (s.status === 'authenticated' ? s.user : null));
  const save = usePersonalDetailsStore(s => s.save);
  const keyboardOffset = useKeyboardOffset(!firstTime);
  const birthDateRef = useRef<Ref>(null);
  const emailRef = useRef<Ref>(null);
  const phoneRef = useRef<Ref>(null);

  const schema = useMemo(() => createDetailsSchema(t), [t]);
  const form = useForm<PersonalDetails>({
    resolver: zodResolver(schema),
    defaultValues: usePersonalDetailsStore.getState().details,
  });
  const values = useWatch({ control: form.control });
  const empty = Object.values(values).every(value => !value?.trim());

  const submit = (details: PersonalDetails) => {
    save(details);
    onSaved?.();
  };
  const onSubmit = form.handleSubmit(submit);

  return (
    <KeyboardAvoidingView style={styles.root} behavior="padding" keyboardVerticalOffset={keyboardOffset}>
      <ScreenContainer
        scroll
        edges={firstTime ? ['top', 'bottom'] : ['bottom']}
        contentStyle={styles.content}
        footer={
          <Button
            title={submitLabel}
            size="lg"
            disabled={firstTime && empty}
            onPress={() => onSubmit()}
            testID="details-save"
          />
        }>
        {firstTime ? (
          <>
            <Row justify="flex-end" style={styles.top}>
              <TextLink label={t('onboarding.skip')} onPress={() => submit(NO_DETAILS)} testID="details-skip" />
            </Row>
            <AppText variant="h1" accessibilityRole="header">
              {t('details.question')}
            </AppText>
          </>
        ) : null}
        <AppText variant="body" color="textSecondary" style={firstTime && styles.hint}>
          {t(user ? 'details.accountHint' : 'details.hint')}
        </AppText>

        <View style={styles.fields}>
          {user ? (
            <Input label={t('auth.name')} icon={UserRound} value={user.name} editable={false} testID="details-name" />
          ) : (
            <FormInput
              control={form.control}
              name="name"
              label={t('auth.name')}
              placeholder={t('auth.namePlaceholder')}
              icon={UserRound}
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => birthDateRef.current?.focus()}
              testID="details-name"
            />
          )}
          <View>
            <AppText variant="label" style={styles.label}>
              {t('details.gender')}
            </AppText>
            <Controller
              control={form.control}
              name="gender"
              render={({ field: { value, onChange } }) => (
                <View style={styles.chips}>
                  {GENDERS.map(gender => (
                    <Chip
                      key={gender}
                      label={t(`details.genders.${gender}`)}
                      selected={value === gender}
                      onPress={() => onChange(value === gender ? '' : gender)}
                      testID={`gender-${gender}`}
                    />
                  ))}
                </View>
              )}
            />
          </View>
          <FormInput
            ref={birthDateRef}
            control={form.control}
            name="birthDate"
            label={t('details.birthDate')}
            placeholder={t('details.birthDatePlaceholder')}
            icon={Cake}
            keyboardType="number-pad"
            maxLength={10}
            format={formatBirthDate}
            autoComplete="birthdate-full"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => (emailRef.current ?? phoneRef.current)?.focus()}
            testID="details-birth-date"
          />
          {user ? (
            <Input label={t('auth.email')} icon={Mail} value={user.email} editable={false} testID="details-email" />
          ) : (
            <FormInput
              ref={emailRef}
              control={form.control}
              name="email"
              label={t('auth.email')}
              placeholder={t('auth.emailPlaceholder')}
              icon={Mail}
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => phoneRef.current?.focus()}
              testID="details-email"
            />
          )}
          <FormInput
            ref={phoneRef}
            control={form.control}
            name="phone"
            label={t('details.phone')}
            placeholder={t('details.phonePlaceholder')}
            icon={Phone}
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            maxLength={24}
            returnKeyType="done"
            testID="details-phone"
          />
        </View>
      </ScreenContainer>
    </KeyboardAvoidingView>
  );
}

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm },
  top: { minHeight: 48, alignItems: 'center' },
  hint: { marginTop: spacing.sm },
  fields: { marginTop: spacing.xl, gap: spacing.lg },
  label: { marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
}));

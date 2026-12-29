import React, { useRef } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { AppText, AuthLayout, Button, FormInput, OtpInput, Row, TextLink } from '@/components';
import { useForgotPassword, useResetPassword } from '@/hooks/api';
import { applyApiErrors, useAuthSchemas } from '@/hooks/useAuthForms';
import { useCountdown } from '@/hooks/useCountdown';
import type { RootStackScreenProps } from '@/navigation/types';
import { toast } from '@/store/toastStore';
import { spacing } from '@/theme';
import type { ResetValues } from '@/utils/validation';

const RESEND_SECONDS = 60;

type Ref = React.ComponentRef<typeof TextInput>;

export function ResetPasswordScreen({ navigation, route }: RootStackScreenProps<'ResetPassword'>) {
  const { t } = useTranslation();
  const { email } = route.params;
  const schemas = useAuthSchemas();
  const passwordRef = useRef<Ref>(null);
  const confirmRef = useRef<Ref>(null);
  const reset = useResetPassword();
  const resend = useForgotPassword();
  // A code was just sent from the previous screen, so start the countdown right away.
  const countdown = useCountdown(RESEND_SECONDS);

  const form = useForm<ResetValues>({
    resolver: zodResolver(schemas.reset),
    defaultValues: { otp: '', password: '', password_confirmation: '' },
  });

  const onSubmit = form.handleSubmit(values =>
    reset.mutate(
      { email, ...values },
      {
        onSuccess: () => {
          toast.success(t('auth.resetSuccess'));
          navigation.popTo('Login');
        },
        onError: error => applyApiErrors(error, form, ['otp', 'password', 'password_confirmation']),
      },
    ),
  );

  const onResend = () =>
    resend.mutate(email, {
      onSuccess: ({ message }) => {
        toast.success(message);
        form.setValue('otp', '');
        countdown.restart();
      },
      onError: error => applyApiErrors(error, form, []),
    });

  return (
    <AuthLayout
      testID="reset-screen"
      topInset={false}
      title={t('auth.resetTitle')}
      subtitle={t('auth.codeSentTo', { email })}
      footer={<TextLink label={t('auth.backToLogin')} onPress={() => navigation.popTo('Login')} />}>
      <View>
        <AppText variant="label" color="textSecondary" style={styles.label}>
          {t('auth.otp')}
        </AppText>
        <Controller
          control={form.control}
          name="otp"
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <OtpInput
              value={value}
              onChange={onChange}
              error={error?.message}
              autoFocus
              onComplete={() => passwordRef.current?.focus()}
            />
          )}
        />
        <Row justify="flex-end" style={styles.resend}>
          {countdown.isRunning ? (
            <AppText variant="bodySmall" color="muted" testID="resend-countdown">
              {t('auth.resendIn', { seconds: countdown.remaining })}
            </AppText>
          ) : (
            <TextLink
              label={t('auth.resendCode')}
              onPress={onResend}
              disabled={resend.isPending}
              testID="resend-code"
            />
          )}
        </Row>
      </View>

      <FormInput
        ref={passwordRef}
        control={form.control}
        name="password"
        label={t('auth.newPassword')}
        placeholder={t('auth.passwordPlaceholder')}
        icon={Lock}
        password
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => confirmRef.current?.focus()}
        testID="reset-password"
      />
      <FormInput
        ref={confirmRef}
        control={form.control}
        name="password_confirmation"
        label={t('auth.confirmPassword')}
        placeholder={t('auth.confirmPassword')}
        icon={Lock}
        password
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={() => onSubmit()}
        testID="reset-confirm"
      />

      <Button title={t('auth.resetPassword')} onPress={onSubmit} loading={reset.isPending} testID="reset-submit" />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  label: { marginBottom: spacing.sm },
  resend: { marginTop: spacing.md },
});

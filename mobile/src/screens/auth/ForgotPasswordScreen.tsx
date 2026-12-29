import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react-native';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { AuthLayout, Button, FormInput, TextLink } from '@/components';
import { useForgotPassword } from '@/hooks/api';
import { applyApiErrors, useAuthSchemas } from '@/hooks/useAuthForms';
import type { RootStackScreenProps } from '@/navigation/types';
import { toast } from '@/store/toastStore';
import type { ForgotValues } from '@/utils/validation';

export function ForgotPasswordScreen({ navigation, route }: RootStackScreenProps<'ForgotPassword'>) {
  const { t } = useTranslation();
  const schemas = useAuthSchemas();
  const forgot = useForgotPassword();

  const form = useForm<ForgotValues>({
    resolver: zodResolver(schemas.forgot),
    defaultValues: { email: route.params?.email ?? '' },
  });

  const onSubmit = form.handleSubmit(({ email }) =>
    forgot.mutate(email, {
      onSuccess: ({ message }) => {
        toast.success(message);
        navigation.navigate('ResetPassword', { email: email.trim().toLowerCase() });
      },
      onError: error => applyApiErrors(error, form, ['email']),
    }),
  );

  return (
    <AuthLayout
      testID="forgot-screen"
      topInset={false}
      title={t('auth.forgotTitle')}
      subtitle={t('auth.forgotSubtitle')}
      footer={<TextLink label={t('auth.backToLogin')} onPress={() => navigation.popTo('Login')} />}>
      <FormInput
        control={form.control}
        name="email"
        label={t('auth.email')}
        placeholder={t('auth.emailPlaceholder')}
        icon={Mail}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={() => onSubmit()}
        autoFocus={!route.params?.email}
        testID="forgot-email"
      />
      <Button title={t('auth.sendCode')} onPress={onSubmit} loading={forgot.isPending} testID="forgot-submit" />
    </AuthLayout>
  );
}

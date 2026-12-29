import React, { useRef } from 'react';
import { TextInput } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Mail, UserRound } from 'lucide-react-native';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { AuthLayout, Button, Divider, FormInput, GoogleLogo, TextLink } from '@/components';
import { useRegister } from '@/hooks/api';
import { applyApiErrors, useAuthSchemas } from '@/hooks/useAuthForms';
import { useGoogleSignIn } from '@/hooks/useGoogleSignIn';
import type { RootStackScreenProps } from '@/navigation/types';
import { usePersonalDetailsStore } from '@/store/personalDetailsStore';
import { toast } from '@/store/toastStore';
import type { RegisterValues } from '@/utils/validation';

type Ref = React.ComponentRef<typeof TextInput>;

export function SignUpScreen({ navigation }: RootStackScreenProps<'SignUp'>) {
  const { t } = useTranslation();
  const schemas = useAuthSchemas();
  const emailRef = useRef<Ref>(null);
  const passwordRef = useRef<Ref>(null);
  const confirmRef = useRef<Ref>(null);
  const register = useRegister();
  const google = useGoogleSignIn();
  const details = usePersonalDetailsStore.getState().details;

  const form = useForm<RegisterValues>({
    resolver: zodResolver(schemas.register),
    // Name and email may already be known from the first opening.
    defaultValues: { name: details.name, email: details.email, password: '', password_confirmation: '' },
  });

  // On success the auth store switches to "authenticated" and the navigator shows the app tabs.
  const onSubmit = form.handleSubmit(values =>
    register.mutate(values, {
      onSuccess: user => toast.success(t('auth.accountCreated', { name: user.name })),
      onError: error => applyApiErrors(error, form, ['name', 'email', 'password', 'password_confirmation']),
    }),
  );

  const busy = register.isPending || google.loading;

  return (
    <AuthLayout
      testID="signup-screen"
      topInset={false}
      title={t('auth.signUpTitle')}
      subtitle={t('auth.signUpSubtitle')}
      footer={
        <TextLink
          prefix={t('auth.haveAccount')}
          label={t('auth.loginLink')}
          onPress={() => navigation.goBack()}
          testID="go-login"
        />
      }>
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
        onSubmitEditing={() => emailRef.current?.focus()}
        testID="signup-name"
      />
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
        onSubmitEditing={() => passwordRef.current?.focus()}
        testID="signup-email"
      />
      <FormInput
        ref={passwordRef}
        control={form.control}
        name="password"
        label={t('auth.password')}
        placeholder={t('auth.passwordPlaceholder')}
        icon={Lock}
        password
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => confirmRef.current?.focus()}
        testID="signup-password"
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
        testID="signup-confirm"
      />

      <Button
        title={t('auth.signUp')}
        onPress={onSubmit}
        loading={register.isPending}
        disabled={busy}
        testID="signup-submit"
      />

      <Divider label={t('auth.or')} />

      <Button
        title={t('auth.signUpWithGoogle')}
        variant="outline"
        leading={<GoogleLogo />}
        onPress={google.signIn}
        loading={google.loading}
        disabled={busy}
        testID="signup-google"
      />
    </AuthLayout>
  );
}

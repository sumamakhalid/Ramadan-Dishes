import React, { useCallback, useRef } from 'react';
import { BackHandler, StyleSheet, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Mail } from 'lucide-react-native';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { AuthLayout, Button, Divider, FormInput, GoogleLogo, Row, TextLink } from '@/components';
import { useLogin } from '@/hooks/api';
import { applyApiErrors, useAuthSchemas } from '@/hooks/useAuthForms';
import { useGoogleSignIn } from '@/hooks/useGoogleSignIn';
import type { RootStackScreenProps } from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { spacing } from '@/theme';
import type { LoginValues } from '@/utils/validation';

export function LoginScreen({ navigation }: RootStackScreenProps<'Login'>) {
  const { t } = useTranslation();
  const schemas = useAuthSchemas();
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const continueAsGuest = useAuthStore(s => s.continueAsGuest);
  const login = useLogin();
  const google = useGoogleSignIn();

  const form = useForm<LoginValues>({
    resolver: zodResolver(schemas.login),
    defaultValues: { email: '', password: '' },
  });

  // Android Back returns to the recipes instead of closing the app.
  useFocusEffect(
    useCallback(() => {
      const back = BackHandler.addEventListener('hardwareBackPress', () => {
        continueAsGuest();
        return true;
      });
      return () => back.remove();
    }, [continueAsGuest]),
  );

  const onSubmit = form.handleSubmit(values =>
    login.mutate(values, {
      onSuccess: user => toast.success(t('auth.welcomeUser', { name: user.name })),
      onError: error => applyApiErrors(error, form, ['email', 'password']),
    }),
  );

  const busy = login.isPending || google.loading;

  return (
    <AuthLayout
      testID="login-screen"
      illustration
      title={t('auth.loginTitle')}
      subtitle={t('auth.loginSubtitle')}
      footer={
        <TextLink
          prefix={t('auth.noAccount')}
          label={t('auth.signUpLink')}
          onPress={() => navigation.navigate('SignUp')}
          testID="go-signup"
        />
      }>
      <FormInput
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
        testID="login-email"
      />
      <View>
        <FormInput
          ref={passwordRef}
          control={form.control}
          name="password"
          label={t('auth.password')}
          placeholder={t('auth.password')}
          icon={Lock}
          password
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={() => onSubmit()}
          testID="login-password"
        />
        <Row justify="flex-end" style={styles.forgot}>
          <TextLink
            label={t('auth.forgotPassword')}
            onPress={() => navigation.navigate('ForgotPassword', { email: form.getValues('email') })}
            testID="go-forgot"
          />
        </Row>
      </View>

      <Button
        title={t('auth.login')}
        onPress={onSubmit}
        loading={login.isPending}
        disabled={busy}
        testID="login-submit"
      />

      <Divider label={t('auth.or')} />

      <Button
        title={t('auth.continueWithGoogle')}
        variant="outline"
        leading={<GoogleLogo />}
        onPress={google.signIn}
        loading={google.loading}
        disabled={busy}
        testID="login-google"
      />
      <Button
        title={t('auth.continueAsGuest')}
        variant="ghost"
        onPress={continueAsGuest}
        disabled={busy}
        style={styles.guest}
        testID="login-guest"
      />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  forgot: { marginTop: spacing.sm },
  guest: { marginTop: -spacing.sm },
});

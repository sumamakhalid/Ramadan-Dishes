import React from 'react';
import { View } from 'react-native';
import { Heart } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { navigationRef } from '@/navigation/navigationRef';
import { useAuthStore } from '@/store/authStore';
import { useLoginPromptStore } from '@/store/loginPromptStore';
import { makeStyles, spacing, useColors } from '@/theme';
import { AppText } from './AppText';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { Icon } from './Icon';

/** Shown when a guest taps a heart. Mount once (App.tsx). */
export function LoginPromptSheet() {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const visible = useLoginPromptStore(s => s.visible);
  const close = useLoginPromptStore(s => s.close);

  const goToAuth = async (screen: 'Login' | 'SignUp') => {
    close();
    // Leaving guest mode swaps the navigator to the auth screens (Login first).
    await useAuthStore.getState().leaveGuestMode();
    if (screen === 'SignUp') {
      setTimeout(() => navigationRef.isReady() && navigationRef.navigate('SignUp'), 50);
    }
  };

  return (
    <BottomSheet visible={visible} onClose={close} testID="login-prompt">
      <View style={styles.heart}>
        <Icon icon={Heart} size={34} color={colors.onPink} fill={colors.onPink} />
      </View>
      <AppText variant="h2" align="center">
        {t('favorites.loginPromptTitle')}
      </AppText>
      <AppText variant="body" color="textSecondary" align="center" style={styles.message}>
        {t('favorites.loginPromptMessage')}
      </AppText>
      <View style={styles.buttons}>
        <Button title={t('auth.login')} onPress={() => goToAuth('Login')} testID="prompt-login" />
        <Button title={t('auth.signUp')} variant="outline" onPress={() => goToAuth('SignUp')} testID="prompt-signup" />
      </View>
    </BottomSheet>
  );
}

const useStyles = makeStyles(colors => ({
  heart: {
    alignSelf: 'center',
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.pink,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  message: { marginTop: spacing.sm },
  buttons: { gap: spacing.md, marginTop: spacing.xl },
}));

import React from 'react';
import { useTranslation } from 'react-i18next';
import type { RootStackScreenProps } from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import { useSetupStore } from '@/store/setupStore';
import { toast } from '@/store/toastStore';
import { InterestsForm } from './InterestsForm';

/** First question, right after the intro screens. */
export function ChooseInterestsScreen() {
  const { t } = useTranslation();
  const { next, skipToLogin } = useSetupStore.getState();
  const loggedOut = useAuthStore(s => s.status === 'unauthenticated');
  return (
    <InterestsForm
      firstTime
      submitLabel={t('interests.continue')}
      onSaved={next}
      onLogin={loggedOut ? skipToLogin : undefined}
    />
  );
}

/** The same choices, opened from Profile. */
export function EditInterestsScreen({ navigation }: RootStackScreenProps<'EditInterests'>) {
  const { t } = useTranslation();
  return (
    <InterestsForm
      submitLabel={t('common.save')}
      onSaved={() => {
        toast.success(t('interests.saved'));
        navigation.goBack();
      }}
    />
  );
}

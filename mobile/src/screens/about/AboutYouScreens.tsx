import React from 'react';
import { useTranslation } from 'react-i18next';
import type { RootStackScreenProps } from '@/navigation/types';
import { useSetupStore } from '@/store/setupStore';
import { toast } from '@/store/toastStore';
import { AboutYouForm } from './AboutYouForm';

/** Second question; then comes login. */
export function TellAboutYouScreen() {
  const { t } = useTranslation();
  return <AboutYouForm firstTime submitLabel={t('interests.continue')} onSaved={useSetupStore.getState().next} />;
}

/** The same questions, opened from Profile. */
export function EditAboutYouScreen({ navigation }: RootStackScreenProps<'EditAboutYou'>) {
  const { t } = useTranslation();
  return (
    <AboutYouForm
      submitLabel={t('common.save')}
      onSaved={() => {
        toast.success(t('aboutYou.saved'));
        navigation.goBack();
      }}
    />
  );
}

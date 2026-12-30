import React from 'react';
import { useTranslation } from 'react-i18next';
import type { RootStackScreenProps } from '@/navigation/types';
import { useSetupStore } from '@/store/setupStore';
import { toast } from '@/store/toastStore';
import { InterestsForm } from './InterestsForm';

/** First question after getting an account. */
export function ChooseInterestsScreen() {
  const { t } = useTranslation();
  const { next } = useSetupStore.getState();
  return <InterestsForm firstTime submitLabel={t('interests.continue')} onSaved={next} />;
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

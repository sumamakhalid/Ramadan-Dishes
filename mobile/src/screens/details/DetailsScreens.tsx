import React from 'react';
import { useTranslation } from 'react-i18next';
import type { RootStackScreenProps } from '@/navigation/types';
import { useSetupStore } from '@/store/setupStore';
import { toast } from '@/store/toastStore';
import { DetailsForm } from './DetailsForm';

/** Asked after creating an account; then the app opens. */
export function GiveDetailsScreen() {
  const { t } = useTranslation();
  return <DetailsForm firstTime submitLabel={t('interests.continue')} onSaved={useSetupStore.getState().next} />;
}

/** The same details, opened from Profile. */
export function EditDetailsScreen({ navigation }: RootStackScreenProps<'EditDetails'>) {
  const { t } = useTranslation();
  return (
    <DetailsForm
      submitLabel={t('common.save')}
      onSaved={() => {
        toast.success(t('details.saved'));
        navigation.goBack();
      }}
    />
  );
}

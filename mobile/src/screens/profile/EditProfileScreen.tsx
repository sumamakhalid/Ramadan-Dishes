import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { zodResolver } from '@hookform/resolvers/zod';
import { Camera, Mail, UserRound } from 'lucide-react-native';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { AppText, Avatar, Button, FormInput, Icon, Input } from '@/components';
import { useUpdateProfile } from '@/hooks/api';
import { applyApiErrors } from '@/hooks/useAuthForms';
import type { RootStackScreenProps } from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { makeStyles, spacing, useColors } from '@/theme';
import type { AvatarFile } from '@/types/api';

export function EditProfileScreen({ navigation }: RootStackScreenProps<'EditProfile'>) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const user = useAuthStore(s => s.user);
  const update = useUpdateProfile();
  const [avatar, setAvatar] = useState<AvatarFile | null>(null);

  const schema = useMemo(
    () =>
      z.object({
        name: z
          .string()
          .trim()
          .min(1, t('validation.required', { field: t('auth.name') }))
          .max(100, t('validation.nameLength')),
      }),
    [t],
  );
  const form = useForm<{ name: string }>({ resolver: zodResolver(schema), defaultValues: { name: user?.name ?? '' } });

  const pickPhoto = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: 1,
      maxWidth: 1200,
      maxHeight: 1200,
      quality: 0.8,
    });
    const asset = result.assets?.[0];
    if (asset?.uri) {
      setAvatar({ uri: asset.uri, name: asset.fileName ?? 'avatar.jpg', type: asset.type ?? 'image/jpeg' });
    }
  };

  const onSubmit = form.handleSubmit(({ name }) =>
    update.mutate(
      { name: name.trim(), ...(avatar ? { avatar } : {}) },
      {
        onSuccess: () => {
          toast.success(t('profile.saved'));
          navigation.goBack();
        },
        onError: error => applyApiErrors(error, form, ['name']),
      },
    ),
  );

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.photo}>
        <Pressable
          onPress={pickPhoto}
          accessibilityRole="button"
          accessibilityLabel={t('profile.changePhoto')}
          testID="edit-photo">
          <Avatar uri={avatar?.uri ?? user?.avatar_url} name={user?.name} size={112} />
          <View style={[styles.camera, { right: 0 }]}>
            <Icon icon={Camera} size={18} color={colors.onInk} />
          </View>
        </Pressable>
        <AppText variant="caption" color="muted" align="center" style={styles.photoHint}>
          {t('profile.photoHint')}
        </AppText>
      </View>

      <View style={styles.form}>
        <FormInput
          control={form.control}
          name="name"
          label={t('auth.name')}
          icon={UserRound}
          autoCapitalize="words"
          returnKeyType="done"
          onSubmitEditing={() => onSubmit()}
          testID="edit-name"
        />
        <Input
          label={t('auth.email')}
          icon={Mail}
          value={user?.email ?? ''}
          editable={false}
          keyboardType="email-address"
          hint={t('profile.emailReadOnly')}
        />
        <Button title={t('profile.saveChanges')} onPress={onSubmit} loading={update.isPending} testID="edit-save" />
      </View>
    </ScrollView>
  );
}

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  photo: { alignItems: 'center' },
  camera: {
    position: 'absolute',
    bottom: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.ink,
    borderWidth: 3,
    borderColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoHint: { marginTop: spacing.sm },
  form: { marginTop: spacing.xl, gap: spacing.lg },
}));

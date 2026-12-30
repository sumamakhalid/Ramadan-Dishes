import React, { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, Share, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DeviceInfo from 'react-native-device-info';
import {
  Bell,
  ChefHat,
  Globe,
  Languages,
  IdCard,
  ChevronRight,
  Info,
  LogOut,
  LucideIcon,
  Moon,
  Pencil,
  Share2,
  ShieldCheck,
  Smartphone,
  Star,
  Sun,
  Trash2,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import {
  AppText,
  Avatar,
  BottomSheet,
  Button,
  Icon,
  LanguageSheet,
  Row,
  StatusBarIcons,
  ThemeSheet,
} from '@/components';
import { toApiError } from '@/api/errors';
import { PRIVACY_URL, RATE_APP_URL } from '@/config/env';
import type { AppTabScreenProps } from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import { useSettingsStore } from '@/store/settingsStore';
import { toast } from '@/store/toastStore';
import { makeStyles, radius, spacing, useColors } from '@/theme';

const VERSION = `${DeviceInfo.getVersion()} (${DeviceInfo.getBuildNumber()})`;

export function ProfileScreen({ navigation }: AppTabScreenProps<'Profile'>) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const user = useAuthStore(s => s.user);
  const loggedIn = useAuthStore(s => s.status === 'authenticated');
  const notifications = useSettingsStore(s => s.notifications);
  const setNotifications = useSettingsStore(s => s.setNotifications);
  const [themeOpen, setThemeOpen] = useState(false);
  const themeMode = useSettingsStore(s => s.themeMode);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  const leaveGuest = (screen?: 'SignUp') => {
    useAuthStore.getState().leaveGuestMode();
    if (screen) {
      setTimeout(() => navigation.navigate(screen), 50);
    }
  };

  const logout = () =>
    Alert.alert(t('profile.logoutTitle'), t('profile.logoutMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('profile.logout'),
        style: 'destructive',
        onPress: () =>
          useAuthStore
            .getState()
            .logout()
            .then(() => toast.info(t('profile.loggedOut'))),
      },
    ]);

  const deleteAccount = () =>
    Alert.alert(t('profile.deleteAccountTitle'), t('profile.deleteAccountMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('profile.deleteAccountConfirm'),
        style: 'destructive',
        onPress: () =>
          useAuthStore
            .getState()
            .deleteAccount()
            .then(() => toast.success(t('profile.accountDeleted')))
            .catch(error => toast.error(toApiError(error).message)),
      },
    ]);

  const rate = async () => {
    if (!RATE_APP_URL || !(await Linking.canOpenURL(RATE_APP_URL).catch(() => false))) {
      toast.info(t('profile.rateUnavailable'));
      return;
    }
    Linking.openURL(RATE_APP_URL);
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ paddingBottom: spacing.xxxl }} testID="profile-screen">
      <View style={[styles.header, { paddingTop: insets.top + spacing.lg }]}>
        <StatusBarIcons on={colors.onNight} />
        <View style={styles.headerPlate} />
        <View style={styles.avatar}>
          <Avatar uri={loggedIn ? user?.avatar_url : null} name={loggedIn ? user?.name : null} size={88} />
        </View>
        <AppText variant="h1" style={styles.name} numberOfLines={2}>
          {loggedIn ? user?.name : t('profile.guest')}
        </AppText>
        {loggedIn ? (
          <>
            <AppText variant="label" style={styles.email}>
              {user?.email}
            </AppText>
            {user && !user.has_password ? (
              <View style={styles.badge}>
                <AppText variant="caption" weight="bold" color="onNight">
                  G · {t('profile.googleBadge')}
                </AppText>
              </View>
            ) : null}
          </>
        ) : null}
      </View>

      <View style={styles.body}>
        {!loggedIn ? (
          <View style={styles.guestCard}>
            <AppText variant="h3" color="onLilac">
              {t('profile.guestTitle')}
            </AppText>
            <AppText variant="bodySmall" color="onLilac">
              {t('profile.guestSubtitle')}
            </AppText>
            <Row gap={spacing.sm} style={styles.guestButtons}>
              <Button
                title={t('auth.login')}
                size="sm"
                variant="dark"
                fullWidth={false}
                style={styles.flex}
                onPress={() => leaveGuest()}
                testID="profile-login"
              />
              <Button
                title={t('auth.signUp')}
                size="sm"
                variant="light"
                fullWidth={false}
                style={styles.flex}
                onPress={() => leaveGuest('SignUp')}
                testID="profile-signup"
              />
            </Row>
          </View>
        ) : null}

        <View style={styles.list}>
          {loggedIn ? (
            <Item
              icon={Pencil}
              label={t('profile.editProfile')}
              onPress={() => navigation.navigate('EditProfile')}
              testID="profile-edit"
            />
          ) : null}
          <Item
            icon={IdCard}
            label={t('details.title')}
            onPress={() => navigation.navigate('EditDetails')}
            testID="profile-details"
          />
          <Item
            icon={ChefHat}
            label={t('interests.title')}
            onPress={() => navigation.navigate('EditInterests')}
            testID="profile-interests"
          />
          <Item
            icon={Globe}
            label={t('aboutYou.title')}
            onPress={() => navigation.navigate('EditAboutYou')}
            testID="profile-about-you"
          />
          <Item
            icon={Languages}
            label={t('profile.language')}
            value={t('profile.languageName')}
            onPress={() => setLanguageOpen(true)}
            testID="profile-language"
          />
          <Item
            icon={themeMode === 'dark' ? Moon : themeMode === 'light' ? Sun : Smartphone}
            label={t('profile.appearance')}
            value={t(`profile.theme.${themeMode}`)}
            onPress={() => setThemeOpen(true)}
            testID="profile-appearance"
          />
          <Item
            icon={Bell}
            label={t('profile.notifications')}
            hint={t('profile.notificationsHint')}
            right={
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ true: colors.secondary, false: colors.border }}
                thumbColor={colors.white}
                testID="profile-notifications"
              />
            }
          />
          <Item
            icon={Share2}
            label={t('profile.shareApp')}
            onPress={() => Share.share({ message: t('profile.shareMessage') })}
          />
          <Item icon={Star} label={t('profile.rateUs')} onPress={rate} />
          <Item icon={Info} label={t('profile.about')} onPress={() => setAboutOpen(true)} />
          <Item icon={ShieldCheck} label={t('profile.privacy')} onPress={() => Linking.openURL(PRIVACY_URL)} />
          {loggedIn ? (
            <>
              <Item icon={LogOut} label={t('profile.logout')} onPress={logout} danger testID="profile-logout" />
              <Item
                icon={Trash2}
                label={t('profile.deleteAccount')}
                onPress={deleteAccount}
                danger
                testID="profile-delete-account"
              />
            </>
          ) : null}
        </View>

        <AppText variant="caption" color="muted" align="center" style={styles.version}>
          {t('profile.version', { version: VERSION })}
        </AppText>
      </View>

      <LanguageSheet visible={languageOpen} onClose={() => setLanguageOpen(false)} />
      <ThemeSheet visible={themeOpen} onClose={() => setThemeOpen(false)} />
      <BottomSheet visible={aboutOpen} onClose={() => setAboutOpen(false)} title={t('app.name')}>
        <AppText variant="body" color="textSecondary" align="center">
          {t('profile.aboutText')}
        </AppText>
        <AppText variant="caption" color="muted" align="center" style={styles.version}>
          {t('profile.version', { version: VERSION })}
        </AppText>
        <Button
          title={t('common.close')}
          variant="outline"
          onPress={() => setAboutOpen(false)}
          style={styles.version}
        />
      </BottomSheet>
    </ScrollView>
  );
}

interface ItemProps {
  icon: LucideIcon;
  label: string;
  value?: string;
  hint?: string;
  onPress?: () => void;
  right?: React.ReactNode;
  danger?: boolean;
  testID?: string;
}

function Item({ icon, label, value, hint, onPress, right, danger, testID }: ItemProps) {
  const styles = useStyles();
  const colors = useColors();
  const tint = danger ? colors.error : colors.text;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [styles.item, pressed && styles.pressed]}
      testID={testID}>
      <Row gap={spacing.md}>
        <View style={[styles.itemIcon, danger && styles.itemIconDanger]}>
          <Icon icon={icon} size={20} color={tint} strokeWidth={2.3} />
        </View>
        <View style={styles.flex}>
          <AppText variant="label" color={danger ? 'error' : 'text'}>
            {label}
          </AppText>
          {hint ? (
            <AppText variant="caption" color="muted">
              {hint}
            </AppText>
          ) : null}
        </View>
        {value ? (
          <AppText variant="bodySmall" color="textSecondary">
            {value}
          </AppText>
        ) : null}
        {right ?? (onPress && !danger ? <Icon icon={ChevronRight} directional size={18} color={colors.muted} /> : null)}
      </Row>
    </Pressable>
  );
}

const useStyles = makeStyles(colors => ({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: {
    backgroundColor: colors.night,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    paddingHorizontal: spacing.xxl,
    paddingBottom: spacing.xxl,
    marginBottom: spacing.xl,
    overflow: 'hidden',
  },
  headerPlate: {
    position: 'absolute',
    right: -56,
    top: -30,
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: colors.nightSoft,
  },
  avatar: { alignSelf: 'flex-start' },
  name: { marginTop: spacing.lg, color: colors.onNight },
  email: { marginTop: spacing.xs, color: colors.onNight },
  badge: {
    alignSelf: 'flex-start',
    marginTop: spacing.md,
    backgroundColor: 'rgba(242,211,148,0.18)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 3,
  },
  body: { paddingHorizontal: spacing.xl },
  guestCard: {
    backgroundColor: colors.lilac,
    borderRadius: radius.card,
    padding: spacing.xl,
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  guestButtons: { marginTop: spacing.sm },
  list: { marginHorizontal: -spacing.sm },
  item: { paddingHorizontal: spacing.sm, minHeight: 64, justifyContent: 'center', borderRadius: radius.md },
  itemIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemIconDanger: { backgroundColor: colors.errorLight },
  pressed: { backgroundColor: colors.surfaceMuted },
  version: { marginTop: spacing.lg },
}));

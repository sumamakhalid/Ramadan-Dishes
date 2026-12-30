import React, { useMemo } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Heart, House, Compass, LucideIcon, UserRound } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Icon } from '@/components';
import { CategoriesScreen } from '@/screens/categories/CategoriesScreen';
import { FavoritesScreen } from '@/screens/favorites/FavoritesScreen';
import { HomeScreen } from '@/screens/home/HomeScreen';
import { ProfileScreen } from '@/screens/profile/ProfileScreen';
import { useLanguageStore } from '@/store/languageStore';
import { usePreparedStore } from '@/store/preparedStore';
import { makeStyles, spacing, useColors } from '@/theme';
import type { AppTabParamList } from './types';

const Tab = createBottomTabNavigator<AppTabParamList>();

/** Icon + label area, excluding the device's bottom inset. */
const BAR_HEIGHT = { en: 64, ur: 82 };
/**
 * Some phones (e.g. gesture navigation on TECNO) report a 0 bottom inset, which
 * would put the labels right on the screen edge; always keep a little padding.
 */
const MIN_BOTTOM_PADDING = spacing.sm;

const TABS: { name: keyof AppTabParamList; component: React.ComponentType<any>; icon: LucideIcon; label: string }[] = [
  { name: 'Home', component: HomeScreen, icon: House, label: 'tabs.home' },
  { name: 'Categories', component: CategoriesScreen, icon: Compass, label: 'tabs.categories' },
  { name: 'Favorites', component: FavoritesScreen, icon: Heart, label: 'tabs.favorites' },
  { name: 'Profile', component: ProfileScreen, icon: UserRound, label: 'tabs.profile' },
];

export function AppTabs() {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const language = useLanguageStore(s => s.language);
  // Home comes first in reading order: on the right in Urdu.
  const tabs = useMemo(() => (language === 'ur' ? [...TABS].reverse() : TABS), [language]);
  const insets = useSafeAreaInsets();
  const preparing = usePreparedStore(s => s.preparing);
  const bottomPadding = Math.max(insets.bottom, MIN_BOTTOM_PADDING);

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: [
          styles.tabBar,
          { height: BAR_HEIGHT[language] + bottomPadding, paddingBottom: bottomPadding },
          preparing && route.name === 'Home' && styles.hidden,
        ],
      })}>
      {tabs.map(tab => (
        <Tab.Screen
          key={tab.name}
          name={tab.name}
          component={tab.component}
          options={{
            tabBarButtonTestID: `tab-${tab.name}`,
            tabBarIcon: ({ color, focused }) => (
              <Icon
                icon={tab.icon}
                color={color}
                size={24}
                strokeWidth={focused ? 2.7 : 2}
                fill={focused && tab.name === 'Favorites' ? color : undefined}
              />
            ),
            tabBarLabel: ({ color, focused }) => (
              <AppText variant="caption" weight={focused ? 'bold' : 'medium'} align="center" style={{ color }}>
                {t(tab.label)}
              </AppText>
            ),
          }}
        />
      ))}
    </Tab.Navigator>
  );
}

const useStyles = makeStyles(colors => ({
  hidden: { display: 'none' },
  tabBar: {
    backgroundColor: colors.background,
    borderTopWidth: 0,
    elevation: 0,
    paddingTop: spacing.sm,
  },
}));

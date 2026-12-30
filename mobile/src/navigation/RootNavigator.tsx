import React, { useEffect } from 'react';
import BootSplash from 'react-native-bootsplash';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { EditAboutYouScreen, TellAboutYouScreen } from '@/screens/about/AboutYouScreens';
import { AssistantScreen } from '@/screens/assistant/AssistantScreen';
import { ForgotPasswordScreen } from '@/screens/auth/ForgotPasswordScreen';
import { LoginScreen } from '@/screens/auth/LoginScreen';
import { ResetPasswordScreen } from '@/screens/auth/ResetPasswordScreen';
import { SignUpScreen } from '@/screens/auth/SignUpScreen';
import { MealDishesScreen } from '@/screens/categories/MealDishesScreen';
import { CategoryDishesScreen } from '@/screens/categories/CategoryDishesScreen';
import { CuisineDishesScreen } from '@/screens/categories/CuisineDishesScreen';
import { IngredientFinderScreen } from '@/screens/ingredients/IngredientFinderScreen';
import { IngredientResultsScreen } from '@/screens/ingredients/IngredientResultsScreen';
import { EditDetailsScreen, GiveDetailsScreen } from '@/screens/details/DetailsScreens';
import { ChooseInterestsScreen, EditInterestsScreen } from '@/screens/interests/InterestsScreens';
import { CookingModeScreen } from '@/screens/recipe/CookingModeScreen';
import { RandomDishScreen } from '@/screens/recipe/RandomDishScreen';
import { SuggestDishScreen } from '@/screens/recipe/SuggestDishScreen';
import { RecipeDetailScreen } from '@/screens/recipe/RecipeDetailScreen';
import { EditProfileScreen } from '@/screens/profile/EditProfileScreen';
import { SearchScreen } from '@/screens/search/SearchScreen';
import { SplashScreen } from '@/screens/SplashScreen';
import { useAuthStore } from '@/store/authStore';
import { useBootStore } from '@/store/bootStore';
import { useSetupStore } from '@/store/setupStore';
import { AppTabs } from './AppTabs';
import type { RootStackParamList } from './types';
import { useStackScreenOptions } from './useStackScreenOptions';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Screens are chosen by auth status. Changing status (login, logout, a 401)
 * swaps the whole group. Without an account, the app itself is shown.
 */
export function RootNavigator() {
  const { t } = useTranslation();
  const status = useAuthStore(s => s.status);
  const screenOptions = useStackScreenOptions();
  // SplashScreen sets this after it has been on screen for its minimum time.
  const splashDone = useBootStore(s => s.splashDone);
  // Only people with an account are asked questions; everyone else goes straight to Home.
  const setupStep = useSetupStore(s => (status === 'authenticated' ? s.step : null));

  // Android can recreate the activity (e.g. after Back closed it) while JS keeps
  // running; bootsplash then shows the native splash again but our JS splash is
  // already done, so hide it here too.
  useEffect(() => {
    if (splashDone) {
      BootSplash.hide({ fade: true });
    }
  }, [splashDone]);

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      {status === 'loading' || !splashDone ? (
        <Stack.Screen name="Splash" component={SplashScreen} options={{ headerShown: false }} />
      ) : setupStep === 'interests' ? (
        <Stack.Screen name="ChooseInterests" component={ChooseInterestsScreen} options={{ headerShown: false }} />
      ) : setupStep === 'aboutYou' ? (
        <Stack.Screen name="TellAboutYou" component={TellAboutYouScreen} options={{ headerShown: false }} />
      ) : status === 'unauthenticated' ? (
        <Stack.Group screenOptions={{ headerTitle: () => null }}>
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false, animationTypeForReplace: 'pop' }}
          />
          <Stack.Screen name="SignUp" component={SignUpScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
        </Stack.Group>
      ) : setupStep === 'details' ? (
        <Stack.Screen name="GiveDetails" component={GiveDetailsScreen} options={{ headerShown: false }} />
      ) : (
        <Stack.Group>
          <Stack.Screen name="MainTabs" component={AppTabs} options={{ headerShown: false }} />
          <Stack.Screen
            name="MealDishes"
            component={MealDishesScreen}
            options={({ route }) => ({ title: t(`ramadan.all.${route.params.meal}`) })}
          />
          <Stack.Screen
            name="CategoryDishes"
            component={CategoryDishesScreen}
            options={({ route }) => ({ title: route.params.name ?? t('categoriesScreen.title') })}
          />
          {/* Draws its own header, in the country's colour. */}
          <Stack.Screen name="CuisineDishes" component={CuisineDishesScreen} options={{ headerShown: false }} />
          <Stack.Screen name="RandomDish" component={RandomDishScreen} options={{ title: t('randomDish.title') }} />
          <Stack.Screen name="SuggestDish" component={SuggestDishScreen} options={{ title: t('suggest.title') }} />
          {/* Recipe detail and cooking mode draw their own headers. */}
          <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} options={{ headerShown: false }} />
          <Stack.Screen
            name="CookingMode"
            component={CookingModeScreen}
            options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false }}
          />
          <Stack.Screen
            name="IngredientFinder"
            component={IngredientFinderScreen}
            options={{ title: t('ingredientFinder.title') }}
          />
          <Stack.Screen
            name="IngredientResults"
            component={IngredientResultsScreen}
            options={{ title: t('ingredientResults.title') }}
          />
          <Stack.Screen name="Search" component={SearchScreen} options={{ title: t('search.title') }} />
          <Stack.Screen name="Assistant" component={AssistantScreen} options={{ title: t('assistant.title') }} />
          <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: t('profile.editTitle') }} />
          <Stack.Screen
            name="EditInterests"
            component={EditInterestsScreen}
            options={{ title: t('interests.title') }}
          />
          <Stack.Screen name="EditAboutYou" component={EditAboutYouScreen} options={{ title: t('aboutYou.title') }} />
          <Stack.Screen name="EditDetails" component={EditDetailsScreen} options={{ title: t('details.title') }} />
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
}

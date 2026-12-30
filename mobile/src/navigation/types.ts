import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { Meal } from '@/types/api';
import type { IftarFilter } from '@/utils/ramadan';

export type AppTabParamList = {
  Home: undefined;
  Categories: undefined;
  Favorites: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  ChooseInterests: undefined;
  TellAboutYou: undefined;
  GiveDetails: undefined;

  // Auth
  Login: undefined;
  SignUp: undefined;
  ForgotPassword: { email?: string } | undefined;
  ResetPassword: { email: string };

  // App
  MainTabs: NavigatorScreenParams<AppTabParamList> | undefined;
  MealDishes: { meal: Meal };
  /** `unfiltered` opens with every dish instead of the person's own filters. */
  CategoryDishes: { slug: string; name?: string; unfiltered?: boolean };
  CuisineDishes: { cuisine: string };
  RandomDish:
    | { category?: string; categoryName?: string; vegetarian?: boolean; maxTime?: number; cuisines?: string[] }
    | undefined;
  /** One suggestion at a time, from the tab and filter chosen on Home. */
  SuggestDish: { meal: Meal; iftarType?: IftarFilter };
  /** ownedIngredientIds highlights what the user has when coming from the ingredient finder. */
  RecipeDetail: { slug: string; name?: string; ownedIngredientIds?: number[] };
  CookingMode: { slug: string };
  IngredientFinder: undefined;
  IngredientResults: { ingredientIds: number[]; category?: string };
  Search: { query?: string } | undefined;
  EditProfile: undefined;
  EditInterests: undefined;
  EditAboutYou: undefined;
  EditDetails: undefined;
  Assistant: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;

export type AppTabScreenProps<T extends keyof AppTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<AppTabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

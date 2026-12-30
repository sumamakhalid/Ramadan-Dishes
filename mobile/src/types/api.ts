/** Every backend response: { success, message, data } (+ meta/links when paginated). */
export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
  links?: PaginationLinks;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

export interface PaginationLinks {
  first: string | null;
  last: string | null;
  prev: string | null;
  next: string | null;
}

export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}

// ---- Auth / users ----

/** What the account remembers from "My interests" and "About you". */
export interface SavedAnswers {
  interests: string[];
  foods: string[];
  region?: string | null;
  nationality?: string | null;
  diet?: string | null;
}

export interface User {
  id: number;
  name: string;
  email: string;
  avatar_url: string | null;
  has_password: boolean;
  /** Missing on older servers, null when never saved. */
  answers?: SavedAnswers | null;
  created_at: string | null;
}

export interface AuthPayload {
  user: User;
  token: string;
  token_type: 'Bearer';
  /** True when this request created the account. */
  is_new?: boolean;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface ResetPasswordInput {
  email: string;
  otp: string;
  password: string;
  password_confirmation: string;
}

export interface AvatarFile {
  uri: string;
  name: string;
  type: string;
}

export interface UpdateProfileInput {
  name?: string;
  avatar?: AvatarFile;
  remove_avatar?: boolean;
}

// ---- Content ----

export type Difficulty = 'easy' | 'medium' | 'hard';
/** The two Ramadan meals. */
export type Meal = 'sehri' | 'iftar';
export type IftarType = 'snack' | 'main' | 'drink' | 'sweet';
export type SpiceLevel = 0 | 1 | 2 | 3;
export type IngredientGroupKey = 'basics' | 'protein' | 'vegetables' | 'grains_dairy' | 'spices' | 'other';

export interface Category {
  id: number;
  slug: string;
  name: string;
  image_url: string | null;
  thumbnail_url: string | null;
  sort_order: number;
  dish_count: number;
}

export interface DishListItem {
  id: number;
  slug: string;
  name: string;
  image_url: string | null;
  total_time: number;
  difficulty: Difficulty;
  spice_level: SpiceLevel;
  is_vegetarian: boolean;
  servings?: number;
  cook_time?: number;
  meals?: Meal[];
  /** Only for iftar dishes. */
  iftar_type?: IftarType | null;
  /** Written by the AI, so nobody has tested it. */
  is_ai?: boolean;
  /** Missing from older cached data. */
  cuisine?: string | null;
  is_favorite?: boolean;
}

/** A dish with the labels used to match it to someone's taste. */
export interface DishForMe {
  dish: CatalogueDish | null;
  /** There are enough dishes for these answers. */
  done: boolean;
  /** How many dishes fit these answers now, and how many there should be. */
  ready: number;
  target: number;
}
export interface CatalogueDish extends DishListItem {
  cuisine: string;
  foods: string[];
  /** Category slugs. */
  categories: string[];
}

export interface DishIngredient {
  id: number;
  slug: string;
  name: string;
  icon: string | null;
  group: IngredientGroupKey;
  quantity: string | null;
  is_optional: boolean;
  is_pantry_staple: boolean;
}

export interface DishStep {
  step_number: number;
  text: string;
}

export interface DishDetail {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  thumbnail_url: string | null;
  prep_time: number;
  cook_time: number;
  total_time: number;
  servings: number;
  difficulty: Difficulty;
  spice_level: SpiceLevel;
  is_vegetarian: boolean;
  /** Written by the AI, so nobody has tested it. */
  is_ai?: boolean;
  /** Missing from older cached data. */
  cuisine?: string | null;
  /** Saved by this person from Ask the Chef; nobody else sees it. */
  is_mine?: boolean;
  /** Where the recipe comes from. */
  source?: { name: string | null; url: string | null } | null;
  view_count: number;
  is_favorite: boolean;
  categories: Pick<Category, 'id' | 'slug' | 'name'>[];
  ingredients: DishIngredient[];
  steps: DishStep[];
}

export interface Ingredient {
  id: number;
  slug: string;
  name: string;
  group: IngredientGroupKey;
  icon: string | null;
  is_common: boolean;
  is_pantry_staple: boolean;
}

export interface IngredientGroup {
  key: IngredientGroupKey;
  name: string;
  ingredients: Ingredient[];
}

export interface DishFilters {
  vegetarian?: boolean;
  /** Total time (prep + cook) in minutes. */
  maxTime?: number;
  /** Only dishes from these countries. Applied on the phone, never sent to the server. */
  cuisines?: string[];
}

export interface RandomDishFilters extends DishFilters {
  category?: string;
}

export interface MissingIngredient {
  id: number;
  slug: string;
  name: string;
  icon: string | null;
}

export interface MatchedDish extends DishListItem {
  match_percentage: number;
  required_count: number;
  owned_count: number;
  missing_ingredients: MissingIngredient[];
}

export interface MatchResult {
  can_make: MatchedDish[];
  almost: MatchedDish[];
}

// ---- Assistant ----

export interface AssistantMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AssistantPreferences {
  cuisines?: string[];
  vegetarian?: boolean;
}

/** Written by the AI for this chat; not one of the app's dishes. */
export interface AssistantRecipe {
  name: string;
  servings: number;
  minutes: number;
  ingredients: { amount: string; name: string }[];
  steps: string[];
}

export interface AssistantAnswer {
  reply: string;
  dishes: DishListItem[];
  recipe?: AssistantRecipe | null;
  /** Needed to save the recipe; missing on older servers. */
  save_token?: string | null;
  /** Questions left today. */
  remaining: number;
}

/** Switches the admin can change without a new app version. */
export interface AppSettings {
  /** Whether Home shows Sehri and Iftar. */
  ramadan_tabs: boolean;
}

export interface FavoriteToggleResult {
  dish_id: number;
  is_favorite: boolean;
}

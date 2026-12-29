// `export * as x from` isn't supported by React Native's Babel preset, so import then re-export.
import * as assistantApi from './assistant';
import * as authApi from './auth';
import * as contentApi from './content';
import * as favoritesApi from './favorites';
import * as myDishesApi from './myDishes';
import * as profileApi from './profile';

export { assistantApi, authApi, contentApi, favoritesApi, myDishesApi, profileApi };

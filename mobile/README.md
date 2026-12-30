# Ramadan Dishes — Mobile app

Android app in React Native CLI (TypeScript) for the "Ramadan Dishes" Pakistani recipe API in `../backend`.
The app is in English and Urdu (right to left). Texts live in `src/i18n/locales`; both files need the same keys.
Every screen writes its layout for left-to-right, and `makeStyles` mirrors it in Urdu.

## Requirements

- Node 22.11+
- **Android:** Android Studio, JDK 17, an emulator (or a USB-debugging phone)
- The backend running locally: `cd ../backend && php artisan serve` (add `--host=0.0.0.0` for real phones)

## Setup

```bash
cd mobile
npm install
cp .env.example .env          # then edit API_BASE_URL if needed
```

### API URL (`.env`)

| Where the app runs | `API_BASE_URL_ANDROID` |
| --- | --- |
| Android emulator | `http://10.0.2.2:8000/api/v1` (10.0.2.2 is your computer) |
| Real phone (same Wi-Fi) | `http://<your computer's LAN IP>:8000/api/v1` |

For a real phone, start the backend with `php artisan serve --host=0.0.0.0`, and set
`APP_URL` in `backend/.env` to the same host so image URLs resolve.

`.env` is read at **build** time (react-native-config): rebuild the app after changing it.

Plain HTTP is allowed only in debug builds
(`android/app/src/debug/res/xml/network_security_config.xml`).

## Run

Metro runs on port **8082** (so it doesn't clash with other React Native projects on 8081).

```bash
npm start                     # Metro on :8082 — keep this running
npm run android:emu           # build + install + launch on the Android emulator (Small_Phone)
```

## Scripts

| Script | What it does |
| --- | --- |
| `npm start` | Metro bundler on port 8082 |
| `npm run android` | Build, install and launch |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` / `npm run lint:fix` | ESLint (`@react-native` config) |
| `npm run format` | Prettier |
| `npm run link-assets` | Re-link fonts in `src/assets/fonts` after adding one |

## Project structure

```
src/
  api/          axios client, error normalisation, endpoints, queryClient, queryKeys
  assets/       fonts (Bricolage Grotesque) and images
  components/   AppText, Row, Icon, Button, Input, Chip, DishCard, CategoryCard,
                EmptyState, ErrorState, LoadingSkeleton, ScreenContainer, CachedImage
  config/       env (API base URL)
  hooks/api/    React Query hooks (useCategories, useDish, useRandomDish, useMatchDishes, useToggleFavorite …)
  i18n/         i18next setup and en.json (all on-screen text)
  navigation/   RootNavigator (auth-aware), AppTabs, typed params, headers
  screens/      one folder per area
  store/        zustand: authStore, guestHistoryStore
  theme/        colors, spacing, radius, shadows, typography, useTheme/useTypography
  types/        API types
  utils/        AsyncStorage + Keychain helpers
```

Imports use the `@/` alias (`@/components`, `@/theme`, …), configured in `babel.config.js`
and `tsconfig.json`.

## Auth

- The Sanctum token is stored in the Keychain/Keystore (`react-native-keychain`).
- On launch, `authStore.bootstrap()` reads the token, and calls `GET /me`. Offline at launch, the last known profile is used.
- Any `401` on an authenticated request clears the session; the navigator then shows Login.
- Guests can browse; their recently shown random dishes are kept in AsyncStorage and sent
  as `exclude`.

## Google Sign-In setup

The app uses `@react-native-google-signin/google-signin`. It gets an **ID token** from Google
and sends it to `POST /api/v1/auth/google`; the backend checks it with Google and returns a
Sanctum token. Until the IDs below are set, "Continue with Google" shows a friendly
"not set up yet" message; everything else works.

### 1. Google Cloud project

1. Open <https://console.cloud.google.com/> and create (or pick) a project.
2. **APIs & Services → OAuth consent screen:** choose *External*, fill in the app name
   ("Ramadan Dishes"), support email and developer email. Add the scopes `email`,
   `profile` and `openid`. While the app is in *Testing*, add your Google account under
   **Test users**.

### 2. Create two OAuth client IDs (APIs & Services → Credentials → Create credentials → OAuth client ID)

| Type | Settings | Used for |
| --- | --- | --- |
| **Web application** | Name it "Ramadan Dishes (web)". No redirect URIs needed. | The **audience** of the ID token. |
| **Android** | Package name `com.ramadandishes`, SHA-1 of the signing key (see below). | Lets Google trust the Android app. Nothing to copy into the code. |

**Debug SHA-1** (the repo's `android/app/debug.keystore`):

```bash
cd android && ./gradlew signingReport
```

or

```bash
keytool -list -v -keystore android/app/debug.keystore -alias androiddebugkey -storepass android -keypass android
```

For this project's debug keystore it is
`5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`.
Add a second Android client (or another SHA-1) with your **release** keystore before publishing,
and the Play App Signing SHA-1 if you use Google Play.

### 3. Put the IDs in the env files

| File | Variable | Value |
| --- | --- | --- |
| `mobile/.env` | `GOOGLE_WEB_CLIENT_ID` | Web client ID (`…apps.googleusercontent.com`) |
| `backend/.env` | `GOOGLE_WEB_CLIENT_ID` | the **same** Web client ID |
| `backend/.env` | `GOOGLE_ANDROID_CLIENT_ID` | optional, accepted as an audience too |

Then `php artisan config:clear` in `backend/`, and **rebuild** the app (`.env` is read at build time).

### Troubleshooting

- **`DEVELOPER_ERROR` on Android:** the package name or SHA-1 in the Android client doesn't
  match the build, or `GOOGLE_WEB_CLIENT_ID` isn't the *Web* client ID.
- **Backend says "Could not verify your Google sign-in":** `backend/.env` `GOOGLE_WEB_CLIENT_ID`
  differs from the app's, or the config cache is stale (`php artisan config:clear`).
- **"Access blocked: app has not completed verification":** add your account as a test user.

## Project-specific build notes

- **Metro port 8082** is set in two places: `package.json` scripts and `android/gradle.properties`
  (`reactNativeDevServerPort=8082`).
- **Folder name:** don't put a `?` in the project's path. CMake then finds no source files and the
  Android build fails.
- **Images in development:** the backend builds image URLs from `APP_URL`
  (`http://localhost:8000`). In `__DEV__`, `src/utils/imageUrl.ts` rewrites localhost image
  URLs to the API host, so they load on the Android emulator and on real phones.
- **First Android launch** can time out while Metro builds the bundle for the first time
  ("failed to complete startup"). Launch the app again; later launches are fast.

## Troubleshooting

- **Port 8081/8082 in use:** another Metro is running. Stop it, or change the port in the
  `start`/`android` scripts.
- **App shows "Can't reach the server":** check the backend is running and `.env` points to
  the right host for your device, then rebuild.
- **Android emulator can't load the bundle:** `adb reverse tcp:8082 tcp:8082`.

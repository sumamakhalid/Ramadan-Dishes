# Releasing Ramadan Dishes

## 1. Backend (Laravel) on a server

**Server:** PHP 8.3+ (gd, mbstring, pdo_mysql, intl), Composer 2, MySQL 8, Nginx (or Apache), HTTPS (Let's Encrypt).

```bash
git clone <repo> /var/www/ramadan-dishes && cd /var/www/ramadan-dishes/backend
composer install --no-dev --optimize-autoloader
cp .env.example .env && php artisan key:generate
```

Set in `.env`:

| Variable | Production value |
| --- | --- |
| `APP_ENV` / `APP_DEBUG` | `production` / `false` |
| `APP_URL` | `https://api.your-domain.com` (image URLs are built from it) |
| `DB_*` | your MySQL database and user |
| `MAIL_MAILER`, `MAIL_HOST`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS` | a real SMTP provider (reset codes are emailed) |
| `GROQ_API_KEY` | from console.groq.com; turns on Ask the Chef |
| `GOOGLE_WEB_CLIENT_ID` (+ Android ID) | from Google Cloud (see `mobile/README.md`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | a strong password; change it after the first login |
| `SEED_PLACEHOLDER_IMAGES` | `true` only for the first seed |

```bash
php artisan migrate --force --seed
php artisan storage:link
php artisan config:cache && php artisan route:cache && php artisan view:cache
php artisan filament:optimize
chown -R www-data:www-data storage bootstrap/cache
```

Point the Nginx root at `backend/public`. Upload real dish photos in the admin panel (`/admin`).
After every deploy: `composer install --no-dev`, `php artisan migrate --force`, re-run the cache commands.
Back up the database and `storage/app/public` regularly.

## 2. Mobile configuration for production

Create `mobile/.env.production`:

```
API_BASE_URL=https://api.your-domain.com/api/v1
API_BASE_URL_ANDROID=https://api.your-domain.com/api/v1
GOOGLE_WEB_CLIENT_ID=...
RATE_APP_URL=https://play.google.com/store/apps/details?id=com.ramadandishes
```

Build with `ENVFILE=.env.production`. Release builds use HTTPS only (cleartext is allowed in debug builds only).
Bump `versionCode`/`versionName` (android/app/build.gradle) for every release.
Final icon: replace `src/assets/images/app-icon.svg` and `app-icon-foreground.svg`, then `npm run icons`.

## 3. Android App Bundle (Play Store)

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore ramadandishes-upload.keystore -alias ramadandishes -keyalg RSA -keysize 2048 -validity 10000
```

Move the keystore to `mobile/android/app/` (never commit it) and add to `~/.gradle/gradle.properties`:

```
RAMADANDISHES_UPLOAD_STORE_FILE=ramadandishes-upload.keystore
RAMADANDISHES_UPLOAD_KEY_ALIAS=ramadandishes
RAMADANDISHES_UPLOAD_STORE_PASSWORD=...
RAMADANDISHES_UPLOAD_KEY_PASSWORD=...
```

`android/app/build.gradle` already reads those properties. Then:

```bash
cd mobile/android && ENVFILE=.env.production ./gradlew bundleRelease
```

Upload `android/app/build/outputs/bundle/release/app-release.aab` to Play Console.
Add the upload key's SHA-1 **and** Play App Signing's SHA-1 to the Android OAuth client in Google Cloud.

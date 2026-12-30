# Ramadan Dishes — Backend

Laravel REST API and admin panel for the "Ramadan Dishes" Pakistani recipe app.

## Requirements

- PHP 8.4+ with the `gd`, `mbstring`, `pdo_mysql` extensions
- Composer 2
- MySQL 8 (SQLite also works for local development and tests)

## Setup

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Edit `.env`:

| Variable | Purpose |
| --- | --- |
| `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | MySQL connection (create the `ramadan_dishes` database first) |
| `APP_URL` | Base URL used to build image URLs, e.g. `http://localhost:8000` (use your LAN IP when testing on a phone) |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin account created by the seeder (skipped if the password is empty) |
| `SEED_PLACEHOLDER_IMAGES` | Generate local placeholder images for seeded dishes/categories (default `true`) |
| `GOOGLE_WEB_CLIENT_ID`, `GOOGLE_ANDROID_CLIENT_ID`, `GOOGLE_IOS_CLIENT_ID` | Accepted audiences for Google ID tokens (see below) |
| `MAIL_MAILER` | `log` locally: reset codes are written to `storage/logs/laravel.log` |

Then:

```bash
php artisan migrate --seed     # tables, categories, ingredients, dishes, admin user
php artisan storage:link       # exposes storage/app/public at /storage
php artisan serve              # http://localhost:8000
```

Re-running `php artisan db:seed` is safe: seeders update existing rows by slug.
To start over: `php artisan migrate:fresh --seed`.

## API conventions

- Base path: `/api/v1`
- Every response is `{ "success": bool, "message": string, "data": ... }`.
  Validation errors are `422` with `data.errors` keyed by field; unauthenticated is `401`;
  rate-limited is `429` (with `Retry-After`).
- Content and messages are in English, or in Urdu with `Accept-Language: ur`.
- Authenticate with `Authorization: Bearer <token>` (Sanctum personal access tokens).

## Auth endpoints

| Method | Path | Auth | Rate limit | Body |
| --- | --- | --- | --- | --- |
| POST | `/auth/register` | – | 10/min per IP | `name, email, password, password_confirmation`, optional `device_name` |
| POST | `/auth/login` | – | 5/min per email+IP, 30/min per IP | `email, password`, optional `device_name` |
| POST | `/auth/google` | – | 10/min per IP | `id_token`, optional `device_name` |
| POST | `/auth/forgot-password` | – | 3/min per email, 10/min per IP | `email` |
| POST | `/auth/reset-password` | – | 10/min per IP | `email, otp, password, password_confirmation` |
| POST | `/auth/logout` | Bearer | – | – (revokes the current token only) |
| GET | `/me` | Bearer | – | – |
| PUT | `/me` | Bearer | – | `name`, `avatar` (image ≤ 5 MB), `remove_avatar` |

Login/register/google return `data: { user, token, token_type: "Bearer" }`.

**Avatar uploads:** PHP only parses multipart bodies on POST, so send
`POST /api/v1/me` with `_method=PUT` when the request includes a file.

### Google sign-in

The app sends the Google **ID token**; the backend checks it with Google's
`tokeninfo` endpoint and requires its `aud` to be one of the configured client IDs,
its issuer to be Google and the email to be verified. Users are matched by
`google_id`, then by email (linking an existing password account), otherwise created.

With `@react-native-google-signin/google-signin`, the token's audience is the **web**
client ID you pass as `webClientId`, so `GOOGLE_WEB_CLIENT_ID` must be set even for
Android/iOS builds. Android/iOS client IDs are accepted too.

### Password reset (OTP)

`forgot-password` emails a 6-digit code (always answering with the same message, so
it cannot be used to discover accounts). The code is stored hashed, expires after
15 minutes and is invalidated after 5 wrong guesses. A successful reset signs the
user out of every device. Settings live in `config/ramadandishes.php` (`otp`).

## Content endpoints

Send `Accept-Language: ur` for Urdu. Texts without a translation come back in English.

Public routes work for guests. If a `Bearer` token is sent it is used when valid
(for `is_favorite` and no-repeat random dishes) and ignored when invalid.
Rate limit: 120/min per user or IP.

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/categories` | Ordered by `sort_order`, with published `dish_count` and image URLs. Cached. |
| GET | `/categories/{slug}/dishes` | Published dishes, 15 per page (`meta`, `links` for paging). |
| GET | `/dishes` | Approved dishes only. `meal=sehri\|iftar`, `iftar_type=snack\|main\|drink\|sweet`, `per_page` (max 100, default 15). |
| GET | `/dishes/{slug}` | Full recipe: categories, ingredients (quantity, `is_optional`, `is_pantry_staple`), ordered steps, `is_favorite`. Increments `view_count`. |
| GET | `/dishes/random` | `category`, `vegetarian=1`, `max_time` (prep+cook minutes), `exclude=1,2,3` (guests). Returns the full recipe. |
| GET | `/dishes/popular` | Top 10 by `view_count`. |
| GET | `/dishes/search?q=` | Dish name, at least 2 characters, 15 per page. |
| GET | `/ingredients` | `[{ key, name, ingredients: [...] }]` in a fixed group order, common first. Cached. |
| POST | `/dishes/match` | `{ ingredient_ids: [int], category?: slug, meal?: sehri\|iftar }` → `{ can_make, almost, closest }` |
| GET | `/settings` | `{ ramadan_tabs: bool }`, set in the admin panel under App settings. Cached. |
| POST | `/events` | `{ name: app_open\|suggestion\|share\|search }`. Adds one to that day's total; nothing about the person is stored. 60/min per IP. |
| GET | `/favorites` | Auth. The user's favorites, newest first, 15 per page. |
| GET | `/favorites/ids` | Auth. All favorite dish IDs (for heart icons). |
| POST | `/favorites/{dish_id}` | Auth. Idempotent add. |
| DELETE | `/favorites/{dish_id}` | Auth. Idempotent remove. |

### Random dish

Logged-in users never see their last 10 random dishes again (history in
`recently_shown`, trimmed to the latest 20 per user). Guests send the IDs they have
seen as `exclude`. If the filters plus exclusions leave nothing, exclusions are
dropped and a repeat is returned; if the filters alone match nothing, the response is
a translated `404`.

### Ingredient matching

Only required (non-optional), non-pantry-staple ingredients are compared. Each result
has `match_percentage` (owned ÷ required), `required_count`, `owned_count` and
`missing_ingredients` (`id, slug, name, icon`). `can_make` has nothing missing;
`almost` is missing 1–2. Dishes that use none of the selected ingredients are left
out. Only approved dishes are searched. Lists are sorted by fewest missing, then
`match_percentage` desc, then total time asc. When both are empty, `closest` has the 3
dishes that miss the least. The
matching is one grouped SQL query plus two lookups, regardless of the number of dishes.

## Admin panel (Filament)

Open `http://localhost:8000/admin` and sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`
from `.env` (created by `php artisan db:seed`). Only users with `is_admin = true` can
sign in; anyone else gets `403`. To promote an existing user:

```bash
php artisan tinker --execute='App\Models\User::where("email","you@example.com")->first()->forceFill(["is_admin"=>true])->save();'
```

- **Dishes:** tabbed form (Basic / Details / Image / Ingredients / Steps). Uploaded images are resized to large + thumbnail on save. Table
  filters (category, published, vegetarian, difficulty), publish toggle, bulk
  publish/unpublish/delete, and a *Duplicate* row action that creates an unpublished copy.
- **Ramadan and approval:** dishes have Sehri/Iftar tags, an iftar type, a source credit and an
  *Approved* switch. Bulk actions approve dishes and set their Ramadan meals.
- **App settings:** turns the Ramadan tabs in the app on (the default) or off.
- **Categories:** drag to reorder; deleting a category that still has dishes is blocked.
- **Ingredients:** filters for group / common / pantry staple; deleting an ingredient used
  in a dish is blocked.
- **Users:** view, rename and grant/revoke admin (admins cannot revoke their own access).
  Users cannot be created or deleted here.
- **Dashboard:** dish/user/favorite stats, dishes per category, top 10 viewed and
  favorited dishes.

Admin changes clear the cached `/categories` and `/ingredients` API responses.

## Data model

| Table | Notes |
| --- | --- |
| `users` | `password` nullable (Google users), `google_id`, `avatar`, `is_admin` |
| `categories` | `slug`, `name_en`, `name_ur`, `image`, `sort_order` |
| `dishes` | name/description, times, servings, difficulty, spice level, veg flag, publish flag, `view_count` |
| `category_dish` | many-to-many (e.g. biryani is lunch **and** dinner) |
| `ingredients` | name, `group`, `icon` (emoji), `is_common` (quick-pick grid), `is_pantry_staple` |
| `dish_ingredient` | `quantity_en`, `is_optional`, `sort_order` |
| `steps` | `step_number`, `text_en`, `text_ur` |
| `favorites` | unique `(user_id, dish_id)` |
| `recently_shown` | `user_id`, `dish_id`, `shown_at` — used to avoid repeating random dishes |

### Images

`App\Services\DishImageService` stores each image in two sizes on the `public` disk:
the `image` column holds the large version (`dishes/{name}.jpg`, 1200×800) and the
thumbnail sits beside it (`dishes/thumbs/{name}.jpg`, 400×300).

### Pantry staples

Ingredients flagged `is_pantry_staple` (salt, water, oil, red chili powder, turmeric,
coriander powder, cumin, garam masala, black pepper) are treated as always available
by the ingredient matcher, so they never block a match.

## Seed data

Seed content lives in plain PHP arrays so it is easy to review and extend:

- `database/seeders/data/categories.php`
- `database/seeders/data/ingredients.php`
- `database/seeders/data/dishes/ramadan.php` (its comment shows the format)
- `database/seeders/data/photos/{dish slug}.jpg`: a dish's photo, used while the dish has none. Name the
  photographer on the credits page (`resources/views/public/credits.blade.php`)
- `database/seeders/data/urdu.json`: Urdu names of categories and ingredients

## Tests

```bash
php artisan test
```

Tests run against in-memory SQLite (see `phpunit.xml`), so MySQL is not needed.

#!/bin/sh
# Starts the backend in the container: settings, migrations, then the web server.
set -e

export PORT="${PORT:-10000}"

# Render provides the public address; an APP_URL set in its dashboard wins.
export APP_URL="${APP_URL:-$RENDER_EXTERNAL_URL}"

# Render generates a plain base64 key; Laravel expects the "base64:" prefix.
case "$APP_KEY" in
    ''|base64:*) ;;
    *) export APP_KEY="base64:$APP_KEY" ;;
esac

echo "Listen $PORT" > /etc/apache2/ports.conf

php artisan migrate --force --no-interaction
# First start only: puts the starter dish and category pictures in the database.
php artisan app:import-media docker/media --no-interaction
php artisan optimize --no-interaction

# The commands above run as root; the web server needs to write here.
chown -R www-data:www-data storage bootstrap/cache

# First start: adds the dishes, photos and admin account. After an update: adds the dishes
# that are new in it. It takes a few minutes on the free plan, so the web server starts meanwhile and the dishes appear as they are added.
runuser -u www-data -- php artisan app:first-setup --no-interaction &

exec apache2-foreground

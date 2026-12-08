# Voidlytheme

**Voidlytheme** is a modern dark-glass theme and panel enhancement for [Pterodactyl Panel](https://pterodactyl.io) (based on Pterodactyl `1.15.2`), built with React, TypeScript, Tailwind CSS, Framer Motion, and Laravel.

## Features

- **Dark-to-Purple Radial Background**: Unified deep-black to `#63e` purple atmospheric radial gradient across the entire client panel and authentication pages.
- **Responsive Navigation**:
  - **Desktop**: Single unified hover-expanding dark glass Sidebar (`68px` → `260px`) with a top brand button returning to the dashboard.
  - **Mobile**: Ultra-clear dark **Liquid Glass Tab Bar** floating at the bottom with spring physics and drag-to-switch gestures, paired with a scrollbar-free horizontal sub-navigation strip on server and account pages.
- **Modern Authentication UI (`/auth/login`)**: Frosted glass sign-in card with traveling border light beams, password visibility toggle, Formik validation, Reaptcha support, and unified panel background.
- **Minimalist Live Console**: Clean two-column console layout with inline status indicator (`Running` / `Starting` / `Stopping` / `Offline`), icon-equipped `Start` / `Restart` / `Stop` controls, and a unified right-side metrics panel featuring purple progress bars (`CPU`, `Memory`, `Disk`), combined `Network` readout, and a real-time `CPU, last 5 minutes` purple sparkline.
- **Enhanced File Manager**: Action button icons (`Create Directory`, `Upload`, `New File`), color-coded file & folder icons by extension, and smooth staggered cascade animations.
- **shadcn Base-Style Toast Notifications**: Global `<Toaster />` (`toast.add`, `toast.close`, `toast.update`, `toast.promise`) replacing legacy inline flash banners across all views.
- **Built-in Server Rental & Expiration System (Frontend + Backend)**:
  - Set expiration dates or quick-renew (`+7`, `+30`, `+90` days) from Admin Panel → Servers → Details (`/admin/servers/view/{id}/details`).
  - Automatic **12-hour grace period** after expiration before auto-suspending the server.
  - Automatic **server deletion 15 days** after suspension if not renewed.
  - Automatic unsuspension when renewed or when expiration is cleared.
  - Live expiration badges on Dashboard server cards, `Rental` countdown row on Console, and warning/danger alerts during grace and pre-deletion periods.

## Requirements

- **PHP**: `8.2` or `8.3` with required Pterodactyl extensions (`ext-posix`, `ext-pdo_mysql`, `ext-mbstring`, `ext-zip`, etc.)
- **Composer**: v2+
- **Node.js**: `>= 22` and **Yarn** (`1.22.x`) for building frontend assets
- **Database**: MariaDB / MySQL + Redis (standard Pterodactyl stack)

## Installation / Deployment

1. **Enter Maintenance Mode** (on an existing Pterodactyl installation):

```bash
cd /var/www/pterodactyl
php artisan down
```

2. **Clone or pull Voidlytheme**:

```bash
git clone https://github.com/x2super/Voidlytheme.git /var/www/pterodactyl
cd /var/www/pterodactyl
```

3. **Install Backend Dependencies**:

```bash
composer install --no-dev --optimize-autoloader
```

4. **Install Frontend Dependencies & Build Assets**:

```bash
yarn install --frozen-lockfile
yarn build:production
```

5. **Run Database Migrations** (adds `expires_at` and `auto_suspended_at` to `servers`):

```bash
php artisan migrate --force
```

6. **Clear Caches & Set Permissions**:

```bash
php artisan view:clear
php artisan config:clear
php artisan queue:restart
chown -R www-data:www-data /var/www/pterodactyl/*
chmod -R 755 storage/* bootstrap/cache
```

7. **Bring Panel Back Online**:

```bash
php artisan up
```

## Rental Expiration Cron Setup

Make sure the standard Pterodactyl Laravel Scheduler cron job is active:

```cron
* * * * * php /var/www/pterodactyl/artisan schedule:run >> /dev/null 2>&1
```

The expiration job (`p:maintenance:process-expired-servers`) runs automatically every **5 minutes** via `app/Console/Kernel.php`. You can also run it manually to test:

```bash
php artisan p:maintenance:process-expired-servers
```

## Credits & License

- **© 2026 - Kasawa & Pterodactyl**
- Based on [Pterodactyl Panel](https://pterodactyl.io) (MIT) and NookTheme (GPLv3). See [LICENSE.md](LICENSE.md) and [NookLicense.md](NookLicense.md).

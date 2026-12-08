<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Portal Resmi LAZ Amanah Madani Kota Pekanbaru — Layanan pengelolaan dan transparansi dana Zakat, Infak, Sedekah, dan Wakaf (ZISWAF) secara amanah dan akuntabel." />
        <meta name="theme-color" content="#1E3B2F" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="LAZ Amanah" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="apple-touch-icon" href="/images/icon-192.png" />
        <link rel="icon" type="image/png" href="/images/logo-laz.png" />
        <title inertia>{{ config('app.name', 'LAZ Amanah Madani') }}</title>
        <script>
            (function () {
                try {
                    if (localStorage.getItem('laz-theme') === 'dark') {
                        document.documentElement.classList.add('dark');
                    }
                } catch (e) {}
            })();
        </script>
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body class="bg-laz-cream text-laz-forest antialiased">
        @inertia
        <script>
            if ('serviceWorker' in navigator) {
                window.addEventListener('load', function () {
                    navigator.serviceWorker.register('/sw.js').catch(function () {});
                });
            }
        </script>
    </body>
</html>

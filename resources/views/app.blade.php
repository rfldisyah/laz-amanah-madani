<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Portal Resmi LAZ Amanah Madani Kota Pekanbaru — Layanan pengelolaan dan transparansi dana Zakat, Infak, Sedekah, dan Wakaf (ZISWAF) secara amanah dan akuntabel." />
        <meta name="theme-color" content="#1E3B2F" />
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
    </body>
</html>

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
        <div
            id="pwa-splash"
            aria-hidden="true"
            style="display:none;position:fixed;inset:0;z-index:9999;background:#F5F0E6;color:#1E3B2F;flex-direction:column;align-items:center;justify-content:center;gap:14px;transition:opacity .35s ease;"
        >
            <img src="/images/icon-192.png" alt="" width="112" height="112" style="width:112px;height:112px;border-radius:24px;object-fit:contain;" />
            <div style="text-align:center;font-family:'Plus Jakarta Sans',system-ui,sans-serif;">
                <p style="margin:0;font-size:18px;font-weight:700;letter-spacing:-0.01em;">LAZ AMANAH MADANI</p>
                <p style="margin:4px 0 0;font-size:12px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:#7F8C6A;">Kota Pekanbaru</p>
            </div>
        </div>
        <script>
            (function () {
                var isPwa =
                    window.matchMedia('(display-mode: standalone)').matches ||
                    window.navigator.standalone === true;
                var splash = document.getElementById('pwa-splash');
                if (!isPwa || !splash) return;
                if (document.documentElement.classList.contains('dark')) {
                    splash.style.background = '#111312';
                    splash.style.color = '#EBF2EE';
                }
                splash.style.display = 'flex';
                window.addEventListener('load', function () {
                    setTimeout(function () {
                        splash.style.opacity = '0';
                        setTimeout(function () {
                            splash.remove();
                        }, 360);
                    }, 550);
                });
            })();
        </script>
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

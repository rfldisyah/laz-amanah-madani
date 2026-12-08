const CACHE_NAME = 'laz-amanah-static-v2';
const STATIC_PREFIXES = ['/build/assets/', '/images/'];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches
            .open(CACHE_NAME)
            .then((cache) =>
                cache.addAll([
                    '/manifest.webmanifest',
                    '/images/logo-laz.png',
                    '/images/icon-192.png',
                    '/images/icon-512.png',
                ]),
            )
            .then(() => self.skipWaiting()),
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((key) => key !== CACHE_NAME)
                        .map((key) => caches.delete(key)),
                ),
            )
            .then(() => self.clients.claim()),
    );
});

self.addEventListener('fetch', (event) => {
    const { request } = event;

    if (request.method !== 'GET') {
        return;
    }

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) {
        return;
    }

    // Never cache Inertia XHR or non-static dynamic routes (always fresh financial/auth data).
    const isStaticAsset = STATIC_PREFIXES.some((prefix) =>
        url.pathname.startsWith(prefix),
    );

    if (isStaticAsset) {
        event.respondWith(
            caches.match(request).then((cached) => {
                if (cached) {
                    return cached;
                }
                return fetch(request).then((response) => {
                    if (response && response.status === 200) {
                        const copy = response.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                    }
                    return response;
                });
            }),
        );
        return;
    }

    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request).catch(
                () =>
                    new Response(
                        '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline | LAZ Amanah Madani</title><style>body{font-family:system-ui,sans-serif;background:#F5F0E6;color:#1E3B2F;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center}.card{background:#fff;border:1px solid #C8B48A;border-radius:16px;padding:28px;max-width:420px}h1{font-size:1.15rem;margin:0 0 8px}p{font-size:.9rem;color:#5C6B61;margin:0 0 18px;line-height:1.5}button{background:#1E3B2F;color:#fff;border:0;border-radius:10px;padding:10px 18px;font-weight:600;cursor:pointer}</style></head><body><div class="card"><h1>Koneksi Internet Terputus</h1><p>Data saldo dan transaksi ZISWAF memerlukan koneksi aktif agar selalu akurat. Silakan periksa jaringan Anda lalu coba lagi.</p><button onclick="location.reload()">Muat Ulang</button></div></body></html>',
                        {
                            status: 503,
                            headers: { 'Content-Type': 'text/html; charset=utf-8' },
                        },
                    ),
            ),
        );
    }
});

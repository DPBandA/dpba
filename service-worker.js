const CACHE = 'dpba-cache-v3';

const FILES_TO_CACHE = [
    '/',
    '/index.html',
    '/assets/css/global.css',
    '/assets/css/responsive.css',
    '/assets/css/style.css',
    '/assets/css/utility.css',
    '/assets/css/dpba-corporate.css',
    '/assets/css/dpba-jmts.css',
    '/assets/js/main.js',
    '/assets/js/lunr.js',
    '/assets/manifest.json',
    '/assets/media/logo.png',
    '/assets/icons/icon-192.png',
    '/assets/icons/icon-512.png'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE).then(cache => cache.addAll(FILES_TO_CACHE))
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames =>
            Promise.all(
                cacheNames
                    .filter(name =>
                        name.startsWith('dpba-cache-') && name !== CACHE
                    )
                    .map(name => caches.delete(name))
            )
        )
    );
});

self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') {
        return;
    }

    event.respondWith(
        caches.match(event.request).then(response =>
            response || fetch(event.request)
        )
    );
});

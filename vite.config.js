import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import { bunny } from 'laravel-vite-plugin/fonts';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            refresh: true,
            fonts: [
                bunny('Plus Jakarta Sans', {
                    weights: [400, 500, 600, 700],
                }),
                bunny('JetBrains Mono', {
                    weights: [400, 500, 600],
                }),
                bunny('Playfair Display', {
                    weights: [600, 700],
                    styles: ['italic'],
                }),
            ],
        }),
        react(),
        tailwindcss(),
    ],
    build: {
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (!id.includes('node_modules')) {
                        return;
                    }
                    if (id.includes('framer-motion') || id.includes('motion-dom') || id.includes('motion-utils')) {
                        return 'vendor-motion';
                    }
                    if (id.includes('gsap')) {
                        return 'vendor-gsap';
                    }
                    if (id.includes('lenis')) {
                        return 'vendor-lenis';
                    }
                    if (id.includes('lucide-react')) {
                        return 'vendor-icons';
                    }
                    if (id.includes('react-dom') || id.includes('/react/') || id.includes('@inertiajs')) {
                        return 'vendor-react';
                    }
                },
            },
        },
    },
    server: {
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
});

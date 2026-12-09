export default function manifest() {
    return {
        name: 'Ghumo Pahad by The Himalayan Horizon',
        short_name: 'Ghumo Pahad',
        description: 'Discover the Himalayas Beyond the Ordinary. Villages, homestays, trip planner and shared cabs in Uttarakhand.',
        id: '/',
        start_url: '/?source=pwa',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#ffffff',
        theme_color: '#165cc7',
        lang: 'en',
        categories: ['travel', 'lifestyle'],
        icons: [
            { src: '/icons/signature-icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icons/signature-icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: '/icons/signature-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
            { name: 'Plan a trip', url: '/plan' },
            { name: 'Instant cab', url: '/cab' },
            { name: 'Villages', url: '/villages' },
        ],
    };
}

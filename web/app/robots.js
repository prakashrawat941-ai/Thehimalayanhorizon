import { SITE_URL } from '@/lib/config';
export default function robots() {
    // Deploy previews must not be indexed; only the main site is.
    const isProd = process.env.VERCEL_ENV !== 'preview'
        && (process.env.CONTEXT === 'production' || !process.env.CONTEXT);
    return {
        rules: isProd ? [{ userAgent: '*', allow: '/', disallow: ['/account', '/admin', '/partner', '/auth', '/login'] }] : [{ userAgent: '*', disallow: '/' }],
        sitemap: `${SITE_URL}/sitemap.xml`,
    };
}

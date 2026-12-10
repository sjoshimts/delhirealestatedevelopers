import type { APIRoute } from 'astro';
import { serve } from '../site/content.mjs';

// Per-collection sitemaps are not used; /sitemap.xml lists every page.
export const GET: APIRoute = () => serve('/404.html');

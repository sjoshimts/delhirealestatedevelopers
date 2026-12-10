import type { APIRoute } from 'astro';
import { serve } from '../site/content.mjs';

// One sitemap for the whole site, with image entries. Replaces EmDash's per-collection sitemaps.
export const GET: APIRoute = () => serve('/sitemap.xml');

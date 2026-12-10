import type { APIRoute } from 'astro';
import { serve } from '../site/content.mjs';

// Overrides EmDash's default robots.txt so AI crawlers stay explicitly allowed.
export const GET: APIRoute = () => serve('/robots.txt');

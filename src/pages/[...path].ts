import type { APIRoute } from 'astro';
import { serve } from '../site/content.mjs';

// Every public page is rendered by src/site/build.mjs. EmDash routes (/_emdash/...) are more specific and win.
export const GET: APIRoute = ({ url }) => serve(decodeURI(url.pathname));

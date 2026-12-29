import type { APIRoute } from 'astro';
import { OPENAPI, respuestaJson } from '../lib/api-publica';

export const prerender = true;

export const GET: APIRoute = () => respuestaJson(OPENAPI);

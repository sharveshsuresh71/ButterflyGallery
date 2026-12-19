import { verifyToken } from '@clerk/backend';
import { neon } from '@neondatabase/serverless';

export const config = { runtime: 'edge' };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

/**
 * GET  /api/garden  -> the signed-in user's saved garden settings.
 * PUT  /api/garden  -> save { t, weather } for the signed-in user.
 * Requires CLERK_SECRET_KEY and DATABASE_URL (Neon) in the environment.
 */
export default async function handler(req: Request): Promise<Response> {
  const env = (globalThis as unknown as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
  const token = req.headers.get('authorization')?.replace(/^Bearer /, '');
  if (!token || !env.CLERK_SECRET_KEY || !env.DATABASE_URL) return json({ error: 'Unauthorized' }, 401);

  let userId: string;
  try {
    const claims = await verifyToken(token, { secretKey: env.CLERK_SECRET_KEY });
    userId = claims.sub;
  } catch {
    return json({ error: 'Unauthorized' }, 401);
  }

  const sql = neon(env.DATABASE_URL);

  if (req.method === 'GET') {
    const rows = (await sql`select settings from saved_gardens where user_id = ${userId}`) as { settings: unknown }[];
    return json({ settings: rows[0]?.settings ?? null });
  }

  if (req.method === 'PUT') {
    const body = (await req.json()) as { t?: unknown; weather?: unknown };
    const t = Math.min(1, Math.max(0, Number(body.t)));
    if (Number.isNaN(t)) return json({ error: 'Invalid time of day' }, 400);
    const settings = { t, weather: body.weather === 'rain' ? 'rain' : 'clear' };
    await sql`
      insert into saved_gardens (user_id, settings, updated_at)
      values (${userId}, ${JSON.stringify(settings)}, now())
      on conflict (user_id) do update set settings = excluded.settings, updated_at = now()`;
    return json({ ok: true });
  }

  return json({ error: 'Method not allowed' }, 405);
}

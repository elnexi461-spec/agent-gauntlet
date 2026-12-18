import { HttpError, runSingle } from '../../../lib/engine';
import type { RunRequest } from '../../../lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req: Request): Promise<Response> {
  try {
    const body = (await req.json()) as RunRequest;
    return Response.json(await runSingle(body));
  } catch (e) {
    if (e instanceof HttpError) return Response.json({ error: e.message }, { status: e.status });
    return Response.json({ error: 'Something went wrong running that test.' }, { status: 500 });
  }
}

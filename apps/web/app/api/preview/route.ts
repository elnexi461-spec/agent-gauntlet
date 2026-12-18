import { buildPreview } from '../../../lib/preview';

export const runtime = 'nodejs';

export async function GET(req: Request): Promise<Response> {
  const id = new URL(req.url).searchParams.get('scenario') ?? '';
  try {
    return Response.json(buildPreview(id));
  } catch {
    return Response.json({ error: 'Unknown test.' }, { status: 404 });
  }
}

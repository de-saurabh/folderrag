import { checkOllama } from '@/core/ollama';

export const dynamic = 'force-dynamic';

export async function GET() {
  return Response.json({ app: 'ok', ollama: await checkOllama() });
}

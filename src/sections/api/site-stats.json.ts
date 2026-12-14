import { articleStats } from '~/utils/stats';
export async function GET() {
  return Response.json(await articleStats());
}

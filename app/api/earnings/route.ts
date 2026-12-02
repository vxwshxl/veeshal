import { NextResponse } from 'next/server';
import { getEarnings } from '@/lib/earnings';

/**
 * The one earnings endpoint: every project's earnings, month by month, in
 * rupees. Public and read-only; each project's own feed sits behind a token
 * and is read here at most every ten minutes.
 */
export const dynamic = 'force-dynamic';

export async function GET() {
  const board = await getEarnings();
  return NextResponse.json(board, {
    headers: {
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

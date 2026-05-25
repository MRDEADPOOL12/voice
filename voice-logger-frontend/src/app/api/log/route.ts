import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
export async function POST(req: NextRequest): Promise<NextResponse> {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body?.transcript?.trim()) {
    return NextResponse.json({ error: 'transcript is required' }, { status: 400 });
  }

  const webhookUrl    = process.env.WEBHOOK_URL;
  const webhookSecret = process.env.WEBHOOK_SECRET;

  if (!webhookUrl || !webhookSecret) {
    return NextResponse.json({ error: 'AI service not configured' }, { status: 503 });
  }

  const upstream = await fetch(`${webhookUrl}/webhook/log`, {
    method:  'POST',
    headers: {
      'Content-Type':     'application/json',
      'X-Webhook-Secret': webhookSecret,
    },
    body: JSON.stringify({
      transcript:   body.transcript,
      access_token: session.accessToken,
      timezone:     body.timezone ?? 'UTC',
    }),
  });

  const data = await upstream.json();
  return NextResponse.json(data, { status: upstream.status });
}

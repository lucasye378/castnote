import { NextRequest, NextResponse } from 'next/server';

const ANALYTICS_WEBHOOK_URL = process.env.ANALYTICS_WEBHOOK_URL;

interface FunnelEvent {
  event: string;
  timestamp: string;
  [key: string]: string | undefined;
}

export async function POST(req: NextRequest) {
  const timestamp = new Date().toISOString();
  const userAgent = req.headers.get('user-agent') || 'unknown';
  const referer = req.headers.get('referer') || req.headers.get('referrer') || '';

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const event: FunnelEvent = {
    event: (body.event as string) || 'unknown',
    timestamp,
    ...(body as Record<string, string>),
  };

  if (!event.event || event.event.trim() === '') {
    return NextResponse.json({ error: 'event name required' }, { status: 400 });
  }

  // Always log to console
  console.log('[FUNNEL_EVENT]', JSON.stringify({
    ...event,
    user_agent: userAgent,
    referrer: referer,
  }));

  // Send to analytics webhook if configured
  if (ANALYTICS_WEBHOOK_URL) {
    try {
      await fetch(ANALYTICS_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...event,
          user_agent: userAgent,
          referrer: referer,
        }),
      });
    } catch (err) {
      console.error('Analytics webhook failed:', err);
    }
  }

  return NextResponse.json({ success: true });
}

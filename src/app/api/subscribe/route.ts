import { NextRequest, NextResponse } from 'next/server';

const RESEND_API_KEY = process.env.RESEND_API_KEY || 're_NY4UmU9H_4TPptcXDTchdD5EQovtdugpP';
const FROM_EMAIL = process.env.FROM_EMAIL || 'Castnote <hello@castnote.company>';
const RESEND_AUDIENCE_ID = process.env.RESEND_AUDIENCE_ID || '25c944a7-0a79-4236-bd73-cfde6b54c734';

// Analytics webhook URL (optional - can be set to LogRocket, Posthog, etc.)
const ANALYTICS_WEBHOOK_URL = process.env.ANALYTICS_WEBHOOK_URL;

interface FunnelEvent {
  event: string;
  email?: string;
  timestamp: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  referrer?: string;
  landing_url?: string;
  user_agent?: string;
  ip_country?: string;
}

async function sendFunnelEvent(event: FunnelEvent) {
  // Log to console for Vercel log inspection
  console.log('[FUNNEL_EVENT]', JSON.stringify(event));

  // Send to analytics webhook if configured
  if (ANALYTICS_WEBHOOK_URL) {
    try {
      await fetch(ANALYTICS_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      });
    } catch (err) {
      console.error('Analytics webhook failed:', err);
    }
  }
}

export async function POST(req: NextRequest) {
  const timestamp = new Date().toISOString();
  const userAgent = req.headers.get('user-agent') || 'unknown';
  const referer = req.headers.get('referer') || req.headers.get('referrer') || '';
  const url = new URL(req.url);
  const utmSource = url.searchParams.get('utm_source') || undefined;
  const utmMedium = url.searchParams.get('utm_medium') || undefined;
  const utmCampaign = url.searchParams.get('utm_campaign') || undefined;
  const landingUrl = url.searchParams.get('landing_url') || undefined;

  let email: string;
  let rssUrl: string | undefined;
  let isDemoRequest = false;

  try {
    const body = await req.json();
    email = body.email;
    rssUrl = body.rss_url;
    isDemoRequest = body.demo_request === true;
    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  // Send welcome email via Resend
  const resendRes = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: FROM_EMAIL,
      to: email,
      subject: 'Welcome to Castnote! 🎙️',
      html: `
        <h1>Welcome to Castnote!</h1>
        <p>You're on the list for early access to the podcast → Twitter thread tool.</p>
        <p>We'll send you updates when we launch.</p>
        <p>- The Castnote Team</p>
      `,
    }),
  });

  if (!resendRes.ok) {
    const errorText = await resendRes.text();
    console.error('Resend email send failed:', resendRes.status, errorText);
    console.error('FROM_EMAIL used:', FROM_EMAIL);

    // Log failed signup attempt
    await sendFunnelEvent({
      event: 'signup_failed',
      email,
      timestamp,
      utm_source: utmSource,
      utm_medium: utmMedium,
      utm_campaign: utmCampaign,
      referrer: referer,
      landing_url: landingUrl || url.origin,
      user_agent: userAgent,
    });

    return NextResponse.json({ error: `Email failed: ${errorText}` }, { status: 500 });
  }

  // Add to Resend audience with full metadata
  await fetch(
    `https://api.resend.com/audiences/${RESEND_AUDIENCE_ID}/contacts`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        metadata: {
          utm_source: utmSource || 'unknown',
          utm_medium: utmMedium || 'unknown',
          utm_campaign: utmCampaign || 'unknown',
          referrer: referer || 'direct',
          landing_url: landingUrl || url.origin,
          signup_timestamp: timestamp,
          user_agent: userAgent,
        },
      }),
    }
  );

  // Log successful signup
  await sendFunnelEvent({
    event: isDemoRequest ? 'demo_request_success' : 'signup_success',
    email,
    timestamp,
    utm_source: utmSource,
    utm_medium: utmMedium,
    utm_campaign: utmCampaign,
    referrer: referer,
    landing_url: landingUrl || url.origin,
    user_agent: userAgent,
    ...(rssUrl ? { rss_url: rssUrl } : {}),
  });

  // Log demo request separately for tracking
  if (isDemoRequest) {
    console.log('[DEMO_REQUEST]', JSON.stringify({
      email,
      rss_url: rssUrl,
      timestamp,
      utm_source: utmSource,
      referrer,
    }));
  }

  return NextResponse.json({ success: true });
}

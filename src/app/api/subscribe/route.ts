import { NextRequest, NextResponse } from 'next/server';

const RESEND_API_KEY = process.env.RESEND_API_KEY || 're_NY4UmU9H_4TPptcXDTchdD5EQovtdugpP';
const FROM_EMAIL = process.env.FROM_EMAIL || 'Castnote <hello@castnote.company>';
const RESEND_AUDIENCE_ID = process.env.RESEND_AUDIENCE_ID || '25c944a7-0a79-4236-bd73-cfde6b54c734';

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    
    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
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
      return NextResponse.json({ error: `Email failed: ${errorText}` }, { status: 500 });
    }

    // Capture utm_source from query param if present
    const url = new URL(req.url);
    const utmSource = url.searchParams.get('utm_source') || 'unknown';

    // Add to Resend audience for signup tracking with source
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
          metadata: { utm_source: utmSource },
        }),
      }
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Subscribe error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

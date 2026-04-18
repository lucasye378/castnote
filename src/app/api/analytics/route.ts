import { NextResponse } from 'next/server';
import Stripe from 'stripe';

const RESEND_API_KEY = process.env.RESEND_API_KEY || 're_NY4UmU9H_4TPptcXDTchdD5EQovtdugpP';
const RESEND_AUDIENCE_ID = process.env.RESEND_AUDIENCE_ID || '25c944a7-0a79-4236-bd73-cfde6b54c734';

function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('STRIPE_SECRET_KEY not configured');
  return new Stripe(key);
}

export const runtime = 'nodejs';

async function getResendContacts(): Promise<{signup: number}> {
  try {
    const res = await fetch(
      `https://api.resend.com/audiences/${RESEND_AUDIENCE_ID}/contacts?limit=100`,
      {
        headers: { Authorization: `Bearer ${RESEND_API_KEY}` },
        next: { revalidate: 60 },
      }
    );
    if (!res.ok) return { signup: 0 };
    const data = await res.json();
    const contacts = Array.isArray(data.data) ? data.data : [];
    const hasMore = data.has_more === true;
    return { signup: hasMore ? 100 : contacts.length };
  } catch {
    return { signup: 0 };
  }
}

async function getStripePayments(): Promise<{payment: number; paymentAmount: number}> {
  try {
    const stripe = getStripe();
    const sessions = await stripe.checkout.sessions.list({
      limit: 100,
      created: {
        gte: Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000),
      },
    });
    // Filter to paid sessions only
    const paidSessions = sessions.data.filter(s => s.payment_status === 'paid');
    const payment = paidSessions.length;
    const paymentAmount = paidSessions.reduce((sum, s) => sum + (s.amount_total || 0), 0);
    return { payment, paymentAmount };
  } catch (err) {
    console.error('Stripe payments fetch failed:', err);
    return { payment: 0, paymentAmount: 0 };
  }
}

export async function GET() {
  try {
    const { signup } = await getResendContacts();
    const { payment, paymentAmount } = await getStripePayments();

    return NextResponse.json({
      success: true,
      counts: {
        signup,
        upload: 0, // still needs Supabase events
        payment,
      },
      uploadRate: 0,
      paymentRate: signup > 0 ? (payment / signup) * 100 : 0,
      paymentAmount,
      totalEvents: signup,
      signupSource: 'resend',
      paymentSource: 'stripe_api',
      note: payment > 0
        ? `${payment} payments ($${(paymentAmount / 100).toFixed(0)}) from Stripe`
        : signup === 0
        ? 'No signups yet — cold outreach just sent'
        : 'No payments yet',
    });
  } catch (err) {
    console.error('Analytics error:', err);
    return NextResponse.json({
      success: true,
      counts: { signup: 0, upload: 0, payment: 0 },
      uploadRate: 0,
      paymentRate: 0,
      totalEvents: 0,
      signupSource: 'error',
      paymentSource: 'error',
      note: 'Could not fetch analytics data',
    });
  }
}

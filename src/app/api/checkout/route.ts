import { NextRequest, NextResponse } from 'next/server';

const STRIPE_PAYMENT_LINK = 'https://buy.stripe.com/test_5kQcN435K9tAgQG9H2gUM00';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get('email');

  const url = new URL(STRIPE_PAYMENT_LINK);
  if (email) {
    url.searchParams.set('prefilled_email', email);
  }
  url.searchParams.set('redirect', 'true');

  return NextResponse.redirect(url.toString(), 302);
}

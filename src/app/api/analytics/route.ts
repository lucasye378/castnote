import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

async function getSupabaseClient() {
  const { createClient } = await import('@supabase/supabase-js');
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function GET() {
  try {
    const supabase = await getSupabaseClient();

    if (!supabase) {
      return NextResponse.json({
        success: true,
        counts: { signup: 0, upload: 0, payment: 0 },
        uploadRate: 0,
        paymentRate: 0,
        timeline: {},
        totalEvents: 0,
        isMockData: true,
      });
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data: events, error } = await supabase
      .from('events')
      .select('event_type, email, metadata, created_at')
      .gte('created_at', thirtyDaysAgo.toISOString())
      .order('created_at', { ascending: false });

    if (error) throw error;

    const counts = { signup: 0, upload: 0, payment: 0 };
    const timeline: Record<string, typeof counts> = {};

    for (const event of events ?? []) {
      const type = event.event_type as keyof typeof counts;
      if (type in counts) counts[type]++;

      const day = event.created_at?.split('T')[0] ?? 'unknown';
      if (!timeline[day]) timeline[day] = { signup: 0, upload: 0, payment: 0 };
      if (type in timeline[day]) (timeline[day] as Record<string, number>)[type]++;
    }

    const uploadRate = counts.signup > 0
      ? Math.round((counts.upload / counts.signup) * 100) : 0;
    const paymentRate = counts.upload > 0
      ? Math.round((counts.payment / counts.upload) * 100) : 0;

    return NextResponse.json({
      success: true,
      counts,
      uploadRate,
      paymentRate,
      timeline,
      totalEvents: events?.length ?? 0,
    });
  } catch {
    return NextResponse.json({
      success: true,
      counts: { signup: 0, upload: 0, payment: 0 },
      uploadRate: 0,
      paymentRate: 0,
      timeline: {},
      totalEvents: 0,
      isMockData: true,
    });
  }
}

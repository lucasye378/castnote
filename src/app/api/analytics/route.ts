import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const runtime = 'nodejs';

export async function GET() {
  try {
    // Fetch all events from the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data: events, error } = await supabase
      .from('events')
      .select('event_type, email, metadata, created_at')
      .gte('created_at', thirtyDaysAgo.toISOString())
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Aggregate counts
    const counts = {
      signup: 0,
      upload: 0,
      payment: 0,
    };

    const timeline: Record<string, typeof counts> = {};

    for (const event of events ?? []) {
      const type = event.event_type as keyof typeof counts;
      if (type in counts) {
        counts[type]++;
      }

      // Group by day for timeline
      const day = event.created_at?.split('T')[0] ?? 'unknown';
      if (!timeline[day]) {
        timeline[day] = { signup: 0, upload: 0, payment: 0 };
      }
      if (type in timeline[day]) {
        timeline[day][type]++;
      }
    }

    // Calculate conversion rates
    const uploadRate = counts.signup > 0
      ? Math.round((counts.upload / counts.signup) * 100)
      : 0;
    const paymentRate = counts.upload > 0
      ? Math.round((counts.payment / counts.upload) * 100)
      : 0;

    return NextResponse.json({
      success: true,
      counts,
      uploadRate,
      paymentRate,
      timeline,
      totalEvents: events?.length ?? 0,
    });
  } catch (error) {
    // Return mock data if Supabase not configured yet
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

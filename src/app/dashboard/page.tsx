'use client';

import { useEffect, useState } from 'react';

interface AnalyticsData {
  counts: { signup: number; upload: number; payment: number };
  uploadRate: number;
  paymentRate: number;
  timeline: Record<string, { signup: number; upload: number; payment: number }>;
  totalEvents: number;
  isMockData?: boolean;
}

function MetricCard({
  label,
  value,
  subtext,
  color,
}: {
  label: string;
  value: number;
  subtext?: string;
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <p className="text-sm text-gray-500 uppercase tracking-wide">{label}</p>
      <p className={`text-4xl font-bold mt-2 ${color}`}>{value}</p>
      {subtext && <p className="text-sm text-gray-400 mt-1">{subtext}</p>}
    </div>
  );
}

function FunnelBar({ from, to, label }: { from: number; to: number; label: string }) {
  const pct = from > 0 ? Math.round((to / from) * 100) : 0;
  const width = from > 0 ? Math.max((to / from) * 100, 10) : 10;

  return (
    <div className="flex items-center gap-3">
      <p className="text-sm text-gray-500 w-24">{label}</p>
      <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
        <div
          className="h-full bg-blue-500 rounded-full flex items-center justify-end pr-2 transition-all"
          style={{ width: `${width}%` }}
        >
          {pct > 0 && (
            <span className="text-xs text-white font-medium">{pct}%</span>
          )}
        </div>
      </div>
      <p className="text-sm font-medium w-16 text-right">{to}</p>
    </div>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutStatus, setCheckoutStatus] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get('checkout');
    if (status) setCheckoutStatus(status);

    fetch('/api/analytics')
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const today = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-8 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Castnote</h1>
            <p className="text-sm text-gray-500">Analytics Dashboard</p>
          </div>
          <p className="text-sm text-gray-400">{today}</p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-8 py-8">
        {data?.isMockData && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
            <p className="text-amber-700 text-sm">
              ⚠️ Showing placeholder data — Supabase events table not ready yet.
              Pierce is building it now.
            </p>
          </div>
        )}

        {checkoutStatus === 'success' && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg px-4 py-3">
            <p className="text-green-700 text-sm font-medium">Payment successful! Welcome to Castnote Early Access.</p>
          </div>
        )}
        {checkoutStatus === 'canceled' && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
            <p className="text-amber-700 text-sm">Checkout canceled. You can upgrade anytime.</p>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-pulse text-gray-400">Loading...</div>
          </div>
        ) : data ? (
          <>
            {/* Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <MetricCard
                label="Signups"
                value={data.counts.signup}
                subtext="Last 30 days"
                color="text-blue-600"
              />
              <MetricCard
                label="Uploads"
                value={data.counts.upload}
                subtext={`${data.uploadRate}% of signups`}
                color="text-purple-600"
              />
              <MetricCard
                label="Paid"
                value={data.counts.payment}
                subtext={`${data.paymentRate}% of uploads`}
                color="text-green-600"
              />
            </div>

            {/* Conversion Funnel */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">
                Conversion Funnel
              </h2>
              <div className="space-y-4">
                <FunnelBar
                  from={data.counts.signup}
                  to={data.counts.signup}
                  label="Signups"
                />
                <FunnelBar
                  from={data.counts.signup}
                  to={data.counts.upload}
                  label="Uploads"
                />
                <FunnelBar
                  from={data.counts.upload}
                  to={data.counts.payment}
                  label="Paid"
                />
              </div>

              {data.counts.signup === 0 && (
                <p className="text-center text-gray-400 mt-6">
                  No data yet — launch outreach to see funnel
                </p>
              )}
            </div>

            {/* Revenue */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                Revenue
              </h2>
              <p className="text-3xl font-bold text-gray-900">
                ${data.counts.payment * 19}
              </p>
              <p className="text-sm text-gray-400 mt-1">
                {data.counts.payment} × $19 Early Access
              </p>
            </div>

            {/* Upgrade CTA */}
            <div className="bg-gradient-to-br from-violet-600 to-indigo-700 rounded-xl p-8 mt-8 text-white">
              <h2 className="text-xl font-bold mb-2">Start earning from signups</h2>
              <p className="text-violet-100 text-sm mb-6">
                Connect Stripe to accept $19/mo Early Access payments. Takes 5 minutes.
              </p>
              <button
                onClick={() => {
                  const email = prompt('Enter your email:');
                  if (!email) return;
                  window.location.href = `https://buy.stripe.com/test_5kQcN435K9tAgQG9H2gUM00?prefilled_email=${encodeURIComponent(email)}&redirect=true`;
                }}
                className="px-6 py-3 bg-white text-violet-700 font-semibold rounded-lg hover:bg-violet-50 transition-colors"
              >
                Connect Stripe & Start Earning
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-64">
            <p className="text-gray-400">Failed to load analytics</p>
          </div>
        )}
      </main>
    </div>
  );
}

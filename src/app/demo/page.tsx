'use client';

import { useState } from 'react';

export default function DemoPage() {
  const [rss, setRss] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('loading');
    setErrorMsg('');

    if (!rss.includes('.')) {
      setStatus('error');
      setErrorMsg('Please enter a valid RSS URL');
      return;
    }

    if (!email.includes('@')) {
      setStatus('error');
      setErrorMsg('Please enter a valid email');
      return;
    }

    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, rss_url: rss, demo_request: true }),
      });

      if (res.ok) {
        setStatus('success');
      } else {
        const data = await res.json();
        setErrorMsg(data.error || 'Something went wrong');
        setStatus('error');
      }
    } catch {
      setErrorMsg('Network error, please try again');
      setStatus('error');
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans">
      <header className="flex items-center justify-between px-8 py-6 max-w-6xl mx-auto">
        <a href="/" className="text-xl font-bold tracking-tight">Castnote</a>
        <a href="/" className="px-5 py-2 bg-white text-black text-sm font-medium rounded-full hover:bg-zinc-200 transition-colors">
          Back to Home
        </a>
      </header>

      <section className="px-8 py-20 max-w-2xl mx-auto text-center">
        <div className="inline-block px-4 py-1.5 bg-zinc-800 rounded-full text-sm text-zinc-400 mb-8">
          Request a Demo
        </div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-tight mb-6">
          See Your Podcast<br />
          <span className="text-zinc-400">Turn Into Twitter Threads</span>
        </h1>
        <p className="text-xl text-zinc-400 mb-12">
          We&apos;ll run your episode through Castnote and email you the results — for free.
        </p>

        {status === 'success' ? (
          <div className="bg-zinc-900 rounded-2xl p-8 border border-zinc-800 text-left">
            <div className="text-2xl mb-4">✅ Request received!</div>
            <p className="text-zinc-400 mb-4">
              We&apos;ll process your episode and email you within 24 hours. Check your inbox at <strong>{email}</strong>.
            </p>
            <p className="text-zinc-500 text-sm">
              In the meantime, check out the sample output on our homepage.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-zinc-900 rounded-2xl p-8 border border-zinc-800 text-left space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-zinc-300 mb-2">
                Your Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@yourpodcast.com"
                required
                className="w-full px-4 py-3 bg-zinc-950 border border-zinc-700 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
              />
            </div>

            <div>
              <label htmlFor="rss" className="block text-sm font-medium text-zinc-300 mb-2">
                Your Podcast RSS Feed
              </label>
              <input
                id="rss"
                type="url"
                value={rss}
                onChange={(e) => setRss(e.target.value)}
                placeholder="https://yourpodcast.com/feed.xml"
                required
                className="w-full px-4 py-3 bg-zinc-950 border border-zinc-700 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
              />
              <p className="text-zinc-500 text-xs mt-2">
                We&apos;ll pull your latest episode and run it through Castnote.
              </p>
            </div>

            {status === 'error' && errorMsg && (
              <p className="text-red-400 text-sm">{errorMsg}</p>
            )}

            <button
              type="submit"
              disabled={status === 'loading'}
              className="w-full py-4 bg-white text-black font-semibold rounded-xl hover:bg-zinc-200 transition-colors disabled:opacity-50"
            >
              {status === 'loading' ? 'Sending...' : 'Get My Sample →'}
            </button>

            <p className="text-zinc-500 text-xs text-center">
              No credit card. No signup required. Free forever.
            </p>
          </form>
        )}

        <div className="mt-16 text-left">
          <h2 className="text-xl font-semibold mb-4">What you&apos;ll get:</h2>
          <ul className="space-y-3 text-zinc-400">
            <li className="flex items-start gap-3">
              <span className="text-violet-400 mt-1">✓</span>
              A Twitter thread generated from your latest episode
            </li>
            <li className="flex items-start gap-3">
              <span className="text-violet-400 mt-1">✓</span>
              See exactly how Castnote captures your voice
            </li>
            <li className="flex items-start gap-3">
              <span className="text-violet-400 mt-1">✓</span>
              No account needed to see results
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}

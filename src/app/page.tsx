'use client';

import { useState } from 'react';

export default function Home() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  // Capture UTM source from URL on page load
  const utmSource = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('utm_source') || 'direct'
    : 'direct';

  // Track funnel events
  async function trackEvent(eventName: string, properties?: Record<string, string>) {
    try {
      await fetch('/api/analytics/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: eventName,
          utm_source: utmSource,
          ...properties,
        }),
      });
    } catch {
      // Silently fail - tracking should not break UX
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('loading');
    
    // Track signup attempt
    await trackEvent('cta_early_access_click', { email_domain: email.split('@')[1] || 'unknown' });
    
    try {
      const res = await fetch(`/api/subscribe?utm_source=${encodeURIComponent(utmSource)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      
      if (res.ok) {
        setStatus('success');
        await trackEvent('signup_success', { email_domain: email.split('@')[1] || 'unknown' });
      } else {
        setStatus('error');
        await trackEvent('signup_error', { email_domain: email.split('@')[1] || 'unknown' });
      }
    } catch {
      setStatus('error');
      await trackEvent('signup_error', { email_domain: email.split('@')[1] || 'unknown' });
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans">
      {/* Header */}
      <header className="flex items-center justify-between px-8 py-6 max-w-6xl mx-auto">
        <div className="text-xl font-bold tracking-tight">Castnote</div>
        <a href="#early-access" className="px-5 py-2 bg-white text-black text-sm font-medium rounded-full hover:bg-zinc-200 transition-colors">
          Get Early Access
        </a>
      </header>

      {/* Hero */}
      <section className="px-8 py-24 max-w-4xl mx-auto text-center">
        <div className="inline-block px-4 py-1.5 bg-zinc-800 rounded-full text-sm text-zinc-400 mb-8">
          For podcasters, by podcasters
        </div>
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight leading-tight mb-6">
          Turn one podcast episode into<br />
          <span className="text-zinc-400">10 Twitter threads, 60 seconds to draft</span>
        </h1>
        <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-10">
          Upload your podcast audio, Castnote generates a Twitter thread draft in 60 seconds. 5 minutes of editing, then post.
          <br /><br />
          Not magic. Not perfect. But saves 2 hours.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a href="#early-access" onClick={() => trackEvent('hero_get_early_access_click')} className="px-8 py-4 bg-white text-black font-semibold rounded-full hover:bg-zinc-200 transition-colors text-lg">
            Get Early Access
          </a>
          <a href="#how-it-works" onClick={() => trackEvent('see_how_it_works_click')} className="px-8 py-4 border border-zinc-700 text-white font-semibold rounded-full hover:bg-zinc-900 transition-colors text-lg">
            See How It Works
          </a>
        </div>
        <p className="text-zinc-500 text-sm mt-4">
          No credit card required · Setup in 2 minutes
        </p>
      </section>

      {/* Who It&apos;s For */}
      <section className="px-8 py-20 max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12">Who It&apos;s For</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
            <div className="text-3xl mb-4">🎙️</div>
            <h3 className="font-semibold mb-2">Pro Podcasters</h3>
            <p className="text-zinc-400 text-sm">Weekly episodes, sponsors, time is money. One tool replaces your entire content team&apos;s outsourcing costs.</p>
          </div>
          <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
            <div className="text-3xl mb-4">🎙️</div>
            <h3 className="font-semibold mb-2">Side Hustlers</h3>
            <p className="text-zinc-400 text-sm">Full-time job, podcast on the side. 2 hours down to 60 seconds — this is the only tool you need.</p>
          </div>
          <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
            <div className="text-3xl mb-4">📊</div>
            <h3 className="font-semibold mb-2">Content Teams</h3>
            <p className="text-zinc-400 text-sm">Producing podcasts for brands, need multi-platform content assets. Batch process, lowest cost per episode.</p>
          </div>
        </div>
      </section>

      {/* Sample Output */}
      <section className="px-8 py-16 max-w-3xl mx-auto">
        <p className="text-zinc-500 text-sm text-center mb-6">Sample output — 25-min podcast episode, 60 seconds to generate</p>
        <div className="space-y-4">
          <div className="bg-zinc-900 rounded-xl p-5 border border-zinc-800">
            <p className="text-zinc-300 text-sm leading-relaxed">
              <span className="text-zinc-500 font-mono text-xs mr-2">1/10</span>
              &quot;I turned down $2M from a VC last year. Here's exactly why I did it and what happened next.&quot; — this is how my conversation with indie maker @jackcorridor started. I genuinely didn't expect to find his reasoning this compelling.
            </p>
          </div>
          <div className="bg-zinc-900 rounded-xl p-5 border border-zinc-800">
            <p className="text-zinc-300 text-sm leading-relaxed">
              <span className="text-zinc-500 font-mono text-xs mr-2">4/10</span>
              He said something that stuck: &quot;VC money is expensive not because of the equity you give up. It's expensive because of the timeline they need you to hit." That pressure changes every decision you make — who you hire, what you build, when you launch.
            </p>
          </div>
          <div className="bg-zinc-900 rounded-xl p-5 border border-zinc-800">
            <p className="text-zinc-300 text-sm leading-relaxed">
              <span className="text-zinc-500 font-mono text-xs mr-2">8/10</span>
              He launched his solo SaaS 18 months ago. No team, no office, no investors. He's doing $40K/mo now. Not because he figured out some growth hack — because he could move at the speed of his own decisions instead of a board's.
            </p>
          </div>
          <div className="bg-zinc-900 rounded-xl p-5 border border-zinc-800">
            <p className="text-zinc-300 text-sm leading-relaxed">
              <span className="text-zinc-500 font-mono text-xs mr-2">10/10</span>
              The question isn't whether you can raise. It's what taking money will quietly demand from you — in exchange for something you might not have needed in the first place.
            </p>
          </div>
        </div>
        <p className="text-zinc-500 text-xs text-center mt-4">
          Draft quality — 2-3 min editing to post. vs 2 hours from scratch.
        </p>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="px-8 py-20 max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-zinc-800">
              <span className="text-2xl">📤</span>
            </div>
            <h3 className="font-semibold mb-2">1. Upload Audio</h3>
            <p className="text-zinc-400 text-sm">Drag and drop or paste a link. A 30-minute podcast transcribes in 60 seconds.</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-zinc-800">
              <span className="text-2xl">✨</span>
            </div>
            <h3 className="font-semibold mb-2">2. AI Generation</h3>
            <p className="text-zinc-400 text-sm">Castnote identifies the most shareable moments from your episode and generates 10 tweets with a clear structure, ready to post.</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-zinc-800">
              <span className="text-2xl">📋</span>
            </div>
            <h3 className="font-semibold mb-2">3. Copy & Publish</h3>
            <p className="text-zinc-400 text-sm">No manual formatting. No copy-paste. Every tweet is pre-formatted for length and structure.</p>
          </div>
        </div>
      </section>

      {/* vs Castmagic */}
      <section className="px-8 py-16 max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-8">vs the Alternatives</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-zinc-900 rounded-xl p-5 border border-zinc-800">
            <h3 className="font-semibold mb-3 text-zinc-400">Castmagic</h3>
            <p className="text-zinc-400 text-sm">$29/mo. Generic output. You still edit everything.</p>
          </div>
          <div className="bg-zinc-900 rounded-xl p-5 border border-zinc-800">
            <h3 className="font-semibold mb-3 text-zinc-400">ChatGPT</h3>
            <p className="text-zinc-400 text-sm">$20/mo. No podcast knowledge. Every prompt is manual.</p>
          </div>
          <div className="bg-violet-900/30 rounded-xl p-5 border border-violet-700">
            <h3 className="font-semibold mb-3 text-violet-300">Castnote</h3>
            <p className="text-zinc-300 text-sm">$9/mo. Podcast-native. Draft in 60 seconds.</p>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="early-access" className="px-8 py-20 max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-4">Early Access Pricing</h2>
        <p className="text-zinc-400 text-center mb-12 max-w-xl mx-auto">
          Lock in lifetime discounted rate — limited to first 100 signups
        </p>
        <div className="max-w-md mx-auto">
          <div className="bg-gradient-to-b from-zinc-800 to-zinc-900 rounded-3xl p-8 border border-zinc-700 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-violet-600 text-xs font-semibold rounded-full">
              Early Access
            </div>
            <div className="text-center mb-6">
              <div className="text-5xl font-bold mb-2">$9<span className="text-xl text-zinc-400">/mo</span></div>
              <p className="text-zinc-400 text-sm">Then $19/month after launch</p>
            </div>
            <ul className="space-y-3 mb-8 text-sm">
              <li className="flex items-center gap-3">
                <svg className="w-5 h-5 text-violet-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Unlimited conversions
              </li>
              <li className="flex items-center gap-3">
                <svg className="w-5 h-5 text-violet-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Twitter threads + LinkedIn + Newsletter
              </li>
              <li className="flex items-center gap-3">
                <svg className="w-5 h-5 text-violet-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Your voice, not generic AI
              </li>
              <li className="flex items-center gap-3">
                <svg className="w-5 h-5 text-violet-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Export to Notion, Buffer, and more
              </li>
            </ul>
            {status === 'success' ? (
              <div className="text-center py-4">
                <p className="text-violet-400 font-semibold">Check your inbox! Welcome to Castnote.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <input 
                  type="email" 
                  placeholder="your@email.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-zinc-950 border border-zinc-700 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
                />
                <button 
                  type="submit" 
                  disabled={status === 'loading'}
                  className="w-full py-4 bg-white text-black font-semibold rounded-xl hover:bg-zinc-200 transition-colors disabled:opacity-50"
                >
                  {status === 'loading' ? 'Joining...' : 'Join Early Access'}
                </button>
                {status === 'error' && (
                  <p className="text-red-400 text-sm text-center">Something went wrong. Try again.</p>
                )}
              </form>
            )}
            <p className="text-zinc-500 text-xs text-center mt-4">
              Sign up today, start using today · No credit card required
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-8 py-20 max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12">FAQ</h2>
        <div className="space-y-6">
          <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
            <h3 className="font-semibold mb-2">How&apos;s the output quality?</h3>
            <p className="text-zinc-400 text-sm">Castnote-generated Twitter threads need minimal editing — not a full rewrite. We fine-tuned our LLM specifically for podcast content, not generic AI writing.</p>
          </div>
          <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
            <h3 className="font-semibold mb-2">Why not just use ChatGPT?</h3>
            <p className="text-zinc-400 text-sm">You could paste your transcript into ChatGPT — but you&apos;d get generic tweets that sound like everyone else&apos;s. Castnote is fine-tuned on podcast content: it understands speaker dynamics, extracts specific quotes, and formats for Twitter threading automatically. 5 minutes vs 45 minutes.</p>
          </div>
          <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
            <h3 className="font-semibold mb-2">How many generations per day?</h3>
            <p className="text-zinc-400 text-sm">Early Access users get unlimited conversions. Free tier: 1 generation per day.</p>
          </div>
          <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
            <h3 className="font-semibold mb-2">Is my audio data safe?</h3>
            <p className="text-zinc-400 text-sm">Audio is only used for content generation. It&apos;s never stored or shared.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-8 py-12 border-t border-zinc-800 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-xl font-bold tracking-tight">Castnote</div>
          <p className="text-zinc-500 text-sm">Built for podcasters, by podcasters</p>
        </div>
      </footer>
    </div>
  );
}

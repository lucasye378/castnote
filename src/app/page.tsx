'use client';

import { useState } from 'react';

export default function Home() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('loading');
    
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      
      if (res.ok) {
        setStatus('success');
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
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
          把一期播客变成<br />
          <span className="text-zinc-400">10 条 Twitter，不需要手动改写</span>
        </h1>
        <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-10">
          上传你的播客音频，Castnote 在 60 秒内生成完整的 Twitter 线程——每一期变成 10 条有结构的推文，可以直接发布。
          <br /><br />
          省下 2 小时。把这时间拿去做下一期内容。
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a href="#early-access" className="px-8 py-4 bg-white text-black font-semibold rounded-full hover:bg-zinc-200 transition-colors text-lg">
            Get Early Access
          </a>
          <a href="#how-it-works" className="px-8 py-4 border border-zinc-700 text-white font-semibold rounded-full hover:bg-zinc-900 transition-colors text-lg">
            See How It Works
          </a>
        </div>
        <p className="text-zinc-500 text-sm mt-4">
          No credit card required · Setup in 2 minutes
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
            <h3 className="font-semibold mb-2">1. 上传音频</h3>
            <p className="text-zinc-400 text-sm">拖拽上传或粘贴链接。30 分钟的播客，60 秒转录完成。</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-zinc-800">
              <span className="text-2xl">✨</span>
            </div>
            <h3 className="font-semibold mb-2">2. AI 生成</h3>
            <p className="text-zinc-400 text-sm">Castnote 自动识别这一期最值得传播的观点，生成 10 条推文，结构清晰，可直接发布。</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-zinc-800">
              <span className="text-2xl">📋</span>
            </div>
            <h3 className="font-semibold mb-2">3. 一键复制，发布</h3>
            <p className="text-zinc-400 text-sm">不需要手动整理。不需要 copy-paste。每条推文都已经调整好格式和长度。</p>
          </div>
        </div>
      </section>

      {/* Who It's For */}
      <section className="px-8 py-20 max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12">Who It&apos;s For</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
            <div className="text-3xl mb-4">🎙️</div>
            <h3 className="font-semibold mb-2">职业播客主</h3>
            <p className="text-zinc-400 text-sm">每周更新，有 sponsors，时间就是金钱。一个工具替代整个内容团队的外包费用。</p>
          </div>
          <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
            <div className="text-3xl mb-4">🎙️</div>
            <h3 className="font-semibold mb-2">半职业播客</h3>
            <p className="text-zinc-400 text-sm">有全职工作，播客是副业。2 小时变成 60 秒，这是你唯一需要的工具。</p>
          </div>
          <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
            <div className="text-3xl mb-4">📊</div>
            <h3 className="font-semibold mb-2">内容营销团队</h3>
            <p className="text-zinc-400 text-sm">为品牌做播客，需要多平台内容资产。批量处理，每期成本降到最低。</p>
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
              <div className="text-5xl font-bold mb-2">$19<span className="text-xl text-zinc-400">/mo</span></div>
              <p className="text-zinc-400 text-sm">Then $29/month after launch</p>
            </div>
            <ul className="space-y-3 mb-8 text-sm">
              <li className="flex items-center gap-3">
                <svg className="w-5 h-5 text-violet-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                无限次转换
              </li>
              <li className="flex items-center gap-3">
                <svg className="w-5 h-5 text-violet-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Twitter 线程 + LinkedIn + Newsletter
              </li>
              <li className="flex items-center gap-3">
                <svg className="w-5 h-5 text-violet-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                你的声音，不是通用 AI 语气
              </li>
              <li className="flex items-center gap-3">
                <svg className="w-5 h-5 text-violet-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                导 Notion、Buffer 等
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
              今天注册，今天开始用 · 不需要信用卡
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-8 py-20 max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12">FAQ</h2>
        <div className="space-y-6">
          <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
            <h3 className="font-semibold mb-2">输出质量怎么样？</h3>
            <p className="text-zinc-400 text-sm">Castnote 生成的 Twitter 线程只需要微调，不需要重写。我们用经过验证的 LLM 针对播客内容调优——不是通用 AI 写手的模糊输出。</p>
          </div>
          <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
            <h3 className="font-semibold mb-2">支持哪些播客平台？</h3>
            <p className="text-zinc-400 text-sm">支持直接上传音频文件（mp3, m4a, wav）。RSS 链接支持 Coming Soon。</p>
          </div>
          <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
            <h3 className="font-semibold mb-2">一天能用多少次？</h3>
            <p className="text-zinc-400 text-sm">Early Access 用户每天无限次转换。免费试用每天 1 次。</p>
          </div>
          <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
            <h3 className="font-semibold mb-2">我的音频数据安全吗？</h3>
            <p className="text-zinc-400 text-sm">音频只用于生成内容，不会被存储或分享。</p>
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

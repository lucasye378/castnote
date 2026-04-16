# Castnote MVP — Technical SPEC
**Author:** Urban  
**Date:** 2026-04-15  
**Status:** Ready for Pierce

---

## 1. Concept & Vision

Castnote transforms podcast audio into publish-ready Twitter threads and newsletter shownotes. The core promise: a podcaster uploads audio and receives content that needs zero editing. The experience is fast, magical, and output-quality-first.

**v1 Scope:** Audio → Twitter thread (10 tweets)  
**v2 Scope:** + LinkedIn posts  
**v3 Scope:** + Newsletter shownotes

---

## 2. Tech Stack

| Layer | Choice |
|-------|--------|
| Frontend | Next.js 15 (App Router) + Tailwind CSS |
| Backend | Next.js API Routes (serverless) |
| Database | Supabase (Postgres + Auth + Storage) |
| Transcription | OpenAI Whisper API |
| LLM Generation | MiniMax M2.7 (🔴 BLOCKED — key format issue) |
| Email | Resend |
| Payments | Stripe (subscriptions) |
| Deployment | Vercel |

---

## 3. Architecture

```
User → Landing Page → Upload Audio
                        ↓
                  /api/upload
                        ↓
                  Whisper API (transcription)
                        ↓
                  /api/generate
                        ↓
                  MiniMax LLM (Twitter thread)
                        ↓
                  Display + Copy to clipboard
```

---

## 4. Database Schema (Supabase)

### Table: `users`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | Supabase Auth user ID |
| email | text | |
| created_at | timestamp | |
| tier | text | 'free' / 'early_access' / 'paid' |
| stripe_customer_id | text | nullable |

### Table: `generations`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | |
| user_id | uuid | FK → users |
| audio_url | text | S3/Supabase storage URL |
| transcript | text | Full Whisper output |
| generated_tweets | text[] | Array of tweet strings |
| created_at | timestamp | |
| audio_duration_sec | int | For analytics |

### Table: `subscriptions`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | |
| user_id | uuid | FK → users |
| stripe_subscription_id | text | |
| status | text | 'active' / 'canceled' / 'past_due' |
| current_period_end | timestamp | |

---

## 5. API Endpoints

### POST /api/upload
**Input:** `multipart/form-data` with audio file  
**Auth:** User must be authenticated  
**Output:**
```json
{
  "audioUrl": "https://...",
  "durationSec": 1800
}
```
**Logic:**
1. Validate file type (mp3, m4a, wav, mp4) — max 100MB
2. Upload to Supabase Storage
3. Return signed URL

### POST /api/generate
**Input:**
```json
{
  "audioUrl": "https://...",
  "mode": "twitter" | "linkedin" | "shownotes"
}
```
**Auth:** User must be authenticated  
**Output:**
```json
{
  "transcript": "...",
  "generated": ["tweet 1", "tweet 2", ...]
}
```
**Logic:**
1. Download audio from Supabase Storage
2. Send to Whisper API → transcript
3. Send transcript to MiniMax → generated content
4. Store generation in `generations` table
5. Return

**Rate limits:**
- Free: 3 generations/month
- Early Access: 10/month
- Paid: 50/month

### POST /api/subscribe
**Input:** `{ email: string, plan: 'monthly' | 'annual' }`  
**Output:** Stripe checkout session URL  
**Logic:** Create Stripe customer + checkout session, redirect

### GET /api/webhooks/stripe
**Logic:** Handle `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`

---

## 6. Frontend Pages

### `/` (Landing Page) — DONE
- Hero with upload CTA
- Feature highlights
- Pricing ($19/mo Early Access)
- Email capture

### `/dashboard` — TODO
- User auth (Supabase Auth magic link)
- Generation history
- Upgrade CTA for free users

### `/generate` — TODO
- Audio upload dropzone
- Processing state (transcribing → generating)
- Output display with copy buttons
- Regenerate option

---

## 7. UI Components

| Component | States |
|-----------|--------|
| AudioDropzone | empty, dragging, uploading, error |
| ProcessingIndicator | idle, transcribing, generating, done |
| TweetCard | default, copied |
| PricingCard | default, highlighted (Early Access) |
| GenerationHistory | empty, loading, populated |

---

## 8. Prompt Design (Twitter Thread)

```
System: You are a social media expert who transforms podcast transcripts 
into compelling Twitter threads.

Rules:
- Output exactly 10 tweets
- Each tweet ≤ 280 characters including thread number
- Number each tweet as "1/10", "2/10", ... "10/10" at the START
- Tweet 1: Strong hook that stops scrolling
- Tweets 2-9: Core insights from the podcast
- Tweet 10: Memorable conclusion or CTA
- Tone: Conversational, authentic, never robotic
- Capture the speaker's voice

User: Transform this podcast transcript into a 10-tweet thread:
[transcript]
```

---

## 9. Open Issues / Blockers

| Issue | Owner | Status |
|-------|-------|--------|
| MiniMax API key returns 1004 login fail | Rich | 🔴 BLOCKED |
| Resend domain verification pending | Troy | 🟡 Waiting |
| Stripe integration not started | Pierce | ⬜ Ready to start |
| Supabase schema not created | Pierce | ⬜ Ready to start |

---

## 10. Time Estimate

| Task | Estimate |
|------|----------|
| Supabase schema + auth | 1 day |
| Stripe subscription flow | 1 day |
| /api/upload + /api/generate wiring | 1 day |
| Dashboard UI | 1.5 days |
| /generate page + UX | 1.5 days |
| Prompt tuning (after key fix) | 1 day |
| **Total** | **7 days (realistic)** |

> ⚠️ This assumes MiniMax key is resolved. Currently blocked.

---

## 11. What Pierce Can Start Now

Even without the MiniMax key fixed, Pierce can build:

1. **Supabase schema + migrations** — set up tables and RLS policies
2. **Stripe integration skeleton** — checkout flow, webhook handlers (use Stripe test mode)
3. **Dashboard UI** — generation history, upgrade buttons
4. **/generate page UI** — dropzone, processing states, output display (mock data is fine for now)
5. **Auth flow** — Supabase auth with magic link

**Do NOT try to fix the MiniMax key. That's on Rich.**

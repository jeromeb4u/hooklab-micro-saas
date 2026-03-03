# HookLab Micro-SaaS

HookLab is a micro-SaaS MVP for creators and automation operators to generate high-converting social media hooks instantly.

## Niche Chosen
**Creators + automation agencies** who need repeatable short-form/video opening lines to improve retention and CTR.

Why this monetizes fast:
- Pain is immediate and recurring (every post needs hooks)
- Audience is used to paying for templates/tools
- Easy upsell path into premium packs, scheduling integrations, team features

## MVP Features
- Next.js + TypeScript app with clean dark UI
- Free instant tool:
  - Input topic + audience
  - Generates 4 hooks with score, reason, CTA
  - Uses **NVIDIA NIM (LLM)** when `NVIDIA_API_KEY` is present
  - Falls back to local template engine when key is missing/error
- Pricing section with clear CTA
- Waitlist lead capture (`/api/lead`) storing leads in `data/leads.json` locally
  - On read-only runtimes (like Vercel), API degrades gracefully without 500s

## Run Locally
```bash
npm install
npm run dev
```

Optional env for AI mode:
```bash
NVIDIA_API_KEY=your_key_here
NVIDIA_MODEL=meta/llama-3.1-8b-instruct
NVIDIA_RPM_LIMIT=20
```

Rate-limit handling implemented:
- Local request budget (default 20 req/min, configurable)
- Retry with backoff on `429` / `5xx`
- Honors `retry-after` header when present
- Automatic fallback to template engine if AI path is throttled/unavailable

## Monetization Strategy
1. **Freemium front door**
   - Free limited generations to prove value
   - Soft paywall on advanced packs and exports

2. **Two-tier subscription**
   - Starter ($19/mo): capped generations + niche packs
   - Pro ($49/mo): unlimited + advanced utilities (calendar export, team workspace)

3. **High-margin add-ons**
   - Done-for-you niche hook packs ($29-$99 one-time)
   - Agency white-label mode for automation consultants

## Next 3 Growth Steps
1. **Ship Stripe checkout + auth**
   - Convert pricing section into paid plans with trial
2. **Add “Remix 10 variations” + A/B labels**
   - Increase stickiness and session depth
3. **Distribute with creator channels**
   - Daily “hook teardown” content on X/LinkedIn/YouTube Shorts with CTA to HookLab

## Tech
- Next.js (App Router)
- TypeScript
- Tailwind CSS


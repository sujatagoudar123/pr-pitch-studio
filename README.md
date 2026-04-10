# PitchStudio — AI PR Pitch Generator

AI-powered tool for PR professionals. Generate hyper-personalized journalist pitches, score them before sending, and get actionable improvements. Built with React, Claude API, and deployed on Vercel.

---

## Features

- **Dual tone generation** — Professional and Conversational variants generated in parallel with streaming
- **Pitch scorer** — AI scores your pitch on 5 dimensions (subject line, hook, relevance, clarity, CTA)
- **Full input validation** — Zod schema validates journalist name, work email (blocks personal emails), beat, and press release length before any API call
- **Suggested improvements** — Better subject lines and opening hooks when score is low
- **Copy to clipboard** — One-click copy of any pitch variant
- **Responsive** — Works on mobile and desktop

---

## Local Development

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env.local
```
Edit `.env.local` and add your Anthropic API key:
```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

### 3. Run the dev server + API
You need two terminals:

**Terminal 1 — Vite frontend:**
```bash
npm run dev
```

**Terminal 2 — Vercel dev (runs API routes locally):**
```bash
npx vercel dev --listen 3001
```

Or use Vercel CLI dev server for everything:
```bash
npx vercel dev
```

---

## Deploy to Vercel

### One-time setup

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. In **Project Settings → Environment Variables**, add:
   ```
   ANTHROPIC_API_KEY = sk-ant-your-key-here
   ```
4. Click **Deploy**

That's it. Vercel automatically detects Vite and deploys the API routes from `/api/`.

### Re-deploy after changes
```bash
git add . && git commit -m "update" && git push
```
Vercel auto-deploys on every push to main.

---

## Project Structure

```
pr-pitch-studio/
├── api/
│   ├── generate.js       # Edge function: streams pitch from Claude API
│   └── score.js          # Edge function: scores pitch, returns JSON
├── src/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── PitchForm.jsx  # Form with Zod validation
│   │   ├── PitchOutput.jsx # Tabbed output with streaming display
│   │   └── ScorePanel.jsx # Score visualization
│   ├── lib/
│   │   ├── api.js         # API client (fetch wrappers)
│   │   └── validation.js  # Zod schemas + helpers
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── vite.config.js
├── vercel.json
└── package.json
```

---

## Validation Rules

| Field | Rules |
|---|---|
| Journalist name | 2–80 chars, letters/spaces/hyphens only, must be full name |
| Work email | Valid email format, blocks gmail/yahoo/hotmail/outlook |
| Outlet | 2–80 chars |
| Beat | 5–200 chars, blocks junk values (test, n/a, etc.) |
| Press release | Min 150 chars, min 30 words |

Validation runs client-side (Zod) before any API call. Errors show inline in real-time on blur.

---

## API Routes

### POST /api/generate
Streams a pitch email from Claude.

**Body:**
```json
{
  "pressRelease": "...",
  "journalistName": "Sarah Chen",
  "journalistBeat": "AI startups, enterprise SaaS",
  "outlet": "TechCrunch",
  "tone": "professional" | "conversational"
}
```
**Response:** `text/plain` stream

### POST /api/score
Returns a JSON pitch score.

**Body:**
```json
{
  "pitch": "...",
  "journalistBeat": "...",
  "outlet": "..."
}
```
**Response:**
```json
{
  "overallScore": 7,
  "dimensions": { ... },
  "topStrength": "...",
  "topWeakness": "...",
  "improvedSubjectLine": "...",
  "improvedOpening": "...",
  "verdict": "Needs Work"
}
```

---

## Demo Script (7 minutes)

1. **0:00–1:00** — "You write 30+ pitches a week. Average response rate is 3.4%. This tool helps every pitch land harder."
2. **1:00–3:00** — Paste a real press release. Fill in journalist details. Click Generate. Show streaming.
3. **3:00–4:30** — Click "Score this pitch." Walk through the dimension bars and verdict.
4. **4:30–5:30** — Demonstrate validation: type a Gmail address, leave beat empty — show red errors. Fix and proceed.
5. **5:30–7:00** — Switch to Conversational tab. Show A/B comparison. Share the live Vercel URL.

---

Built by AlphaMetricX DevOps — powered by Claude Sonnet API

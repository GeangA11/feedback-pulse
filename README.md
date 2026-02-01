# Feedback Pulse

AI-powered product feedback analytics tool built on Cloudflare.

## What It Does

Collects product feedback from multiple channels (GitHub, Discord, Support, Twitter), analyses it automatically using AI, and surfaces insights through a real-time dashboard.

- **Sentiment detection** — positive, neutral, or negative
- **Theme classification** — Bug, Feature Request, Performance, Documentation, and more
- **Urgency scoring** — 1 (low) to 5 (critical/blocking)
- **AI-generated summaries** — one-line takeaway for each piece of feedback

## Tech Stack

| Product | Role |
|---|---|
| Cloudflare Workers | Hosts the app, handles API routes |
| D1 Database | Stores feedback and AI results (SQLite) |
| Workers AI (Llama 3.1) | Analyses feedback text |

## How to Run Locally

```bash
npm install
npm run dev
```

Open http://localhost:8787

## How to Deploy

```bash
npx wrangler deploy
```
## Live Demo

https://cloudflare-pm-feedback.geangosalexandru11.workers.dev/

## Live Demo

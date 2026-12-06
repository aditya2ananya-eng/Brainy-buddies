# Brainy Buddies – Learn. Play. Grow!

A kids learning website (KG–Class 12): AI Learning Room, Quiz Arena, Daily Challenge, Smart Exam Preparation and more.

- Public site (no AI): https://aditya2ananya-eng.github.io/Brainy-buddies/
- Full site with AI: deploy this repository on Vercel (see below).

## Turning on the AI (Vercel)
1. Create an Anthropic API key at console.anthropic.com (set a monthly spend limit there).
2. On vercel.com, import this repository.
3. In Project → Settings → Environment Variables add `ANTHROPIC_API_KEY` with your key, then Deploy.

The key is used only by the server function `api/ai.js`. It is never sent to the browser and must never be committed to this repository.

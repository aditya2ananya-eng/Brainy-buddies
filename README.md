# Brainy Buddies – Learn. Play. Grow!

A kids learning website (KG–Class 12): AI Learning Room, Quiz Arena, Daily Challenge, Smart Exam Preparation and more.

- Public site (no AI): https://aditya2ananya-eng.github.io/Brainy-buddies/
- Full site with AI: deploy this repository on Vercel (see below).

## Free AI teacher (default, no cost)
On the public site the AI teacher runs **inside each visitor's browser** using a small open-source model
(Qwen2.5-1.5B-Instruct via WebLLM). No API key, no server cost, and children's questions stay on their device.
Needs a device with WebGPU (recent Chrome/Edge); first use downloads about 1 GB, then it is cached.
It is small, so it can make mistakes and works best in English. Photos are read for free in the browser with Tesseract OCR (printed text; English, Malayalam, Hindi, Tamil).

## Optional: stronger paid AI (Vercel)
1. Create an Anthropic API key at console.anthropic.com (set a monthly spend limit there).
2. On vercel.com, import this repository.
3. In Project → Settings → Environment Variables add `ANTHROPIC_API_KEY` with your key, then Deploy.

The key is used only by the server function `api/ai.js`. It is never sent to the browser and must never be committed to this repository.

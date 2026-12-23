# Deploy the Real LLM Backend for Rukesh AI (Free, ~3 min)

GitHub Pages only serves static files, so API keys **must never** be placed in `chatbot.js` or committed to Git. This Cloudflare Worker keeps your LLM key encrypted in Cloudflare's secret store and proxies chat requests securely from `https://rukeshathikari28.github.io`.

## 1. Get a free API key (pick one)
- **Groq (recommended, ultra-fast):** [https://console.groq.com/keys](https://console.groq.com/keys)
- **Google Gemini:** [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey)

## 2. Deploy the Worker
From your terminal:

```powershell
cd C:\Users\ar260778\Downloads\RukeshAthikari28.github.io\worker
npx wrangler login
npx wrangler secret put GROQ_API_KEY
# (or: npx wrangler secret put GEMINI_API_KEY)
npx wrangler deploy
```

Wrangler will print your live Worker URL, e.g.:
`https://rukesh-ai-proxy.<your-subdomain>.workers.dev`

## 3. Connect the portfolio to your Worker
Open `chatbot.js` at the root of the repo and paste your Worker URL into:

```js
const CHAT_API_URL = 'https://rukesh-ai-proxy.<your-subdomain>.workers.dev';
```

Commit & push to `main`. Once deployed, **Rukesh AI** automatically switches to **Live AI** mode with full multi-turn conversation memory — and gracefully falls back to instant local portfolio answers if the API is ever offline or rate-limited.

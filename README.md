# HireFlow Nexus — MVP

Compliance-first hiring for regulated employers. Auto-maps the correct regulatory
check-set per role across health, social care, and education; verifies checks; and
self-maintains the ruleset when regulations change. **Demonstrator on sample data.**

Stack: Vite + React + Tailwind. Optional live AI via a Vercel serverless function.

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173
```

## Put it on GitHub
```bash
git init
git add .
git commit -m "HireFlow Nexus MVP"
git branch -M main
# create an empty repo on github.com first, then:
git remote add origin https://github.com/<you>/hireflow-nexus-mvp.git
git push -u origin main
```
(Or, with the GitHub CLI: `gh repo create hireflow-nexus-mvp --public --source=. --push`.)

## Deploy to Vercel
1. Go to vercel.com → New Project → import the GitHub repo.
2. Vercel auto-detects Vite (build `npm run build`, output `dist`). Click Deploy.

That's it — it will run immediately. The AI recommendation uses a built-in
rules-based summary until you enable live AI.

### Optional: enable live AI
In Vercel → Project → Settings → Environment Variables, add:
- `ANTHROPIC_API_KEY` = your Anthropic API key
- `ANTHROPIC_MODEL` (optional) = a model your key can use

Redeploy. The `/api/analyze` function then returns live analysis; without the key
the app falls back to the built-in engine, so it never breaks.

## Honest note
This is a working demonstrator on sample data. It shows the workflow and the
cross-sector compliance engine concept; it is not wired to live DBS/register
integrations and does not use real candidate data.

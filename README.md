# Fitness & Nutrition Tracker (client)

This project is a small React + Vite app located in the `client/` folder.

Quick start (local)

1. Open a terminal and go to the client folder:

```bash
cd /Users/mmourice/Monous/Fitness-Tracker-App/fitness-nutrition-tracker/client
```

2. Install dependencies and run the dev server:

```bash
npm install
npm run dev
```

Open the URL printed by Vite (likely http://localhost:5173 or http://localhost:5174).

Build (production)

```bash
npm run build
# Preview the production build locally
npm run preview
```

Publish (easiest option — Vercel)

1. Push this repository to GitHub if you haven't already (see commands below).
2. Create a free account on https://vercel.com and connect your GitHub account.
3. Import the repository and when asked, set the Root Directory to `client`.
   - Build command: `npm run build`
   - Output directory: `dist`
4. Deploy — Vercel will build and publish the site and give you a public URL.

Git commands to push (example)

From the project root (or the repository root you want to push):

```bash
git init
git add .
git commit -m "Initial commit: fitness tracker"
# create a repo on GitHub via web or use GitHub CLI and then add the remote
git remote add origin git@github.com:YOUR_USERNAME/YOUR_REPO.git
git branch -M main
git push -u origin main
```

If you prefer GitHub Pages, Netlify or GitHub Actions I can prepare the deploy scripts for you — but Vercel is the simplest path for a Vite React app.

If you want, tell me your GitHub username and repo name and I will:
- add a small `client/package.json` `gh-pages` deploy script OR
- prepare a GitHub Actions workflow for automatic deploys

Troubleshooting

- If `npm run dev` doesn't start, make sure you run it from the `client` folder (not the repo root).
- If Vite reports a different port (e.g. 5174) open that port in the browser.
- Share any errors from the terminal and I will help fix them.

Want me to do the push and deploy files for you? Tell me your GitHub username and repo name and which host you prefer (Vercel recommended). I can't push to your GitHub for you without your credentials, but I will prepare everything and give the exact commands you need to run.

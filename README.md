# Prune landing page

The static page served at <https://prune-agents.vercel.app>. No build step: plain HTML and CSS.

Prune itself, an open-source tool that finds the agents in a multi-agent AI system that add
nothing, lives at <https://github.com/Vijayesvar/prune>.

The Vercel project `prune-agents` is connected to this repository. Every push to `main` deploys
to production, and other branches get preview URLs. Security headers are set in `vercel.json`.

Preview locally:

```bash
python -m http.server 4173
```

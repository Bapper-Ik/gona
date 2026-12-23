# Gona pilot architecture

Amplify Gen 3 serves the Next.js static export from `out/`. The App Router layout shares a React context across the overview (`/`), `/farms/`, `/map/`, `/markets/` and `/planner/`. The TypeScript calculation module runs locally. `gona:farms:v1` stores the active ID, named profiles and a personal plan imported from `gona:season:v1` on first use; legacy `atn:farms:v1` / `atn:season:v1` values are read as a fallback and rewritten on the next save. Drafts are keyed by profile ID in memory. Farm location is separate from the planner's state reference. Saving a plan or profile writes to this browser only; anyone using that browser profile can access it.

Form inputs are hectares, cash and protected reserve in naira, and crop-specific costs per hectare, saleable kilograms per hectare, gross bag quote, weighed kg per bag and selling deductions per kg. Keep base and stressed outputs separate. Enumerate quarter-land splits, not prescribed acreage. See [cash conventions](../research/07-economic-modelling.md). Round display currency to naira; round break-even offers up. Treat unknowns as invalid, not zero.

The browser carries derived price ratios and state references, not survey files. Giwa tests use `research/giwa.csv`. Additional markets and state yields are compiled by `research/regional.py`; audited cost pairs are transcribed in `src/model.ts`. `src/market.ts` derives cross-market comparisons, summaries and cost-shock rows so replay buttons and charts share one source. See [regional provenance](../research/11-rice-and-soya-nigeria.md). State selection never overwrites inputs. Four quarter-plot units across one to four selected crops yield 1, 5, 15 or 35 allocations. Saved records without crop selection retain maize and cowpea.

## Build record · 23 December 2026

Used the installed `aws-amplify` v3 skill and its Gen 3 getting-started, core-app, troubleshooting and deployment references. Verified installation via `aws agent-toolkit list-installed-skills --query "skills[?name=='aws-amplify']"`. Relevant output (home directory abbreviated):

```json
{
  "agent": "Universal (Codex, Devin, Gemini CLI, OpenCode, Windsurf)",
  "name": "aws-amplify",
  "path": "~/.agents/skills/aws-amplify/SKILL.md"
}
```

Checked `aws amplifygen3 app list` and `app get --app atn-season-planner` before `aws amplifygen3 create --name atn-season-planner --yes`. The app runs Next.js static export (`output: 'export'`, `trailingSlash: true`) to `out/`; `amplify.jsonc` uses `npm ci`, `npm run build` and `output_directory: out`. The app-level build setting was aligned to `out` with `aws amplifygen3 app edit --output-dir out`. The first deployment hit EMFILE. Direct Lucide imports and bounded Rollup concurrency reduced transformed modules from 1,649 to 19. Local build passed with 128 file descriptors.

Subsequent `aws amplifygen3 deploy --prebuilt out` runs succeeded. On 23 Dec 2026 at 15:47 +01:00, `aws amplifygen3 deploy --prebuilt out --env production` created manual production deployment `ilcf58emx3` (`SUCCEEDED`) at [https://atn-season-planner.amplify.app](https://atn-season-planner.amplify.app).

The product was then renamed **Gona** and the repository renamed to [github.com/Bapper-Ik/gona](https://github.com/Bapper-Ik/gona). The cloud app intentionally keeps the legacy resource name `atn-season-planner` and its URL. Amplify was connected to the renamed repository with `aws amplifygen3 app edit --app atn-season-planner --git https://github.com/Bapper-Ik/gona --git-branch main`, enabling production deploy-on-push for `main` (and preview for other branches/PRs). Pushing commit `3559558` automatically built production deployment `1a77dsyt0b` (`SUCCEEDED`) from `GitSource`, serving [https://atn-season-planner.amplify.app](https://atn-season-planner.amplify.app) with `<title>Overview · Gona</title>`. The active preview deployment remains `buc3twxtnm` (created 13:35 +01:00, `SUCCEEDED`) at [https://preview-5vm5--atn-season-planner.amplify.app](https://preview-5vm5--atn-season-planner.amplify.app). `/`, `/planner/`, `/recommendations/`, `/farms/`, `/map/` and `/markets/` returned HTTP 200 on production. In-browser check: a ₦100,000 protected reserve raised the default stress gap from ₦120,000 to ₦220,000.

The market intelligence release (`f9b98b4`, commit “Complete market intelligence comparisons and cost shocks”) added cross-market comparisons for 129 paired price observations, rice and soya cost-shock replays for eight states, and coverage notes. Amplify pushed deployment `xnmpapqia0` (`SUCCEEDED`, created 17:03 +01:00) to production; all six routes returned HTTP 200, and browser checks confirmed market selection updates summaries and both price and cost replay buttons open the planner with the matching scenario. `npm test` passes 13 cases, including market coverage, summaries and audited cost pairs.

The app runs on the Amplify Basic plan. AWS's pricing page checked on 23 Dec 2026 lists Basic at $0/month with 25 apps, 2 environments per app, 5 vCPU-hours compute (shared with builds), 400 GB-hours memory, 100 GB data transfer and 1M CDN requests; Basic resources pause at allowance instead of billing overages. Gona has no backend, database, auth or server rendering. Agent Toolkit installation and build evidence: [Agent Toolkit proof](../submission/agent-toolkit-proof.md).

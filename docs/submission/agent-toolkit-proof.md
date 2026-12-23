# AWS Agent Toolkit proof

This file records the Agent Toolkit installation and how Gona used the `aws-amplify` skill. Captured on **23 December 2026** during the build window.

## 1. Installed skill

Command run in the project environment:

```sh
aws agent-toolkit list-installed-skills --query "skills[?name=='aws-amplify']" --output json
```

Output (the same skill is linked for several agent hosts):

```json
[
  {
    "agent": "Universal (Codex, Devin, Gemini CLI, OpenCode, Windsurf)",
    "name": "aws-amplify",
    "path": "~/.agents/skills/aws-amplify/SKILL.md"
  },
  {
    "agent": "Claude Code",
    "name": "aws-amplify",
    "path": "~/.claude/skills/aws-amplify/SKILL.md"
  },
  {
    "agent": "Kiro",
    "name": "aws-amplify",
    "path": "~/.kiro/skills/aws-amplify/SKILL.md"
  }
]
```

The CLI reports `aws-cli/2.43.7`; the installed skill's `SKILL.md` has `name: aws-amplify` and `version: 3`, covering Amplify Gen 3 (`amplify.jsonc`, `aws amplifygen3`) and Gen 2.

## 2. Skill references followed during the build

The skill's Gen 3 references drove the app setup, build troubleshooting and deploy path:

- **Getting started / core app:** create the Amplify Gen 3 app from the project directory instead of an older Gen 1/Gen 2 workflow.
- **Troubleshooting:** resolve the first build's `EMFILE` failure by using direct Lucide imports and bounded Rollup concurrency, reducing transformed modules from 1,649 to 19; the local static build then passed.
- **Deployment:** use `amplify.jsonc` and the Gen 3 static-export flow (`npm ci`, `npm run build`, output `out/`), then deploy the prebuilt static export with `aws amplifygen3 deploy --prebuilt out`.
- **Pricing/free tier:** the skill notes Amplify Gen 3 is free on the Basic plan; AWS's pricing page checked on 23 Dec 2026 lists Basic at $0/month with 25 apps, 2 environments per app, 5 vCPU-hours compute, 400 GB-hours memory, 100 GB data transfer and 1M requests.

## 3. Cloud and repository evidence

| Check | Result |
|---|---|
| `aws amplifygen3 app list` | One app: `atn-season-planner` (cloud resource name retained after the product was renamed Gona), ARN `arn:aws:amplifygen3:eu-north-1:847169883901:app/atn-season-planner`, created 2026-12-23T11:21:16+01:00 |
| `aws amplifygen3 app get --app atn-season-planner` | `Repository: https://github.com/Bapper-Ik/gona`, `Branch: main`, `InstallCommand: npm ci`, `BuildCommand: npm run build`, `OutputDirectory: out`, firewall secured by default, environments `preview` and `production` |
| Deploy-on-push evidence (`aws amplifygen3 deployment list --app atn-season-planner`) | Production: deployment `1a77dsyt0b`, source `GitSource` commit `3559558` (`Rename product to Gona and migrate browser storage keys`), status `SUCCEEDED`, created 2026-12-23T15:57:24+01:00, **https://atn-season-planner.amplify.app**. Preview: `buc3twxtnm`, status `SUCCEEDED`, active `true`, created 2026-12-23T13:35:55+01:00, https://preview-5vm5--atn-season-planner.amplify.app |
| Deploy-on-push check | `env get --env production` shows `SourceConfig.GitSource.BranchMatchPatterns: ["main"]`, `DeploymentTriggerEvents: ["PUSH"]`; pushing to `main` produced deployment `1a77dsyt0b`, and the later market-intelligence commit `f9b98b4` produced `xnmpapqia0` (`SUCCEEDED`, created 17:03 +01:00) |
| Live routes checked | `/`, `/planner/`, `/recommendations/`, `/farms/`, `/map/`, `/markets/` all returned HTTP 200 on production |
| `amplify.jsonc` in repository | `deploy.install: npm ci`, `deploy.build: npm run build`, `deploy.output_directory: out` |
| Source code | [github.com/Bapper-Ik/gona](https://github.com/Bapper-Ik/gona) |

Build record and troubleshooting detail: [docs/architecture/system-design.md](../architecture/system-design.md#build-record--23-december-2026).

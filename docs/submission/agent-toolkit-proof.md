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
- **Deployment:** use `amplify.jsonc` and the Gen 3 flow. The initial release used the static-export path (`npm ci`, `npm run build`, output `out/`, `aws amplifygen3 deploy --prebuilt out`); the assistant release follows the skill's Next.js SSR adapter path, building `npx @aws-amplifygen3/adapter-nextjs` into `.amplify/` with `amplify.jsonc` and app-level build config aligned.
- **AWS integration (Bedrock):** follow the skill's `integration-aws.md` guidance: confirm the account can invoke the model (verified with `aws bedrock-runtime converse` in `eu-north-1`), create the managed `bedrock` integration (`gona_ai`), connect it to environments so Amplify injects the server-side region/model variables and scopes the environment role, then call it from server code with `@ai-sdk/amazon-bedrock` and `fromNodeProviderChain()`. Repo changes only take runtime effect in the environment after deployment.
- **Pricing/free tier:** the skill notes Amplify Gen 3 is free on the Basic plan; AWS's pricing page checked on 23 Dec 2026 lists Basic at $0/month with 25 apps, 2 environments per app, 5 vCPU-hours compute, 400 GB-hours memory, 100 GB data transfer and 1M requests. Bedrock model tokens are billed separately and disclosed in the cost section.

## 3. Cloud and repository evidence

| Check | Result |
|---|---|
| `aws amplifygen3 app list` | One app: `atn-season-planner` (cloud resource name retained after the product was renamed Gona), ARN `arn:aws:amplifygen3:eu-north-1:847169883901:app/atn-season-planner`, created 2026-12-23T11:21:16+01:00 |
| `aws amplifygen3 app get --app atn-season-planner` | `Repository: https://github.com/Bapper-Ik/gona`, production branch `main`, `InstallCommand: npm ci`, `BuildCommand: npx @aws-amplifygen3/adapter-nextjs`, `OutputDirectory: .amplify`, firewall secured by default, environments `preview` and `production`. Aligned from the earlier static config with `aws amplifygen3 app edit --install-command "npm ci" --build-command "npx @aws-amplifygen3/adapter-nextjs" --output-dir .amplify`. |
| Deploy-on-push evidence (`aws amplifygen3 deployment list --app atn-season-planner`) | Production deploy-on-push history spans `1a77dsyt0b` (commit `3559558`), `xnmpapqia0` (commit `f9b98b4`, market intelligence, created 17:03 +01:00) and `2fklso1hq4` (commit `77a66f2`, created 2026-12-23T17:05:52+01:00), all `SUCCEEDED` from `GitSource`. Preview environment established at https://preview-5vm5--atn-season-planner.amplify.app with prior active deployment `buc3twxtnm`. The assistant release is pushed next and its deployment id recorded after verification. |
| AWS integration (`aws amplifygen3 integration get --name gona_ai`) | `IntegrationTypeId: aws:bedrock:model`, ARN `arn:aws:amplifygen3:eu-north-1:847169883901:integration-configuration/gona_ai`, `ResourceConfiguration.Bedrock: {"RegionName":"eu-north-1","ModelId":"eu.amazon.nova-micro-v1:0"}`, created 2026-12-23T17:16:34+01:00, connections to `production` and `preview`, injected `BEDROCK_REGION=eu-north-1` and `BEDROCK_MODEL_ID=eu.amazon.nova-micro-v1:0` |
| Deploy-on-push check | `env get --env production` shows `SourceConfig.GitSource.BranchMatchPatterns: ["main"]`, `DeploymentTriggerEvents: ["PUSH"]`; pushing to `main` produced deployment `1a77dsyt0b`, later market-intelligence commit `f9b98b4` produced `xnmpapqia0` (`SUCCEEDED`, created 17:03 +01:00), and `77a66f2` produced `2fklso1hq4` (`SUCCEEDED`, created 17:05:52 +01:00) |
| Live routes before assistant release | `/`, `/planner/`, `/recommendations/`, `/farms/`, `/map/`, `/markets/` all returned HTTP 200 on production |
| `amplify.jsonc` in repository | `deploy.install: npm ci`, `deploy.build: npx @aws-amplifygen3/adapter-nextjs`, `deploy.output_directory: .amplify` |
| Source code | [github.com/Bapper-Ik/gona](https://github.com/Bapper-Ik/gona) |

Build record and troubleshooting detail: [docs/architecture/system-design.md](../architecture/system-design.md#build-record--23-december-2026).

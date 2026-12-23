# Amplify your Ideas — submission audit

Competition: **Amplify your Ideas** (AWS Builder Center)  
Submission window: **7 Dec 2026, 5:00 PM PST – 15 Jan 2027, 11:59 PM PST** (16 Jan 2027, 8:59 AM WAT).  
Audited: **23 December 2026** against the [official terms](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas?tab=rules) and [about page](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas).

## Hard submission requirements

| Requirement | What the rules require | Status | Evidence / remaining action |
|---|---|---|---|
| **1. Agent Toolkit** | Install the AWS Agent Toolkit with the AWS Amplify skill and use it to build the app. Proof required. | ✅ In repo | Skill installed and used; command output, build record and cloud evidence in [`agent-toolkit-proof.md`](agent-toolkit-proof.md). Submission answer must mention proof link. |
| **2. Amplify deployment** | Deploy on AWS Amplify, built on the Amplify free tier. | ✅ Live on production + preview | Cloud app `atn-season-planner` in `eu-north-1`, connected to `github.com/Bapper-Ik/gona` branch `main` for deploy-on-push; assistant release commit `f83827c` auto-built production deployment `z2bkorlrla` (`SUCCEEDED`, created 23 Dec 2026 20:17:17 +01:00); builds with the Amplify Next.js adapter (`npx @aws-amplifygen3/adapter-nextjs` → `.amplify/`) and Bedrock integration `gona_ai`. AWS Amplify Basic plan is $0/month within allowance; Bedrock tokens billed separately. |
| **3. Live public URL** | Working app anyone can reach at a public URL during judging; ship gate fails if not live. | ✅ Live | Production: <https://atn-season-planner.amplify.app> (branded Gona). `/`, `/planner/`, `/farms/`, `/recommendations/`, `/map/`, `/markets/` and `/assistant/` return HTTP 200; `POST /api/assistant/` returned a grounded `bedrock` answer, refused an injection/forecast prompt and rejected cross-origin with 403. Keep app/account active through judging (final winners announced week of 22 Feb 2027). |
| **4. GitHub repo** | Public GitHub repo containing application code and a README; approved OSI Open Source License. | ✅ Public | MIT [`LICENSE`](../../LICENSE) and judge-ready [`README.md`](../../README.md) published at <https://github.com/Bapper-Ik/gona>. Repo is public, default branch `main`. |
| **5. Demo video** | Under 3 minutes; public on YouTube, Vimeo, Facebook Video or Youku; verbal mention of the Competition; `#AWSAmplifyCompetition` at the beginning of the description; no unlicensed third-party trademarks, music or material. | 🟡 Script ready; user must record/upload | Follow [`demo-video-script.md`](demo-video-script.md). Record voiceover, upload publicly, paste URL into README/article/Builder Center. |
| **6. Builder Center article** | At least 500 words, published on AWS Builder Center, covering (a) overview/why it matters/problem, (b) “aha” moment, (c) builder tip or resource, (d) lessons/would do differently, (e) running cost, (f) designated category, (g) links to live app, repo and demo video. | 🟡 Draft ready; user must publish | Use [`builder-center-article.md`](builder-center-article.md) (check word count). Replace `[DEMO_VIDEO_URL]`, publish on Builder Center, copy public article URL into submission. |
| **7. Category tag** | Choose exactly one of five categories and tag the project in Builder Center with the matching hash tag. Article must designate the category. | 🟡 Designate in Builder Center | Recommended and currently used in draft assets: **`#commercial-potential`** (farm-business financial planning tool; avoids unproven social-impact claims). Alternative: `#social-good` only if you have real field evidence of measurable benefit for underserved growers; if changed, update the tag, README, article and video together. |
| **8. Original work** | Original application not previously published. | ✅ Met | Built 23 Dec 2026 for this competition from the Gona research and code in this repo. First publish = current repo and live app. |
| **9. Article link fields** | Article must include links to live app, code repo and demo video. | 🟡 In draft | Live app and repo placeholders resolved; demo video placeholder remains until uploaded. |

## Ship gate

| Check | Status | Action |
|---|---|---|
| Live on AWS Amplify and reachable at public URL during evaluation | ✅ | Keep AWS account/Amplify app active; do not delete preview env or rotate deployment; verify URL before 15 Jan deadline and during judging. |
| Includes article, code repository and demo video | 🟡 | Complete rows 4–6 above before submitting; the ship gate is pass/fail with no exceptions. |
| Accessible to AI scoring and human judges | ✅ Live app static, no login/captcha | Repo must be public; article and video must be public. Avoid region blocks, paywalls or login walls. |

## Video-specific rules (effective 2026)

- Length **less than 3 minutes**; target 2:30–2:45. Judges need not watch beyond 3:00.
- **Verbal mention** of the AWS Amplify your Ideas Competition (script line included).
- Video **description must begin with** `#AWSAmplifyCompetition` (first characters, not at the end).
- Upload publicly to **YouTube, Vimeo, Facebook Video or Youku**; link from Builder Center.
- No third-party trademarks, copyrighted music or other material without permission. Use no background music, or only your own/licensed audio; show only the Gona app, not unrelated branded sites.

## Deadline and eligibility

| Item | Detail |
|---|---|
| Submission deadline | **15 Jan 2027, 11:59 PM PST** = 16 Jan 2027, 8:59 AM WAT. Submit a day early; late submissions are disqualified. |
| Eligibility | 18+, Builder Center profile, not in an excluded country (Nigeria is not listed), not an Amazon/AWS employee or immediate family member. One entry per person/team; teams up to 5 with one prize. |
| Judging dates | Gate 1 week of 18 Jan; Gate 2 week of 25 Jan; finalist revisions week of 1 Feb; Gate 3 week of 8 Feb; winners week of 22 Feb 2027. |
| Originality | New work; do not reuse a previously published app. |
| Cost disclosure | Amplify Basic: $0/month within allowance as of 23 Dec 2026 (no database; Node.js route via adapter uses included compute). Amazon Bedrock Nova Micro `eu-north-1` is billed per token: $0.00004/1K input and $0.00016/1K output, output capped at 300 tokens; typical answer well under $0.001. Rate limits and local fallback reduce abuse; set an AWS Budgets alert if sharing widely. Optional Amplify Pro $20/month. See README cost section and pricing sources. |

## Optional improvements before submission

- [x] **Production environment + push deploys:** Amplify production tracks `main` on `github.com/Bapper-Ik/gona`, deploy-on-push enabled; pushes through the assistant release auto-build successful production deployments from <https://atn-season-planner.amplify.app> (branded Gona). All pages and `/api/assistant/` verified on production. Preview remains available at <https://preview-5vm5--atn-season-planner.amplify.app>.
- [ ] **Video and article URLs:** update README, `docs/submission/builder-center-article.md` and the Builder Center submission.
- [ ] **Field validation:** pilot script is in [`docs/research/02-problem-validation.md`](../research/02-problem-validation.md); no farmer interviews have been completed, so do not claim measured income gains.
- [ ] **Final check:** `npm ci`, `npm test`, `npm run typecheck`, `npx @aws-amplifygen3/adapter-nextjs`; verify every public link and assistant chat in an incognito window.

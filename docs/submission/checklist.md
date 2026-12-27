# Amplify your Ideas — submission audit

Competition: **Amplify your Ideas** (AWS Builder Center)  
Submission window: **7 Dec 2026, 5:00 PM PST – 15 Jan 2027, 11:59 PM PST** (16 Jan 2027, 8:59 AM WAT).  
Audited: **27 December 2026** against the [official terms](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas?tab=rules) and [about page](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas).

**Not ready to submit.** Deploy and verify the reviewed release before recording. Publish the video, replace `DEMO_VIDEO_URL` in the article and publish the article. In Builder Center, open **Your project**, supply the public links and proof, select **only** `#commercial-potential`, submit, and save confirmation. Check the links while signed out.

## Release gate · 27 December

- [ ] Publish the reviewed code and assets on `main` and verify the Amplify build. The public deployment currently serves seven pages; `/expenses/` and `/reports/` returned 404 in this audit.
- [ ] Check all nine pages on the deployed domain. Wait for **Ready offline**, disconnect, reopen a saved season and download a report. Reconnect and check the assistant source. Confirm a previous deployment's worker updates after closing all tabs.
- [ ] Test on a physical phone and ask a fluent Hausa speaker to review the financial terms. Check whether growers can distinguish cash available before sale from the projected margin.
- [ ] Verify the Amplify Basic plan, rights to the entry and public links before submitting.

## Builder Center project page

Use [the project copy](builder-center-project.md) for **Your project → Manage** and [the longer article](builder-center-article.md) for the standalone Builder Center post. Replace `DEMO_VIDEO_URL` and `ARTICLE_URL` before publishing. Copy the title, short description and project body into their respective fields without the drafting headings.

- **Repository:** https://github.com/Bapper-Ik/gona
- **Demo:** https://atn-season-planner.amplify.app/ — the live app, as used by the published examples reviewed. Include the public video separately in the body and any dedicated video field.
- **Cover:** [Gona illustrated banner](gona-cover.jpg) (1920 × 1080, JPEG). Alt text: “Gona — Season planning for Nigerian growers. A sunrise over rows of maize and a farming village.” Check the gallery crop before publishing.
- **Architecture:** Upload the [diagram PNG](../architecture/gona-architecture.png) under the AWS heading in both editors. Replace the relative Markdown image links with the uploaded image and use the draft alt text.
- **Category:** `#commercial-potential`. Optional technology tags: `#aws-amplify`, `#amazon-bedrock`.

## Evidence against judging criteria

| Criterion (25% each) | Evidence and next check |
|---|---|
| Technical innovation and originality | The same engine ranks up to 35 land splits and grounds the Bedrock assistant. Demonstrate why replaying a shock is more defensible than forecasting. Originality breaks a tie. |
| Craft and execution | Local production build: 33 passing tests, Amplify adapter build and no known npm vulnerabilities. Chrome checks covered nine pages at 320, 768 and 1280 px in English and Hausa, offline navigation, record migration, conflicting tabs, backup transfer and PDF export. Automated axe scans of the initial pages at 320 and 1280 px used WCAG 2 A/AA and 2.1 AA tags; these are not a full accessibility certification. |
| Usefulness and impact | The reserve example changes the funding gap by ₦100,000 without changing profit. Test whether growers can explain this distinction. No measured income or adoption claims. |
| Creativity and storytelling | Start with the gap, change one input live, show the trade-off and finish with an honest limit. Rehearse the timed script and verify the published video duration. |

## Hard submission requirements

| Requirement | What the rules require | Status | Evidence / remaining action |
|---|---|---|---|
| **1. Agent Toolkit** | Install the AWS Agent Toolkit with the AWS Amplify skill and use it to build the app. Proof required. | ✅ In repo | Skill installed and used; command output, build record and cloud evidence in [`agent-toolkit-proof.md`](agent-toolkit-proof.md). Submission answer must mention proof link. |
| **2. Amplify deployment** | Deploy on AWS Amplify, built on the Amplify free tier. | 🟡 Live; confirm plan evidence | Production `atn-season-planner` in `eu-north-1` builds from `main` with the Amplify Next.js adapter. Retain confirmation of Amplify Basic during the build from the console. The deployment status alone does not identify the subscription tier. Bedrock tokens are separate. |
| **3. Live public URL** | Working app anyone can reach at a public URL during judging; ship gate fails if not live. | ✅ Live | Production: <https://atn-season-planner.amplify.app> (branded Gona). `/`, `/planner/`, `/farms/`, `/recommendations/`, `/map/`, `/markets/` and `/assistant/` return HTTP 200; `POST /api/assistant/` returned a grounded `bedrock` answer, refused an injection/forecast prompt and rejected cross-origin with 403. Keep app/account active through judging (final winners announced week of 22 Feb 2027). |
| **4. GitHub repo** | Public GitHub repo containing application code and a README; approved OSI Open Source License. | ✅ Public | MIT [`LICENSE`](../../LICENSE) and judge-ready [`README.md`](../../README.md) published at <https://github.com/Bapper-Ik/gona>. Repo is public, default branch `main`. |
| **5. Demo video** | Under 3 minutes; public on YouTube, Vimeo, Facebook Video or Youku; verbal mention of the Competition; `#AWSAmplifyCompetition` at the beginning of the description; no unlicensed third-party trademarks, music or material. | 🟡 Script ready; user must record/upload | Follow [`demo-video-script.md`](demo-video-script.md). Record voiceover, upload publicly, paste URL into README/article/Builder Center. |
| **6. Builder Center article** | At least 500 words, published on AWS Builder Center, covering (a) overview/why it matters/problem, (b) “aha” moment, (c) builder tip or resource, (d) lessons/would do differently, (e) running cost, (f) designated category, (g) links to live app, repo and demo video. | 🟡 Draft ready; user must publish | Use [`builder-center-article.md`](builder-center-article.md). Replace `DEMO_VIDEO_URL`, publish on Builder Center, copy public article URL into submission. |
| **7. Category tag** | Choose exactly one of five categories and tag the project in Builder Center with the matching hash tag. Article must designate the category. | 🟡 Designate in Builder Center | **`#commercial-potential`** (farm-business financial planning tool). |
| **8. Original work** | Original application not previously published. | 🟡 Builder confirmation | First local commit and GitHub repo creation: 23 Dec 2026, within the window. Confirm no earlier publication and rights to submitted materials. |
| **9. Article link fields** | Article must include links to live app, code repo and demo video. | 🟡 In draft | Live app and repo placeholders resolved; demo video placeholder remains until uploaded. |

## Ship gate

| Check | Status | Action |
|---|---|---|
| Live on AWS Amplify and reachable at public URL during evaluation | ✅ | Keep AWS account/Amplify app active; do not delete preview env or rotate deployment; verify URL before 15 Jan deadline and during judging. |
| Includes article, code repository and demo video | 🟡 | Complete rows 4–6 above before submitting; the ship gate is pass/fail with no exceptions. |
| Accessible to AI scoring and human judges | ✅ Live app opens without login in a fresh browser | Repo must be public; article and video must be public. Avoid region blocks, paywalls or login walls. |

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
| Eligibility | Confirm age 18+, Builder Center profile, eligible residence (Nigeria is not excluded), and no Amazon, subsidiary or affiliate employment, immediate family or household exclusion. One entry per person/team; teams up to 5 with one prize. |
| Judging dates | Gate 1 week of 18 Jan; Gate 2 week of 25 Jan; finalist revisions week of 1 Feb; Gate 3 week of 8 Feb; winners week of 22 Feb 2027. |
| Originality | New work; do not reuse a previously published app. |
| Cost disclosure | Amplify Basic: $0/month within allowance. Bedrock is metered separately. Verify the current [cost assumptions](../../README.md#cost-to-run) and account plan before publishing. |

## Optional improvements before submission

- [x] **Production environment + push deploys:** Amplify production tracks `main` on `github.com/Bapper-Ik/gona`, deploy-on-push enabled; pushes through the assistant release auto-build successful production deployments from <https://atn-season-planner.amplify.app> (branded Gona). All pages and `/api/assistant/` verified on production. Preview remains available at <https://preview-5vm5--atn-season-planner.amplify.app>.
- [ ] **Video and article URLs:** update README, `docs/submission/builder-center-article.md` and the Builder Center submission.
- [ ] **Field validation:** pilot script is in [`docs/research/02-problem-validation.md`](../research/02-problem-validation.md); no farmer interviews have been completed, so do not claim measured income gains.
- [ ] **Final check:** `npm ci`, `npm test`, `npm run typecheck`, `npx @aws-amplifygen3/adapter-nextjs`; verify every public link and assistant chat in an incognito window.

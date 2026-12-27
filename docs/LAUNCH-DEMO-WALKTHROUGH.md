# Launch-demo walkthrough — local source preview

This is a copyable demo of the integrated public source preview. It does not
merge into `main`, deploy, open registration, or start a human study. All demo
identities and content are synthetic unless a source is explicitly identified.

## 1. Prepare the exact candidate

```sh
git clone https://github.com/Fonterwastaken/open-language-oss.git
cd open-language-oss
git checkout arena/685a5f08-open-language-oss
git rev-parse HEAD
npm ci
npm test
npm run benchmark:release-eval
npm run accept:clean
npm run tasks:audit:check
```

Record the printed commit and the CI run IDs on the integration PR. Historical
`be667cd` results do not certify a later merged tree.

## 2. Run the small learner demo

```sh
npm run demo
npm run science:check
npm run language:demo
```

Expected: the synthetic Mandarin fixture answers its practice prompts, the
science integrity checks pass, and the Spanish vertical slice produces a
structural route and contributor tasks. These are demonstrations, not a complete
course or efficacy result.

## 3. Open the read-only Lab

Terminal A:

```sh
npm run lab:serve
```

Terminal B:

```sh
curl -I http://127.0.0.1:4173/apps/lab-explorer/
curl -I http://127.0.0.1:4173/apps/lab-explorer/snapshot.json
curl -X POST http://127.0.0.1:4173/apps/lab-explorer/   # expected 405
```

Open the local Lab preview. Inspect six programs, task dependencies, corpus
provenance, verification statuses, and copyable onboarding. The activity list
is empty; there is no leaderboard or learner data. Stop the server with Ctrl-C.
This HTTP smoke test is not Chromium/WebKit acceptance.

## 4. Run the contributor lifecycle

Terminal A:

```sh
OL_LANGUAGE_TASKS=1 npm run contributor
```

Copy the three ephemeral synthetic tokens printed by the server. Terminal B:

```sh
OL_DEMO_AUTHOR_TOKEN=<author> \
OL_DEMO_REVIEWER_A_TOKEN=<reviewer-a> \
OL_DEMO_REVIEWER_B_TOKEN=<reviewer-b> \
npm run contributor:demo
```

Expected: claim → submit → reviewer-a → reviewer-b → `accepted`, with
`publication: "staged only"`. No curriculum is changed and no external person
participated. Stop the server with Ctrl-C. The tokens are local synthetic
credentials; never reuse them on a hosted service.

## 5. Close the demo safely

- Stop both local servers; no background service is required for the source
  preview.
- Do not enable public registration or deploy the hosted pilot from this demo.
- Native mobile is excluded and quarantined; see [MOBILE-EXCLUSION.md](MOBILE-EXCLUSION.md).
- For hosted owner actions and rollback, use [DEPLOYMENT-ROLLBACK.md](DEPLOYMENT-ROLLBACK.md).
- For the final release decision and exact tested commit, use
  [CAPABILITY-MATRIX.md](CAPABILITY-MATRIX.md) and PR #4.

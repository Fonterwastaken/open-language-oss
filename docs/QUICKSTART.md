# Quickstart — integrated public source preview

**Audience:** developers and contributors evaluating the canonical public
monorepo. This is a local/source preview, not a hosted learner launch. Native
mobile is excluded; see [MOBILE-EXCLUSION.md](MOBILE-EXCLUSION.md).

## Prerequisites

- Node.js **22+** and npm.
- No API key, account, private repository, or hosted service is needed for the
  local checks and synthetic demos.

## Install and run the deterministic gates

```sh
git clone https://github.com/Fonterwastaken/open-language-oss.git
cd open-language-oss
git checkout arena/685a5f08-open-language-oss
npm ci
npm test
npm run benchmark:release-eval
npm run accept:clean
npm run tasks:audit:check
```

`npm test` builds with TypeScript and runs the complete regression suite.
`accept:clean` exports the committed `HEAD` into a temporary directory, runs
`npm ci`, and exercises the public contributor path. It uses simulated local
identities; it is not an external participant or hosted test.

Additional useful checks:

```sh
npm run build                 # TypeScript build / type-check
npm run provenance
npm run provenance:release
npm run science:check
npm run language:check
npm run language:verify
npm run tasks:check
npm run graph:check
npm run lab:check
npm run sync:check -- --core .core-sibling
```

The Core comparison requires the transitional read-only `.core-sibling`
checkout. A local pass is not GitHub CI, hosted verification, linguistic review,
or human evidence.

## Run the learner and research demos

```sh
npm run demo                  # small synthetic Mandarin learning fixture
npm run science:check
npm run science:demo
npm run science:baseline
npm run language:check
npm run language:demo
npm run language:contribution
npm run lab:demo
npm run demo:factory
```

The demos use synthetic fixtures. They do not provide a complete course,
calibrated pronunciation grade, or causal learning evidence. See
[SCIENTIFIC-LIMITATIONS.md](SCIENTIFIC-LIMITATIONS.md).

## Open the read-only Lab locally

```sh
npm run lab:serve
```

The server binds `0.0.0.0:4173` and exposes only the Lab and documentation.
Open the local preview at `http://127.0.0.1:4173/apps/lab-explorer/` from your
developer environment. The static preview has no account, write API, learner
feed, or contributor leaderboard. Its activity list is intentionally empty.

Static smoke checks used in this release:

```sh
curl -I http://127.0.0.1:4173/apps/lab-explorer/
curl -I http://127.0.0.1:4173/apps/lab-explorer/snapshot.json
curl -X POST http://127.0.0.1:4173/apps/lab-explorer/   # expected 405
```

These are HTTP checks, **not Chromium/WebKit acceptance**. No browser binary
was available in the integration workspace.

## Run the local contributor lifecycle

Terminal A:

```sh
OL_LANGUAGE_TASKS=1 npm run contributor
```

The server prints three ephemeral synthetic tokens. Terminal B, using those
tokens:

```sh
OL_DEMO_AUTHOR_TOKEN=<author> \
OL_DEMO_REVIEWER_A_TOKEN=<reviewer-a> \
OL_DEMO_REVIEWER_B_TOKEN=<reviewer-b> \
npm run contributor:demo
```

Expected final state: `accepted` with `publication: "staged only"`; no
curriculum write or external contributor is involved. The public registry has
45 tasks (27 ready / 18 blocked); the flagged local queue additionally seeds 12
generated gap tasks. See [PUBLIC-ONBOARDING.md](PUBLIC-ONBOARDING.md) and
[GITHUB-HUNTERS-ONBOARDING.md](GITHUB-HUNTERS-ONBOARDING.md) for the exact
client configuration and evidence workflow.

## Release boundaries

- Do not enable public registration or deploy a hosted service from this
  quickstart.
- Do not restore the quarantined mobile generated curriculum without rights
  review and sanctioned regeneration/validation.
- Hosted deployment metadata and rollback instructions are in
  [DEPLOYMENT-ROLLBACK.md](DEPLOYMENT-ROLLBACK.md).
- The exact candidate commit and A–F decision are in
  [CAPABILITY-MATRIX.md](CAPABILITY-MATRIX.md) and the integration PR.

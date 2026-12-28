# Isolated hosted Lab preview — 2026-12-28

The operator-facing Cloudflare Worker `open-language-lab-preview` is available at [the read-only Lab](https://open-language-lab-preview.konradspyrka.workers.dev/). It is deliberately noindex, synthetic, read-only and has no learner or contributor database bindings, no authentication, no write routes, no hosted MCP registration and no access to the private queue.

- Assets originate from integration candidate `7392dc76fcb1d34918262eee92036dee5fa7efad` plus the Lab-only HTML fix `a6922d25db1b704e568f53fbe43034ad3891f9ed`.
- Deployed worker via the isolated scripts API: deployment `6c537eb4c962484586396f71bbdafd3f`. Existing production Pages and contributor Worker are unchanged.
- The 14-file allowlist includes the snapshot, onboarding/task docs, code/content licenses, NOTICE and aggregate corpus derivation attribution. Docs are plain text. The worker serves only GET/HEAD, uses a hashed inline-script CSP, noindex, no-store, and returns 404 for unlisted routes.
- Local route/security test passed; hosted desktop Chrome rendered 6 programs, 10 launch assignments, 27 ready tasks and 18 blocked, all nine section headings, unique DOM IDs, no page overflow at 1348px, and the onboarding details expanded. No page-origin console errors observed in that smoke. This is not mobile or WebKit acceptance; local browser binaries were unavailable.
- The snapshot's activity is intentionally empty. No genuine hosted contribution, linguistic validation, learner evidence, or production switch is implied.

## Reproduce

From the repository root, `node scripts/build-lab-preview-worker.mjs . /tmp/open-language-lab-preview.mjs "$(git rev-parse HEAD)"` and `node --test tests/lab-hosted-preview.test.mjs`.

An authorized Cloudflare operator can upload the emitted ES module to the named isolated Worker (no bindings, module entrypoint worker.js, compatibility date 2026-12-28), then ensure its workers.dev subdomain is enabled. Do not copy production credentials or deploy to the contributor or learner services. Validate /health, /apps/lab-explorer/, /apps/lab-explorer/snapshot.json and deny POST/unlisted paths.

This preview can be shared as an architectural/research demonstration, **not** as a production learner beta or an operational public contributor network. Full monorepo release remains subject to clean-history distribution, production gates and real external onboarding.

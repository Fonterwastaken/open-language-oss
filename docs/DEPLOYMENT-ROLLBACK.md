# Deployment and rollback — owner runbook

**Status: BLOCKED for hosted deployment.** No production switch, hosted deploy,
credential issuance, public registration, or rollback was performed. This
document preserves the deployment infrastructure for owner review; it does not
certify the stale reference configuration as deployable.

## 1. Current metadata blockers

The integrated public tree still contains references to artifacts that are not
present in this public snapshot:

| Reference | Missing or unverified input | Required owner action |
| --- | --- | --- |
| `Dockerfile` | `scripts/platform-server.mjs` and `packages/platform` runtime assets are not a complete public server build | Supply the reviewed server build or retire/replace the configuration through an owner-approved change. |
| `render.yaml` | `npm run platform` is not defined | Add the exact reviewed start command and health route, or remove the service definition through review. |
| `wrangler.jsonc` and `deploy/worker/wrangler.jsonc` | `build:static`, `verify:release`, and `public-beta/` are not defined/present | Supply a reproducible static build and verification, or explicitly exclude the Workers preview. |
| `functions/api/learner/[[path]].js` | `dist/cloud-activity-lab.json` and `public-beta/packs/mandarin.json` are not present | Supply rights-cleared pack/lab artifacts and the exact activity validator, or disable that optional sync path through a reviewed change. |
| Web static assets | The web app references pack/audio/service-worker artifacts that are not all present in this snapshot | Build and test the actual target; do not infer browser behavior from TypeScript compilation. |

The private full curriculum and the quarantined mobile generated payload must
not be used to fill these gaps. The public Mandarin demo is a small synthetic
fixture, not the claimed production course.

## 2. Required permissions and target inventory

The release engineer/deployment owner must provide:

- Cloudflare Pages and Workers deploy permission for the intended preview or
  production target, with exact deployment IDs;
- Durable Object and D1 permissions for any learner/contributor binding, with
  separate preview/production databases and migration history;
- secret admin credential/hash handling, scoped token issuance/revocation, and
  audit-log access with retention/deletion rules;
- exact TLS origin allowlist, request/body limits, rate limits, and kill-switch
  authorization;
- rights-cleared curriculum/audio artifacts and independent linguistic/privacy
  review; and
- a previously verified rollback deployment and database/schema backup.

For the hosted MCP upgrade, also provide permission to review an operator
wrapper: the reference `apps/contributor/worker.mjs` has no admin routes. See
[MCP-LAUNCH-PACKAGE.md](MCP-LAUNCH-PACKAGE.md#9-hosted-deployment-handoff-not-performed).

## 3. Pre-deployment checks

Run the integrated gates on the exact candidate commit:

```sh
npm ci
npm test
npm run benchmark:release-eval
npm run accept:clean
npm run tasks:audit:check
npm run provenance:release
npm run sync:check -- --core .core-sibling
```

Then verify the actual target artifacts. These checks are currently expected to
expose the blockers above; they are **not** a deployment approval:

```sh
test -f scripts/platform-server.mjs
npm run build:static
npm run verify:release
test -f public-beta/packs/mandarin.json
test -f dist/cloud-activity-lab.json
```

A target-specific build must also pass current Chromium and WebKit acceptance,
mobile/desktop usability checks where applicable, audio playback/cleanup and
repeated-navigation tests, onboarding/error-recovery checks, and deployment
metadata verification. No such browser/mobile acceptance is claimed here.

## 4. Deploy only after authorization

1. Record the exact source commit, target deployment ID, worker/schema version,
   catalog digest, database bindings, and queue counts.
2. Deploy to an isolated preview first; do not touch the learner production
   database or the independent scientific benchmark.
3. Verify health, unauthenticated `401`, origin `403`, rate limiting,
   revocation, lease expiry, and a complete staged review lifecycle.
4. For MCP, verify two independently scoped clients only when authorized; local
   synthetic identities do not satisfy this requirement.
5. Attach the results to the release decision. Update hosted version claims only
   after the deployed host passes.

## 5. Rollback

### Learner Pages / static target

Redeploy the previously verified Pages deployment ID or immutable static
artifact. Do not delete the database or learner history as part of rollback.
Verify `/api/health`, the expected static pack, onboarding, and a read-only
learning path before reopening traffic.

### Contributor Worker / Durable Object

1. Pause contributions through the authorized admin route.
2. Revoke compromised new tokens if necessary.
3. Redeploy the previous verified Worker and, if required, its matching schema
   migration as a pair.
4. **Never delete Durable Object state to roll back.** Preserve the private
   receipt export and audit trail for recovery.
5. Verify health, rejected writes, existing reads, and the previous queue
   version before resuming invitations.

### Local source preview

There is no hosted rollback. The owner can revert the integration PR through
the normal reviewed Git process; do not rewrite history or merge into `main`
without explicit authorization.

## 6. Release decision links

See [CAPABILITY-MATRIX.md](CAPABILITY-MATRIX.md), [VERIFIED-URLs.md](VERIFIED-URLs.md),
and [LAUNCH-DEMO-WALKTHROUGH.md](LAUNCH-DEMO-WALKTHROUGH.md). The exact tested
commit and owner actions are recorded there and on the integration PR.

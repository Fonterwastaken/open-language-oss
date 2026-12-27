# Compatibility contracts (public snapshot)

This snapshot is consumed by (a) the sibling public repository
`open-language-oss`, and (b) the private hosted application. Both consume the
same module paths and evidence semantics. This document is the contract;
`tests/contracts.test.mjs` enforces the export surface mechanically.

## Module paths are the API

Compiled output lands under `dist/packages/<package>/src/<module>.js`
(NodeNext ESM). Consumers import by direct path, for example:

```js
import {validatePack} from 'dist/packages/language-ir/src/index.js';
import {replay, chooseNext, evaluateDetailed} from 'dist/packages/learning-runtime/src/index.js';
```

There is no barrel file in this repository's `learner-experience` package
(the OSS snapshot ships one for its larger module set). Direct paths are
stable; adding a barrel here would be additive only.

The full exported-name list per module is snapshotted in
`tests/contracts.test.mjs`. Any rename, removal or addition of an export is a
breaking change for both public repositories and the private app, and must be
made deliberately in both places in the same release cycle (see
[PUBLIC-REPOSITORIES.md](PUBLIC-REPOSITORIES.md)).

## Language-pack contract (`language-ir`)

- `schemaVersion: 1` packs only. `validatePack` enforces: unique ids,
  known units/competencies, acyclic prerequisite graph, every competency has
  practice, assessment contexts never leak into practice contexts, assessment
  exercises carry a `contextId` and no teaching metadata (error patterns,
  probes, glosses), curriculum covers every competency exactly once.
- Pack versions are strict `x.y.z`. `compatibleVersions` and
  `evidenceInvalidations` are the only sanctioned migration mechanism:
  evidence recorded under a version whose exercises were invalidated is
  dropped by the runtime rather than silently reinterpreted.
- Provenance is mandatory per unit/exercise/story when present fields are
  used: `author`, `license`, `reviewStatus` (`draft` | `reviewed`).
  `packages/sdk/pack.mjs` scaffolds drafts with `license: 'PENDING'` and
  `publicationReady: false` on purpose — a scaffold is never publishable
  until a real rights holder and licence are recorded. The
  `content-factory` `release()` gate rejects placeholder licences
  (`pending|replace|proposed|unverified|unreleased`) outright.

## Evidence contract (`learning-runtime`)

- Current policy versions: `POLICY_VERSION = 'acquisition-5'`,
  `CONTROL_POLICY = 'control-1'`. `validateEvidence` still accepts
  `acquisition-4`, `acquisition-3`, `acquisition-2`, `foundation-1` so
  historical journals replay; unknown policies are rejected.
- Replay is deterministic and idempotent: duplicate evidence ids and invalid
  records are ignored; out-of-order appends fail closed
  (`EvidenceProjection.append` returns `false`).
- Mastered ≠ demonstrated: `demonstrated` requires ≥2 unassisted correct
  answers on ≥2 distinct exercises. Confidence `< 0.7` records unverified
  exposure only. Guided/probe/spelling-supplied tasks never grant mastery.
- Audio attempts retain their observed modality. Listening advances only from
  matching authored practice choices. Pronunciation advances only when a
  `humanReview` attestation is bound to the learner, event, reviewer, review
  time, and decision **and** the projection receives a trusted
  `EvidenceTrust.verifyHumanReview` callback. A transported review object is
  preserved but is not itself authentication; without that verifier it remains
  an unverified attempt. The server reviewer endpoint creates the backing
  review record, and ordinary event pushes cannot forge one. Backup and session
  restore preserve the committed attestation, including a review that arrives
  after a draft was saved.
- Reviewer provisioning is server-side and out-of-band:
  `platform(path, pack, {reviewerTokens: [operatorToken]})` creates a
  reviewer-only identity; learner account creation never accepts a reviewer
  role. A reviewer calls `POST /api/reviews` with
  `{learnerId, eventId, correct}` and the reviewer bearer token. The response
  event contains the bound `humanReview`. Server-side projections can use
  `{verifyHumanReview: event => api.verifyReview(learnerId, event)}` as the
  trust adapter. Reviewer tokens are secrets and must not be committed. The
  D1 cloud normalizer also rejects `humanReview` unless its host supplies a
  matching `verifyReview` callback; no hosted reviewer verifier is configured
  by default.
- Answer matching is a finite authored answer bank with documented
  normalization (NFKC, pack-level case/punctuation folding, Hanzi spacing).
  It is not semantic or speaking assessment; unmatched contextual replies
  abstain (`confidence: 0`) rather than being marked wrong.

## Contributor MCP contract (`apps/contributor/`)

- Transport: Streamable HTTP, stateless POST-only at `/mcp`; no standalone
  SSE stream. Legacy protocol versions `2025-03-26`, `2025-06-18`,
  `2025-11-25` and the modern `2026-07-28` negotiation path are both served
  (see `apps/contributor/modern-mcp.mjs`).
- Auth: bearer token per contributor identity; only the SHA-256 hash is
  stored. Revocation and a 30-requests/minute window are enforced server-side.
- Task lifecycle: `claim_task → get_context → heartbeat → submit_result →
  claim_review ×2 → submit_review ×2 → get_receipt`. Leases are atomic,
  expire, and have an absolute ceiling (`MAX_LEASE` from lease start).
  Submissions and reviews are immutable and idempotent per payload.
- State vocabulary is never collapsed: `available → leased → review →
  accepted (staged only) | quarantined`. `accepted` in the pilot means
  "staged report", never "published curriculum change". There is no tool
  that writes to production curriculum.
- Evidence URLs must be public HTTPS without credentials, port, query or
  fragment, and not localhost/IP-literal hosts. The pilot does not fetch
  citations; provenance remains the contributor's responsibility.

## Versioning rules for consumers

1. Pin the pack `id` + `version` with every evidence record; replay refuses
   mismatched versions unless listed in `compatibleVersions`.
2. Treat minor module additions as safe; treat export removals, policy-version
   changes and normalization changes as breaking.
3. When in doubt, run `npm test` — the contract tests fail loudly on drift.

# Private application integration handoff

**Current status: owner handoff only; no private or hosted verification was
performed.** This workspace cannot access `Fonterwastaken/open-language`.
Nothing here authorizes copying private curriculum, learner data, credentials,
audio, deployment state, or task inventory into the public repositories.

Use [PRODUCTION-INTEGRATION-2026-12-27.md](PRODUCTION-INTEGRATION-2026-12-27.md)
for current evidence and [DEPLOYMENT-ROLLBACK.md](DEPLOYMENT-ROLLBACK.md) for
owner actions. Historical live-revision, browser/audio, and external-client
claims are not current verification.

## Public side: integrated and locally testable

1. **Source identity.** `docs/SHARED-SOURCES.json` records 24 shared files, 87
   OSS-only files, 98 manifest entries, and 26 export surfaces. Runtime
   `index.ts` and `session.ts` are OSS-canonical pending matching Core changes;
   the transitional Core comparison covers the other shared files.
2. **Runtime contracts.** Export snapshots, pack validation, evidence policy,
   restore/backup, authenticated review, and fail-closed cloud normalization
   have deterministic regressions. They do not prove hosted parity.
3. **Contributor engine.** The local reference worker exposes 22 tools at
   `/mcp`, a public 45-task registry, and an author-plus-two-reviewers lifecycle
   ending at `staged only`. Synthetic local identities are not external people.
4. **Public educational scope.** The small Mandarin demo and synthetic Spanish
   vertical slice are not complete courses. Seven tracked binary/media assets
   are registered; quarantined mobile material is excluded. Provenance passes
   do not clear inaccessible private material.

## Private owner actions still required

### Before any hosted learner or contributor release

1. Supply authorized access and per-record rights decisions for any private
   curriculum, corpus, audio, or educational asset proposed for release. Keep
   participant records, learner data, credentials, and raw private queues out
   of public Git.
2. Verify the exact private revision and deployment ID against current main.
   Do not describe a release candidate as live until the target owner records
   an actual response and immutable deployment identifier.
3. Publish reproducible course-completion and profile results from the actual
   cleared curriculum. The public 2-competency/6-exercise Mandarin and
   3-competency/9-exercise Spanish fixtures cannot reproduce a larger private
   simulation. Keep correctness, efficiency, and human efficacy separate.
4. Complete current Chromium/WebKit and applicable mobile acceptance for the
   real target: onboarding, lesson DOM, audio queues, speed changes, stalled
   clips, stale callbacks, cleanup, fallback, persistence, offline/reload, and
   error recovery. Supply reviewed audio and independent linguistic evidence.
5. For hosted MCP, review and authorize an operator wrapper; the reference
   local worker has no admin routes. Provision scoped revocable tokens out of
   band and verify health, auth, origin, rate limits, leases, revocation, a
   three-identity lifecycle, and two genuinely independent clients.
6. Keep the historical private 251-item queue separate from the public 45-task
   registry. Record queue version/counts privately; never overwrite one with
   the other or publish private contents.
7. Complete privacy, analytics, retention/deletion, reviewer independence, and
   abuse-model review. Public registration remains closed without explicit
   owner approval.

### Synchronization hygiene

8. Apply intentional shared-source changes to both public repositories and
   regenerate manifests/reports. Do not rewrite EOF whitespace merely to make
   the Core comparison pass.
9. Add per-record provenance before OSS-only or private-derived modules power
   contributor tasks or further redistribution.
10. Keep deployment and schema changes paired with a verified rollback target.
    Never delete Durable Object state or learner history to roll back.

## Definition of synchronized

The repositories are synchronized only when the compare/check scripts pass on
the same reviewed shared content, CI is green on the exact commits, private
publication rights are recorded, and any claimed hosted revision is verified by
the owner. Until then, describe the contributor path as a **local reproducible
reference**, not a verified hosted network or learner product.

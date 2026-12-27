# Public repositories: monorepo status and transition contract

Open Language is consolidating into one canonical public monorepo — this
repo — per [MONOREPO-MIGRATION.md](MONOREPO-MIGRATION.md) (2026-12-27).
`open-language-core` is the transition reference for the 26 formerly-shared
files until the owner approves archival; `open-language` (private) remains
the hosted production application. Compatibility and licensing references:
[COMPATIBILITY.md](COMPATIBILITY.md), [LICENSING-AUDIT.md](LICENSING-AUDIT.md),
[PRIVATE-INTEGRATION-HANDOFF.md](PRIVATE-INTEGRATION-HANDOFF.md).

| Repository | Visibility | Role |
| --- | --- | --- |
| `Fonterwastaken/open-language-oss` (this repo) | public | **Canonical monorepo**: engine + learner-experience packages, pack SDK, content factory, contributor app, Mandarin demo pack, provenance/sync guards |
| `Fonterwastaken/open-language-core` | public (transition) | Former home of SDK/contributor engine/content factory; integrated here at `cd1777b1`. Archival + GitHub redirect pending owner approval |
| `Fonterwastaken/open-language` | private | Hosted application, full curriculum/audio, deployment. Not mirrored here; changes there are maintainer handoffs, not implemented from this repo. |

There is now one public entry point (this repo). The 26 formerly-shared
`packages/` sources exist once here; `npm run sync:check -- --core <path>`
remains as a transitional guard against Core `main` until archival, after
which it and `docs/SHARED-SOURCES.json`'s shared/oss-only distinction are
retired.

## Canonical source and consumers

The machine-readable contract is [`SHARED-SOURCES.json`](SHARED-SOURCES.json):
26 transitional shared files, 48 canonical-here package files (38
`learner-experience` files + 10 integration/package files), and the
`integratedFromCore` manifest of components imported from Core `cd1777b1`.

| Package | Canonical (reference) copy | Downstream consumers |
| --- | --- | --- |
| `language-ir` | open-language-core | OSS, Core, private app |
| `learning-runtime` | open-language-core | OSS, Core, private app |
| `speech-core` | open-language-core | OSS, Core, private app |
| `storage` | open-language-core | OSS, Core, private app |
| `learner-experience` (12 shared modules) | open-language-core | OSS, Core, private app |
| `learner-experience` (38 OSS-only modules) | open-language-oss | OSS; promotion to Core requires provenance verification + tests (Core `PUBLIC-REPOSITORIES.md` rule 3) |
| `content-factory` | open-language-core | Core only |

`packages/` module paths are the public API (`dist/packages/<pkg>/src/<module>.js`).
The built runtime export surface of all 26 shared modules is snapshotted
in [`tests/shared-exports.json`](../tests/shared-exports.json); any export
rename/removal/addition is a deliberate, both-repos breaking change.
There is no circular dependency: neither repo depends on the other's
root package (both root packages are `private: true`).

## Package identity

OSS root package is **`open-language-oss@0.1.0`**; Core keeps
**`open-language-core@0.1.0`** (P0.1, resolved here). Shared package
directories keep their existing names (`language-ir`,
`learning-runtime`, …) — those are module paths, not npm package names.

## Drift check

```sh
npm run sync:check                                    # manifest + contract + export surface (requires npm run build)
npm run sync:check -- --core ../open-language-core    # + full comparison vs a Core checkout
```

CI checks out Core `main` and runs the full comparison. The check fails
on: content drift in a shared file, a missing shared file, incompatible
public exports, an unexpected Core-only/OSS-only `packages/` file, a
`source-manifest.json` digest mismatch, or a root package-name change.
Comparison normalizes CRLF and **trailing EOF whitespace only** — the
OSS copies currently carry one extra EOF blank line versus Core; that
harmless difference never fails the check and semantically identical
files are not rewritten to chase it (Core's canonical form is exactly
one trailing newline; adopting it here would be a dedicated,
manifest-regenerating change, not a silent rewrite).

## Change propagation

1. Land the shared-file change in Core first (canonical copy).
2. Copy identical content here; run `npm run manifest` to regenerate
   `source-manifest.json`; add/remove contract entries in
   `docs/SHARED-SOURCES.json` and the export snapshot in
   `tests/shared-exports.json` if the surface intentionally changed.
3. Run `npm run sync:check -- --core <core-path>` and `npm test` — both
   must pass — then open the OSS PR referencing the Core change.
4. Never edit a shared file only in OSS and present it as synced; the
   drift check will (correctly) go red until Core has the same content.

Version compatibility for packs and evidence follows Core
`docs/COMPATIBILITY.md` (`schemaVersion: 1`, `POLICY_VERSION`
`acquisition-5`, older policies readable, unknown rejected). Unsupported
version changes are caught by `validatePack` and the export snapshot.

## Exact handoffs (not implemented here)

- **Core**: no code change is required from this PR; Core PR #8's guard
  (`scripts/compare-public-repos.mjs`) and this repo's
  `scripts/check-sync.mjs` now mirror each other. If a future shared
  change is needed, follow the propagation steps above.
- **Private app** (`open-language`): adopt the same export snapshot and
  manifest flow on its side; resolve its seven flagged source files and
  production-parity/course-simulation items per Core
  `docs/PRIVATE-INTEGRATION-HANDOFF.md`. Nothing in this repo copies or
  clears private assets.

## 2026-12-27 phase-2 divergence note

`packages/learning-runtime/src/index.ts` now carries the upstream anti-starvation
`rankCandidates` change (commit `eef67dd`) that is not yet in Core `main`.
`packages/learning-runtime/src/session.ts` is also OSS-canonical for the
authenticated audio-review restore contract approved on 2026-12-27. Both files
are listed in `docs/SHARED-SOURCES.json` and are not content-compared against
Core; the remaining 24 shared files are still compared. Core must receive the
same changes before either file can rejoin `sharedFiles`. This is a documented
transitional divergence, not permission to edit other shared files; it should
be removed when Core is archived or receives the same changes.

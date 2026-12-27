# Public repositories: synchronization contract (OSS side)

Open Language has three repositories. This document is the OSS side of
the canonical ownership contract established in
`open-language-core` (see its `docs/PUBLIC-REPOSITORIES.md`,
`docs/COMPATIBILITY.md`, `docs/LICENSING-AUDIT.md` and
`docs/PRIVATE-INTEGRATION-HANDOFF.md`).

| Repository | Visibility | Role |
| --- | --- | --- |
| `Fonterwastaken/open-language-core` | public | Language-pack contract, learning-runtime subset, content factory, pack SDK, contributor MCP task engine |
| `Fonterwastaken/open-language-oss` (this repo) | public | Standalone learner implementation snapshot: full learner-experience package set, Mandarin demo pack, source manifest |
| `Fonterwastaken/open-language` | private | Hosted application, full curriculum/audio, deployment. Not mirrored here; changes there are maintainer handoffs, not implemented from this repo. |

These are complementary entry points, not competing implementations.
Shared `packages/` sources are the synchronization surface; root files
(README, CI, scripts taxonomies) intentionally differ per repo.

## Canonical source and consumers

The machine-readable contract is [`SHARED-SOURCES.json`](SHARED-SOURCES.json):
26 shared files, 38 OSS-only `learner-experience` files, and the one
expected Core-only file (`packages/content-factory/index.mjs`).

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

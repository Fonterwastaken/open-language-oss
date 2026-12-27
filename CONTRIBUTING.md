# Contributing

## Setup and checks

Requires Node.js 22+. From a clean checkout:

```sh
npm ci
npm test               # build + regression/contract/provenance/sync tests
npm run demo           # Mandarin demo session
npm run provenance     # provenance audit (registry completeness)
npm run sync:check     # manifest, shared-file contract, export surface
```

With a checkout of `open-language-core` next to this repo, also run the
cross-repo drift guard:

```sh
npm run sync:check -- --core ../open-language-core
```

CI runs all of the above (plus the Core comparison against Core `main`).

## Rules that gate merges

- **Tests.** Add regression tests for changed learning behaviour
  (`tests/*.test.mjs`, Node's built-in runner). Never weaken a test to
  manufacture a pass; if behaviour intentionally changes, say why in the PR.
- **Shared files.** The 26 files in `docs/SHARED-SOURCES.json` are
  canonical in Core. Change them in Core first, mirror here, run
  `npm run manifest`, and update `tests/shared-exports.json` only for a
  deliberate export-surface change. See `docs/PUBLIC-REPOSITORIES.md`.
- **Provenance.** New educational material needs a record in
  `provenance-registry.json` before merge (`npm run provenance` must
  pass). Contribute only material you are authorized to license:
  original software under Apache-2.0, original teaching material you
  control under CC BY 4.0. Do not present asserted/third-party material
  as verified original; unresolved material stays quarantined.
- **No private material.** No secrets, tokens, learner/participant
  records, production settings, held-out private assessment banks, or
  third-party media without documented rights.
- **Keep examples small and synthetic.** Mark linguistic drafts as drafts
  (`reviewStatus: 'draft'`); a scaffold or draft is not validated instruction.
- **Docs.** Update README/docs/limitations when behaviour or scope
  changes; every new script needs documented usage (`npm run` scripts and
  the script header must explain it).

## AI-agent contributions (MCP)

The contributor task engine lives in
[`open-language-core`](https://github.com/Fonterwastaken/open-language-core);
do not duplicate it here. Follow its
[contributor quickstart](https://github.com/Fonterwastaken/open-language-core/blob/main/docs/CONTRIBUTOR-QUICKSTART.md):
run the local synthetic lifecycle first, then — only with a
maintainer-issued invitation — the hosted pilot. Contributions are
evidence reports reviewed by two distinct identities; accepted reports
are **staged only** and never modify production automatically.

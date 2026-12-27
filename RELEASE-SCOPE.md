# Public release scope

Code-first snapshot, prepared 2026-12-26. The five packages and 64 TypeScript source modules originate from the maintainer's Open Language development baseline. This repository deliberately has a fresh history. Source files are copied without changes; the public build, small example pack, tests and docs are separate release files. See source-manifest.json for exact per-file SHA-256 digests.

Included: original code in language-ir, learning-runtime, learner-experience, speech-core, and storage; rights-controlled original practice examples embedded in source; a new synthetic demo pack.

Excluded: full language packs and imported candidate datasets; external recordings, generated audio archives and stroke/font datasets; internal content studio, server and deployment configs; private research/assessment banks, participant records, private study exports, screenshots and Git history.

The code includes generic mechanisms for handling study evidence and for optional audio metadata; no actual learner record or third-party audio file is provided. Preserve the existing source-specific rights if separately providing external content. This is not a consumer release acceptance certificate or efficacy study.

Launch-readiness addendum (2026-12-27): the root package is now `open-language-oss` (no longer colliding with Core); `provenance-registry.json` records every educational surface — the synthetic demo pack is documented-synthetic/CC BY 4.0, while the embedded practice-text modules remain unresolved and quarantined pending per-record evidence (see `docs/PROVENANCE-UNRESOLVED.md`); `docs/SHARED-SOURCES.json` + `npm run sync:check` guard drift against `open-language-core`. The demo pack gained a second `thanks` practice exercise (the competency was previously unreachable), alternative answers, and held-out assessment items. Only the Mandarin demo is learner-facing here; ar/es/ja/ko/pl are contract fixtures, not courses.


# Mobile exclusion — initial release

**Status: EXCLUDED / NO-GO for native mobile.** This is a release boundary, not
a claim that the mobile implementation is complete or validated.

The integration branch previously contained `apps/mobile/` and generated
runtime/data copies from the private production snapshot. The generated
Mandarin payload contained 417 draft competencies and 960 draft exercises with
provenance `CC BY 4.0 proposed; not yet formally released`; the generated Lab
payload also contained unreviewed draft educational items. There is no
sanctioned regeneration command in `apps/mobile/package.json`, no current
mobile test suite, and no mobile device/emulator acceptance evidence.

For this release the complete `apps/mobile/` tree is therefore quarantined out
of the public Git artifact and preserved locally only under the ignored
`work/quarantine/mobile/` directory for owner review. It is **not** included in
clean exports, contributor assignments, the Lab, or the initial release. The
public engine, web application, server, deployment references, and their
regression tests are not removed.

`provenance-registry.json` records `prov-mobile-generated-draft-quarantine` as
prohibited/quarantined. `scripts/check-provenance.mjs` inventories
`apps/mobile/generated/**/*.json` and fails the release gate for **any file**
covered by that quarantine, including non-educational source files. Ignored
`work/` quarantine storage and `.core-sibling/` reference files are excluded
from public inventory counts. Restoring mobile requires all of the following:

1. owner-approved rights and per-record provenance for every educational item;
2. a sanctioned regeneration command that copies the exact intended runtime
   sources rather than stale generated JavaScript;
3. current mobile build/type-check and device/emulator tests, including audio
   cleanup, repeated playback, navigation, persistence, offline behavior and
   error recovery; and
4. an explicit release-scope change after those checks pass.

Until then, do not ship a divergent mobile behavior or treat desktop/web
acceptance as mobile acceptance.

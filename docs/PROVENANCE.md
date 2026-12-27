# Provenance and licensing

Licence policy: **Apache-2.0** for project code, **CC BY 4.0** for
educational content to which the project holds the necessary rights.
A repository-level licence declaration is not evidence that every asset
is cleared, so every educational surface in this repository is listed in
[`provenance-registry.json`](../provenance-registry.json) and checked by
[`scripts/check-provenance.mjs`](../scripts/check-provenance.mjs).

## Registry record

Each record carries: stable `id`, `sourceId`/`sourceUrl`, author or
rights holder, licence, attribution requirements, redistribution and
modification status (`allowed` / `unresolved` / `prohibited`), an
`evidenceReference`, a `verificationStatus`, the `appliesTo` paths, and
a `quarantine` flag. Verification statuses distinguish:

- `verified-project-authored` — project code under `LICENSE` (Apache-2.0).
- `documented-synthetic` — material documented as created for this
  snapshot (the Mandarin demo pack, CC BY 4.0; still a draft).
- `verified-third-party` — third-party *reference patterns* only
  (the audio metadata gates in `audio.ts`; no recordings ship).
- `unresolved` — embedded practice text whose authorship is asserted at
  repository level in `NOTICE`/`RELEASE-SCOPE.md` but has no per-record
  source registry. These records are quarantined. **Currently none:** the
  twelve formerly unresolved modules were replaced with newly authored
  synthetic text on 2026-12-27 (see
  [PROVENANCE-REPLACEMENTS.md](PROVENANCE-REPLACEMENTS.md)); the gate
  would fail again if unresolved material reappears.
- `prohibited` — must not be redistributed (currently: the audio
  references as assets; none are included).

Material is **never** classified as original merely because it exists in
the repository. Where evidence is only a repository-level assertion, the
record says so and stays unresolved. (As of 2026-12-27 the actionable list
is empty.) The generated status report is
[PROVENANCE-UNRESOLVED.md](PROVENANCE-UNRESOLVED.md).

## Gates

```sh
npm run provenance          # audit: completeness + consistency (CI)
npm run provenance:release  # cleared-export gate: FAILS if unresolved
                            # records or quarantined surfaces are present,
                            # or an unrecorded binary asset appears
```

Quarantined (unresolved/prohibited) material must not enter legally
cleared release exports or public contributor assignments. The twelve
embedded modules were formerly unresolved for exactly this reason; they
were replaced with documented synthetic material (see
[PROVENANCE-REPLACEMENTS.md](PROVENANCE-REPLACEMENTS.md)), so the gate
now passes on the repository contents. The default audit passes only
when coverage is complete and every unresolved record is explicitly
quarantined — nothing is silently cleared. If unresolved material
reappears, the gate fails again and that failure is the control working,
not a broken build.

To clear a record: add the per-record evidence to
`provenance-registry.json`, set its statuses, regenerate
`docs/PROVENANCE-UNRESOLVED.md`
(`node scripts/check-provenance.mjs --write-report docs/PROVENANCE-UNRESOLVED.md`),
and re-run `npm run provenance` and `npm run provenance:release`.

## Audio and datasets

No audio, font, stroke or dataset files are tracked in this repository
(the checker fails if a binary/media asset appears without a
redistribution-allowed record). `audio.ts` contains metadata validation
patterns for licensed source recordings (Wikimedia Commons, Audio-CMN,
LinguaLibre, AISHELL-3, Tatoeba); those patterns ship no assets and
clear none. Any future asset needs its own record with creator,
canonical licence URL, source URL and SHA-256.

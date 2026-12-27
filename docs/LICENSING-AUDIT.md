# Licensing and provenance audit — public repositories

Scope: everything present in `open-language-core` (this repo) and
`open-language-oss` as of this snapshot. The private application repository
and its seven previously flagged source files are **not present in either
public repository** (see "The seven files" below) and are an external
dependency for the maintainer/Codex workstream, not something this audit can
clear.

Method: tracked-file inventory (`git ls-files`), media/binary extension scan,
license/provenance field scan, and reading `LICENSE`, `CONTENT-LICENSE.md`,
`NOTICE` and (OSS) `RELEASE-SCOPE.md` / `source-manifest.json`.

## Findings

| Area | open-language-core | open-language-oss | Verdict |
| --- | --- | --- | --- |
| Code licence | Apache-2.0 (`LICENSE`, byte-identical in both repos) | Apache-2.0 | PASS |
| Original teaching content | CC BY 4.0, scoped to "rights actually controlled" (`CONTENT-LICENSE.md`, `NOTICE`) | CC BY 4.0 with the same rights-controlled scoping (`NOTICE`, `RELEASE-SCOPE.md`) | PASS (wording) |
| Binary/media/font/dataset assets | none tracked | none tracked | PASS |
| Example content provenance | Spanish fixture is original trivial text (`packages/sdk/example.json`); scaffolded packs carry `license: 'PENDING'`, `reviewStatus: 'draft'`, `publicationReady: false` | `mandarin-demo.json` pack-level provenance CC BY 4.0 / draft; individual units carry no provenance object | PARTIAL |
| Embedded practice text | none beyond the fixture | large embedded modules (`domain-dialogues.ts` ~3.4k lines, `domain-reading.ts` ~2.8k) assert independent authorship in comments; **no per-record provenance objects** | PARTIAL |
| Third-party audio | metadata-only gate in `audio.ts` (`OpenAudio`): license allowlist, canonical licence URLs, SHA-256, pinned source URLs; no audio shipped | same shared `audio.ts` | PASS for metadata; assets excluded |
| Release gate mechanics | `content-factory.release()` rejects placeholder licences (`pending|replace|proposed|unverified|unreleased`), unapproved records, and sources whose rights are not `confirmed` with evidence + attribution | n/a (no content-factory) | PASS |
| Snapshot integrity | `AUDIT.md` SHA-256 manifest enforced in CI | `source-manifest.json` per-file digests | PASS |

Notes on specific items:

- **Scaffold `PENDING` licence is a safeguard, not a defect.** A scaffolded
  pack cannot pass `publicationReady`, and `content-factory` refuses to
  release it. Covered by regression tests in `tests/core.test.mjs` and
  `tests/contracts.test.mjs`.
- **`audio.ts` external references are validation patterns, not
  redistribution.** The allowlisted sources (Wikimedia Commons, Audio-CMN,
  LinguaLibre, AISHELL-3 via a pinned GitHub mirror, Tatoeba) each require a
  specific licence (CC BY / CC BY-SA variants or Apache-2.0 for AISHELL-3),
  a canonical licence URL, a SHA-256 of the actual file, and source URLs
  pinned to specific files/commits. No such file is included in either
  public repo. If assets are ever added, those fields are the minimum
  provenance record and attribution obligations (including share-alike where
  applicable) then apply to the *assets*, not to this code.
- **OSS embedded-text provenance is asserted, not demonstrated.** Repo-level
  statements (NOTICE/RELEASE-SCOPE) claim the embedded practice examples are
  rights-controlled originals offered under CC BY 4.0. The public snapshot
  contains no per-record author/licence registry for
  `domain-dialogues.ts` / `domain-reading.ts` / `mandarin-demo.json` units,
  so a downstream user cannot independently verify authorship from the
  snapshot alone. This does not block the code release, but those modules
  must not be promoted into contributor tasks or relicensed further until
  the maintainer supplies a source registry (the `content-factory`
  `checkSources` shape — id, title, author, licence, location, rights
  status, evidence, attribution — already exists in this repo for exactly
  this purpose).
- **Licence identity is consistent.** Both public repos state Apache-2.0 for
  code and CC BY 4.0 for rights-controlled originals. Earlier proposals in
  project history mentioned AGPL/CC BY-SA; those were superseded and do not
  appear in current public licence files. Public claims match the files.

## The seven flagged files

Previous private reports flagged seven source files needing rights
verification. Evidence here: neither public repository tracks any
audio/font/stroke/dataset/binary asset, and the OSS `RELEASE-SCOPE.md`
explicitly excludes "external recordings, generated audio archives and
stroke/font datasets" and "full language packs and imported candidate
datasets". The seven files therefore appear to live only on the private
side. **Status: BLOCKED (external)** — this workspace has no access to the
private repo. Smallest remaining action, for the maintainer: for each of
the seven files, record original source, rights holder, licence,
redistribution/modification rights and attribution in a registry shaped
like `content-factory` sources; exclude or replace any file whose rights
cannot be established, and quarantine dependent contributor tasks until
cleared. Until that is done, no asset from the private side should be
copied into either public repo.

## Contributor-facing expectations (already stated in CONTRIBUTING.md)

- Contribute only material you are authorized to license: original software
  under Apache-2.0, original teaching material you control under CC BY 4.0.
- Preserve upstream attribution; mark linguistic drafts as drafts.
- No proprietary courses, user recordings, model credentials, secrets or
  private study material — in code, packs, or MCP submissions.
- Hosted-pilot submissions are staged reports, not published content, and
  remain subject to the evidence-URL rules in
  [CONTRIBUTOR-QUICKSTART.md](CONTRIBUTOR-QUICKSTART.md).

## Reproducing this audit

```sh
git ls-files | grep -iE '\.(png|jpe?g|gif|svg|mp3|wav|ogg|woff2?|ttf|otf|bin|sqlite|zip)$'   # expect: no matches
grep -rn "license" packages sdk examples contributor --include='*.ts' --include='*.mjs' --include='*.json'
node scripts/compare-public-repos.mjs <path-to-oss-repo>                                      # shared-file drift check
```

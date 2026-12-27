# Language programs (phase 3)

`languages/programs.json` is the operational program registry. A **program** is
a bounded development area with research requirements, sources, coverage,
verification status and next assignments. It is **not a course**, and none of the
six programs below is complete.

Stable IDs:

- program: `PROG-LANG-<LANG>-<NN>`
- research requirement: `RES-<LANG>-<NN>`
- assignment: `ASSIGN-<LANG>-<NN>`
- operational task: `TASK-<ASSIGN|RES|CORPUS|EXP>-...`
- graph expansion candidate: `EXP-<LANG>-<NNN>`

## Status at a glance

| Program | Role | Primary learner-facing | Quality status | Readiness | Verified evidence |
| --- | --- | --- | --- | --- | --- |
| `PROG-LANG-ZH-01` Mandarin (zh-CN) | demo-scope learner path; tones, script, particles | **yes** | structural-only | structural | L0 synthetic; L1–L4 absent |
| `PROG-LANG-ES-01` Spanish (es-ES) | first cross-language validation | no | structural-only | structural | L0 synthetic; rights-cleared corpus derivation; L1–L4 absent |
| `PROG-LANG-JA-01` Japanese (ja-JP) | mixed script, mora timing, pitch accent, speech levels | no | unverified | blocked | specification only |
| `PROG-LANG-AR-01` Arabic (ar) | RTL, root/pattern morphology, teaching variety | no | unverified | blocked | specification only |
| `PROG-LANG-KO-01` Korean (ko-KR) | Hangul, agglutination, speech levels | no | unverified | blocked | specification only |
| `PROG-LANG-PL-01` Polish (pl-PL) | case/aspect, diacritics | no | unverified | blocked | specification only |

“Readiness” comes from `programReadiness()`: `blocked`, `partial`, `structural`
or `reviewed`. Structural means the deterministic shape is valid; it does not
mean linguistically reviewed or teachable.

## Coverage matrix

Coverage statuses are `covered`, `partial`, `not-covered` or `blocked`. A
`covered` status requires evidence and is rejected by the validator without it.
No program currently covers all nine areas.

| Program | semantic | construction | phonological | morphological | syntactic | competency | assessment | audio | corpus |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Chinese | partial | partial | partial | not-covered | partial | not-covered | not-covered | blocked | partial |
| Spanish | partial | partial | partial | partial | partial | partial | partial | blocked | partial |
| Japanese | not-covered | not-covered | partial | partial | partial | not-covered | not-covered | blocked | not-covered |
| Arabic | not-covered | not-covered | partial | partial | partial | not-covered | not-covered | blocked | not-covered |
| Korean | not-covered | not-covered | partial | partial | partial | not-covered | not-covered | blocked | not-covered |
| Polish | not-covered | not-covered | partial | partial | partial | not-covered | not-covered | blocked | not-covered |

Audio is blocked for every program: there are no reviewed recordings, speaker
metadata or consent records. Synthetic audio must never be counted as
pronunciation evidence.

## What each program contains

Each profile has:

- **research requirements** — falsifiable questions with evidence needed and a
  priority (`P0`/`P1`);
- **source references** — title, URL, kind, version, licence, rights status,
  redistribution/derived-statistics permissions, quality, coverage, biases and
  notes;
- **coverage** — nine areas with status, evidence paths and notes;
- **audio requirements** — what evidence would be needed, including consent;
- **verification** — explicit L0–L4 status (`none`, `synthetic`, `candidate`,
  `reviewed`, `independent`, `empirical`) plus notes;
- **dependencies** — cross-program or research dependencies;
- **next assignments** — bounded work with capabilities, expected output,
  evidence needed and dependencies;
- **limitations** — including “not a course”.

Spanish additionally has a full synthetic vertical slice: graph, competency
graph, objectives, pack, held-out assessment and a rights-cleared corpus
derivation. Mandarin is the only primary learner-facing program, and only at
**demo scope**; it has a graph and a legacy demo pack, but no competency graph,
assessment suite or audio.

Japanese, Arabic, Korean and Polish are **typological stress tests**: they prove
that the specifications can state non-whitespace tokenization, RTL, mixed
scripts, morphology and register without importing English categories. They are
not learner content.

## How to update a program safely

1. Edit `languages/programs.json`; do not invent frequencies, sources or
   verification levels.
2. Add or update the artifact under `languages/<lang>/` only if it validates.
3. Run:

```sh
npm run build
node scripts/factory-cli.mjs validate
node scripts/factory-cli.mjs inspect --program PROG-LANG-ES-01
node scripts/factory-cli.mjs readiness
npm run tasks:plan
npm run lab:export
```

4. A coverage upgrade to `covered` needs evidence. An L1 upgrade needs a named,
   independent reviewer. An L4 upgrade needs human learner evidence; a
   deterministic pass is not enough.
5. Update `docs/SEMANTIC-RESOURCES.md` if a new source is adopted, and
   `provenance-registry.json` if a new educational surface enters the repository.

## Known limitations

- No independent linguistic review of any program.
- No human learner evidence.
- No reviewed audio or listening assessment.
- The corpus derivation covers written Spanish newspaper/encyclopedic text only.
- Coverage counts are structural/planning facts, not difficulty, frequency or
  mastery.
- The registry is deliberately conservative: `unverified` and `blocked` are
  recorded states, not things to hide.

## Related documents

- [LANGUAGE-FACTORY.md](LANGUAGE-FACTORY.md) — factory contracts and commands.
- [CORPUS-INTELLIGENCE.md](CORPUS-INTELLIGENCE.md) — rights-cleared corpora.
- [GRAPH-EXPANSION.md](GRAPH-EXPANSION.md) — candidate extraction and integration.
- [VERIFICATION.md](VERIFICATION.md) — L0–L4, review decisions and staged acceptance.
- [MCP-ONBOARDING.md](MCP-ONBOARDING.md) — how an agent picks up a next assignment.

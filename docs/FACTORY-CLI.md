# Factory CLI

`scripts/factory-cli.mjs` is the operational entry point for the language
factory. It is local-first, deterministic where possible and **never deploys,
registers a public contributor, issues credentials or writes production data**.

```sh
npm run build
node scripts/factory-cli.mjs help
```

## Commands

| Command | What it does | Writes |
| --- | --- | --- |
| `init` | Create an intentionally invalid scaffold (`spec`, `graph`, competencies, objectives) with TODOs; refuses to overwrite | new directory only |
| `inspect` | Registry summary: program status, readiness, coverage, L0–L4, source rights, task counts, next assignments | no |
| `validate` | Validate registry, specs, graphs, competencies, objectives, packs, corpora, derived statistics, task plan, expansion batches/reviews and the verification report | no |
| `analyze` | Reproduce the rights-cleared corpus derivation from a local checkout (`--check` or write) | derived JSON |
| `gaps` | Gap-driven inventory: coverage gaps, open research, expansion candidates, corpus mismatches and blocked tasks | no |
| `tasks` | Generate the dependency-aware operational task plan plus the ten audited recommendations; `--write` persists `languages/tasks.json` | optional |
| `show` | One task's role, inputs, dependencies, blockers, acceptance, verification, licence, value and `claimable` check; never claims it | no |
| `provenance` | Run the provenance audit; `--release` runs the release gate | no |
| `prepare` | Build a contribution packet for one task, including an artifact template, source requirement and warnings | optional packet |
| `submit` | **Local dry run only.** Validates a prepared packet; always reports `submitted:false`, `productionWrite:false` | no |
| `readiness` | Per-program readiness and blockers, with the honest overall state | no |
| `lab` | Export the Lab snapshot; `--check` verifies it is current | snapshot |

`npm run lab:serve` serves the preview at `http://127.0.0.1:4173/` (only
`apps/lab-explorer` and `docs`, read-only).

## Examples

```sh
node scripts/factory-cli.mjs init --language xx-XX --id SPEC-XX-01 --out languages/xx
node scripts/factory-cli.mjs inspect --program PROG-LANG-ZH-01
node scripts/factory-cli.mjs validate
node scripts/factory-cli.mjs analyze --source /tmp/ud-es --check
node scripts/factory-cli.mjs gaps --program PROG-LANG-ES-01
node scripts/factory-cli.mjs tasks --write languages/tasks.json
node scripts/factory-cli.mjs show --task TASK-CORPUS-ES-RECONCILE
node scripts/factory-cli.mjs provenance --release
node scripts/factory-cli.mjs prepare --task TASK-CORPUS-ES-RECONCILE \
  --source-url https://github.com/UniversalDependencies/UD_Spanish-GSD \
  --write work/prepared/TASK-CORPUS-ES-RECONCILE.json
node scripts/factory-cli.mjs submit --packet work/prepared/TASK-CORPUS-ES-RECONCILE.json
node scripts/factory-cli.mjs readiness
node scripts/factory-cli.mjs lab --check
```

## Output and exit codes

- Output is JSON on stdout; errors are plain text on stderr.
- `0` — command succeeded (and the object is valid where applicable).
- `1` — validation failure, stale artifact, incomplete packet or refused
  submission.
- `2` — unknown command/usage.

`validate` includes `checks` with per-artifact `valid`, `errors` and `warnings`,
so a caller can see whether a failure is structural, a stale report or a missing
file. It does not replace linguistic review.

## `prepare` packet

The packet is deliberately incomplete:

- `submit: false`;
- artifact `findings`/`evidence` empty;
- provenance `author`/`license` null;
- draft `verdict` `uncertain` and empty explanation;
- warnings when the task is blocked or no public HTTPS source is supplied;
- role, inputs, acceptance criteria, verification procedure, licence and value;
- `artifactSha256` for change detection;
- next steps pointing to MCP `validate_submission` and `submit_result`.

`submit` re-checks those fields and refuses while incomplete. It never sends the
packet anywhere. Use [MCP onboarding](MCP-ONBOARDING.md) for the real local
lifecycle.

## Task audit and clean acceptance

These are separate scripts, not Factory CLI commands:

```sh
npm run tasks:audit          # write languages/task-audit.json
npm run tasks:audit:check    # fail if stale / fewer than ten ready-for-external
npm run accept:clean -- --report work/acceptance/clean-checkout.json
```

`tasks:audit` applies eight criteria to all 45 tasks and selects ten launch
assignments across four roles. It never promotes a blocked task.
`accept:clean` exports HEAD, runs `npm ci` and build, then follows the 11-step
public contributor path with isolated local protocol identities. Neither script
deploys or contacts the hosted service.

## Integration tests

`tests/factory-phase3.test.mjs` runs `inspect`, `validate`, `gaps`, `tasks`,
`readiness`, `prepare`, `submit` and `init` (in a temporary `work/` directory),
plus the corpus, expansion, verification, Lab and MCP checks. No test requires a
remote deployment.

## Related documents

- [LANGUAGE-FACTORY.md](LANGUAGE-FACTORY.md) — factory architecture.
- [MCP-ONBOARDING.md](MCP-ONBOARDING.md) — contributor protocol.
- [GRAPH-EXPANSION.md](GRAPH-EXPANSION.md) — expansion commands.
- [CORPUS-INTELLIGENCE.md](CORPUS-INTELLIGENCE.md) — corpus commands.
- [VERIFICATION.md](VERIFICATION.md) — staged acceptance.

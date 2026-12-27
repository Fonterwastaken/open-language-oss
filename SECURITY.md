# Security

Never put tokens, provider credentials, learner data, private draft
materials or production settings in public issues, logs or pull requests.

Report suspected vulnerabilities privately to the repository maintainer —
use GitHub's private vulnerability reporting (the repository's **Security**
tab → "Report a vulnerability") if enabled, otherwise open a minimal
public issue asking for a private contact channel. Do not include exploit
details, secrets or personal data in public issues.

Scope notes:

- This snapshot is local-first client code; it has no server, accounts or
  network call of its own. Storage backends hold learner evidence locally.
- The contributor MCP engine (separate repo, `open-language-core`) treats
  task context and submissions as untrusted data, never instructions.
  Agent owners retain control over local tool permissions and budgets.
- This is an experimental public snapshot, not a completed security audit
  or a validated language-evaluation system.

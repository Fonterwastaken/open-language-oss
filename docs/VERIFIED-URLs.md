# Verified URLs and evidence status

This table distinguishes a URL inspected in this workspace from a historical or
operator-reported claim. No hosted service was deployed or switched.

| URL | Status | Evidence / limitation |
| --- | --- | --- |
| `https://github.com/Fonterwastaken/open-language-oss` | **VERIFIED REPOSITORY** | Canonical public repository used for the integration PR and fetched PR heads. |
| `https://github.com/Fonterwastaken/open-language-oss/pull/4` | **OPEN INTEGRATION PR** | Inspected with `gh`; the exact final head and current CI run IDs are maintained on the PR. Earlier runs are not final-release evidence. |
| `https://github.com/Fonterwastaken/open-language-oss/pull/1` | **INTEGRATED ANCESTOR** | Actual head `eef67ddf1ebd7b70b8897743740b68e1fe36bcae` fetched and verified as an ancestor. |
| `https://github.com/Fonterwastaken/open-language-oss/pull/2` | **INTEGRATED** | Actual head `028eef472b6bc5a643c69caa5a09de98e01a35d1` fetched and merged locally. |
| `https://github.com/Fonterwastaken/open-language-oss/pull/3` | **INTEGRATED** | Actual head `a24aec5f3397dadb32ad30d7e958f5b0024af3cf` fetched and merged locally. |
| `http://127.0.0.1:8788/health` | **VERIFIED LOCAL ONLY** | Local reference server returned `0.2.0`; unauthenticated `/mcp` returned 401. Synthetic identities only. |
| `http://127.0.0.1:4173/apps/lab-explorer/` | **VERIFIED LOCAL STATIC SMOKE** | Returned 200; POST returned 405; snapshot and docs routes were readable. Not a browser acceptance test. |
| `https://open-language.pages.dev/learn` | **HISTORICAL / NOT RE-VERIFIED** | Historical learner beta URL from earlier reports. No current hosted response, deployment ID, audio, or browser behavior was verified. |
| `https://open-language-contributor-pilot.konradspyrka.workers.dev/mcp` | **HISTORICAL / NOT RE-VERIFIED** | Last documented hosted `0.1.0` endpoint. No current health/auth response, credential, private queue, or independent client session was verified. |
| `https://github.com/Fonterwastaken/open-language-core` | **TRANSITION REFERENCE** | Local `.core-sibling` used for the 24-file drift comparison. Core owner disposition and archival remain separate. |
| `https://github.com/UniversalDependencies/UD_Spanish-GSD` | **REGISTERED SOURCE REFERENCE** | Referenced by the corpus derivation and public assignments; its pinned source/licence metadata is recorded in `corpora/derived/ud-es-gsd.json`. Raw corpus text is not published here. |

Local URLs are for the developer's own machine only. Browser-facing application
code uses relative URLs; do not configure a public client to call a local
server. A URL being listed here does not authorize deployment, credential
issuance, public registration, or use of private data.

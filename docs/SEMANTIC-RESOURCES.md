# Semantic resource evaluation (adoption check, not an import)

No external lexical resource is bundled or treated as authoritative. This is an
evaluation frame for deciding what could be adopted, for which role, and with
which limits. **Verify the current version and licence at adoption.** Licences
and coverage change; a resource being “standard” does not make it correct for
every language or every learner.

| Resource | Useful role | Licence shape (verify at adoption) | Limits | Adoption checks |
| --- | --- | --- | --- | --- |
| **Universal Dependencies** | Cross-lingual morphosyntactic annotation, treebanks, dependency labels | Per-treebank; commonly Creative Commons variants, but not uniform across all treebanks | Syntax only, not semantics; treebank guidelines and coverage vary; low-resource languages may be absent | Per-treebank licence, version, annotation quality, domain and language variety; do not transfer labels as meanings |
| **FrameNet** | Frame/role descriptions and frame-to-lexeme evidence | Original FrameNet has its own citation/licence terms; translations and derivative frame projects vary | Originally English-centric; frame boundaries and coverage differ across languages; frames are analytic constructs | Frame version, language-specific frame projects, citation/licence terms; do not equate a frame with a universal concept |
| **WordNet** | Synsets, sense relations and lexical polysemy | Princeton WordNet has its own licence; other wordnets vary | Wordnets are language- and project-specific; sense inventories differ; not a translation dictionary | Per-wordnet licence and version; sense alignment evidence; avoid assuming one synset per concept |
| **Concepticon** | Concept lists and cross-list mapping for elicitation and comparison | Verify the Concepticon data licence and cite the concept-list version | A concept list is not a lexicon; glosses and list membership involve decisions; coverage varies | Concept-list version, source lists, licence, mapping certainty; keep source language and elicitation context |
| **Wikidata** | Identifiers and statements for entities, places, people and some lexical data | Wikidata data is commonly CC0, but check the item/revision and attribution norms | Community-edited, uneven quality; not a linguistic authority; identifiers may change or be disputed | Item revision, property semantics, licence/attribution, vandalism checks; never use an ID as proof of sense equivalence |
| **OntoLex-Lemon** | A model/vocabulary for publishing lexical data (lexical entries, senses, forms, translation, etymology) | W3C specification has its own document licence; the actual lexicon data has a separate licence | A representation standard, not a dataset or truth claim; mappings still need evidence | W3C specification version, serialization, licence of the actual lexical resource, validation tools |

## How this phase uses them

- `ExternalIdentifier` records a scheme, ID and status `verified`, `unverified`
  or `deprecated`, plus a note. Unverified IDs produce a graph gap.
- No external ID is shipped as verified in the fixtures.
- `partially-equivalent` and `contested` mappings are first-class; a fixture
  does not silently collapse them into translation.
- Shared concepts are a research convenience. Language-specific concepts are
  explicitly tagged.
- Translation remains optional learner support, never the semantic backbone.

## Open questions for adoption

1. Which resource version and licence applies to each language variety?
2. Who is qualified to review the mapping, and what evidence counts?
3. How are many-to-many sense mappings represented without forcing a pivot?
4. How are culture-specific concepts, taboos and register restrictions kept
   visible rather than normalised away?
5. How do we test that a mapping helps learners rather than merely pleasing
   annotators?

Until these are answered for a specific resource and language, the graph keeps
the mapping as a hypothesis with limitations.

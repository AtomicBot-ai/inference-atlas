# Dossier evidence
A decision ID is immutable and unique within its project. New decisions receive a fresh ID; never renumber them. The saved legacy anchor preserves published URLs. Old edges can resolve by decision_title alone. Current edges locate a decision by project_id and decision_id. The build resolves the title for display.

Relation describes what the cited record establishes. All migrated and new links in this edition use documents, editorial, dossier-only and documented. Their locator points at the exact reviewed decision. Its body contains the scope and limitations; the project's sources are reading leads. This edition claims no external recheck date, independent reproduction or blanket project support. A decision may also carry a concise scope field. The build propagates that scope to linked evidence unless an edge supplies a narrower scope. Optional checked_at, as_of and scope should only be recorded with a supporting source. Historical or uncertain status is distinct from documented.

Coverage is an exhaustive project-ID map. Mapped means at least one linked decision. Insufficient evidence means this review found no mapping to the current vocabulary. No entry asserts lack of support. Optional comparison assessments can record not_applicable or explicitly_unsupported for a project/mechanism pair. Each requires a nonempty scope, matching dossier decision and a listed source URL. The current edition contains zero such assessments. Stages and bottlenecks own the mechanism memberships. The graph and comparison derive their relationships from these same records.

## Project classification

The nine editorial categories locate projects on the original map. Every catalog project also has a `facets` object. The independent dimensions, stable value IDs, cardinality and EN/RU labels are declared in `content/classification.json`.

- `type` and `maturity` are single IDs. The role describes the reviewed artifact. Maturity describes the evidence for running or operating it.
- `generation`, `architecture` and `directions` are nonempty arrays of distinct IDs. Use `["unknown"]` for an unestablished dimension. A recurrent model can generate autoregressively, and one runtime can support multiple model architectures.
- A known maturity requires `maturity_evidence` with an HTTPS source and concrete `en` and `ru` observations. A repository's stars do not establish operational readiness.
- A relationship of type `backend` points from the integrated backend to the consumer, with the same source and translation requirements as other curated edges. Cluster membership does not create edges.
- New bilingual dossiers keep the existing English `summary`, `fit`, decision `title` and `body`. The optional corresponding `*_ru` fields localize the same record and preserve its decision ID. Architectural comparison cells reference these IDs. Legacy records continue to resolve through their stable and historical anchors.

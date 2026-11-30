# R11 preview — human-first graph and memory chapter

Base: R10 commit 663eae768fabfedfbdb78dda2849e4f6f767944c. This is a working UI prototype, not the final site-wide redesign.

- graph.html opens code-lineage families, with typed directed edges, search across the existing catalog, keyboard-selectable nodes, zoom, project inspector, links to sources, and similar documented mechanisms. The old knowledge graph remains evidence-graph.html; old mechanism/bottleneck/stage fragment links redirect there.
- study.html is a first illustrated memory chapter, with an interactive KV sizing example and page allocation demonstration. Existing learn.html is preserved as the technical reference.
- content/relationships.json: 34 relationship annotations across five curated ecosystem views, carried over from R10 sources, not fresh upstream verification. Similar mechanisms are computed separately and never treated as forks.
- Each dossier includes an ecosystem graph, direct relationships, expandable family branches and similar projects with documented shared mechanisms.
- No new projects or dependencies. Existing data and historical anchors preserved.

Before merging, run the full build, Python tests, Node syntax checks, and browser checks on the actual checkout. Review upstream sources, especially Edge0's partial backend lineage. Prior browser checks were on a reduced fixture, not the full checkout. Approve visual design before expanding the remaining chapters. No deployment without review.

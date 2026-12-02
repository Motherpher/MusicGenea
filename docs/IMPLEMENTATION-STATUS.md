# MusicGenea implementation status · 2026-12-02

## Baseline implementation
MG-WP01: ontology, relationship taxonomy, source/HARP rules, cultural integrity, schemas and work-package specification.
MG-WP02: three research corridors, seeded genres and contextual entities, source ledger, supported-claim ledger, claim evidence and unresolved candidate queue.
MG-WP03: interactive static atlas, canonical graph compiler, reproducible JSON export, integrity tests, CI and operating procedure.

## Distinguish progress from acceptance
- DEFINED: three WPs specified.
- IMPLEMENTED: files written to repository and accepted by GitHub.
- TESTED: only after tests actually run and produce a passing result.
- MERGED: only when the commit is verified on main.
- DEPLOYED: **NOT CLAIMED**. No GitHub Pages or production URL verified.
- RESEARCH-ACCEPTED: **NOT CLAIMED**. Full RefA and human editorial clearance outstanding.
- DEVOPS-ACTIVATED: **NOT CLAIMED**. FFOS remains optional and Director-controlled.

## Evidence limitations
The 19 SUPPORTED pilot claim records are source-linked, but several source access levels are excerpt/abstract only. The word SUPPORTED denotes a provisional research claim state here, not final external publication clearance. Full source reading and adversarial cultural review remain necessary.

## Staging correction
Candidate genres are stored in data/staging/candidate_genres.csv rather than the canonical export. Candidate relationships can reference staged IDs; they remain absent from the published graph. Canonical and staging IDs must not collide. This separation is verified in tests/test_pipeline.py.

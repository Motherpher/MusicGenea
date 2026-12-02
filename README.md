# MusicGenea — Global Music Genealogy Atlas

**Status:** implementation alpha · **Owner:** Motherpher · **Programme:** MG-PROG-001

An open-ended, source-linked research graph of musical genealogy, cultural transmission, scenes, technologies and sonic affinity. Genre trees are *views* of the research graph, not its underlying ontology.

## What exists
- **WP01:** formal entity and relationship model, claim status discipline, source and cultural-integrity rules.
- **WP02:** three research corridors, canonical and candidate data, claim-to-source evidence, deterministic compiler and validator.
- **WP03:** offline-capable, responsive interactive atlas with network, timeline, search, filters, source inspection and accessible textual fallback.

No historical link is created merely because two genres sound similar. Records represent qualified research claims, not immutable truth. The graph can grow without a fixed ceiling.

## Run locally
Requires Python 3.10+ and a browser. No npm dependencies.

```bash
python3 scripts/validate.py
python3 scripts/build.py
python3 -m http.server 8000
# visit http://localhost:8000/app/
```

The build reads CSV files in `data/canonical/` and emits `app/graph.json`. All exported edges are supported published claims. Candidate and contested claims remain visible only in research inventory until separately approved.

## Navigation
- `docs/ONTOLOGY.md`: entity and historical relationship semantics
- `docs/REFERENCE-LANDSCAPE.md`: comparison of supplied music-map, jazz-tree and community references
- `docs/SOURCE-PROTOCOL.md`: HARP-aligned evidence audit and rights
- `docs/CULTURAL-INTEGRITY.md`: representation and non-extractive practices
- `docs/RESEARCH-CORRIDORS.md`: source-grounded initial corridors and limitations
- `docs/OPERATIONS.md`: data-entry to publication lifecycle, governance and commands
- `docs/USER-GUIDE.md`: navigation and evidence inspection instructions
- `docs/ATLAS-UX.md`: implemented and future product interaction contract
- `docs/WORK-PACKAGES.md`: MG-WP01–03 scope and acceptance
- `data/`: canonical, staging and provenance
- `scripts/`: zero-dependency build and tests
- `app/`: interactive atlas

## Source governance
The repository retains `.cdx/anchor.json`, `.ffos/devops-hook.json`, and `.ff-brand/` as-is. FFOS DevOps activation is optional/Director-controlled. No runtime, public release, certification or permission to write external systems is inferred from these files. See `docs/OPERATIONS.md`.

## Licensing
**No blanket open-data license is declared.** Original code, original documentation, historical assertions, sourced third-party data and media have different rights. See `docs/SOURCE-PROTOCOL.md`. Reference sites (Musicmap, Jazz Story, Reebee, Rate Your Music) are research inspirations, not copied datasets.

## Current limitations
The current source-linked corpus is a **selective pilot**, not exhaustive global coverage. Some genre records are contextual candidates with no publishable edges. Emergence dates are coarse estimates, not exact inventions. No automated background harvester or production deployment is claimed.

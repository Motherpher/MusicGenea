# MG-WP03 · Operations and publication

## Running
- `python3 scripts/validate.py`: checks structural integrity, relationship types, foreign keys, candidate separation, supporting source links, dates and access-state labels.
- `python3 -m unittest discover -s tests -v`: baseline and negative-path tests.
- `python3 scripts/build.py`: reproducible export to `app/graph.json`.
- `python3 -m http.server 8000`: visit `http://localhost:8000/app/`.
No credentials and no external API calls are required to run the pilot.

## Research intake
1. Add discovery to `data/staging/candidate_claims.csv` with source and question.
2. Resolve names against existing stable IDs; never reassign IDs.
3. Collect primary or scholarly material, language and access state.
4. Compose narrow claims, link evidence and independently assess chronology.
5. Apply MinRA for drafts and full RefA before external publication.
6. Move to canonical only after documented review; preserve prior claims as SUPERSEDED rather than delete.
7. Validate and rebuild, inspect visual effects and notes, issue reviewed PR.
8. Version snapshot for material changes; release only with relevant authorization.

## Governance
- `.cdx/anchor.json` remains CDX estate attachment; do not modify or weaken it.
- `.ffos/devops-hook.json` has OFFER_ONLY optional activation; user's approval to execute this programme does not automatically invoke optional FFOS process authorization.
- `.ff-brand/` remains in its named-room scope; independent research design does not automatically inherit external corporate brand rules.
- Public releases require research, rights and relevant Director/maintainer decisions.
- There is **no** automatically running harvester, background agent, API deployment or monitoring workflow.

## Research and technical status
The pilot is **RESEARCH_ALPHA_NOT_EDITORIALLY_CLEARED**. Sources with ABSTRACT_READ or SEARCH_EXCERPT_REVIEWED cannot be described as fully audited. GitHub CI green proves structural checks; it does not certify historical truth.

## Roadmap after alpha
1. Full RefA audit of pilot source excerpts and contested items.
2. Expand scene/artist/recording and geographical entity events.
3. Add source-licensed community contributions and moderated reviews.
4. Benchmark network performance with 1k/10k node synthetic fixtures.
5. Add permitted provider ingestion under explicit rights and rate-limit contracts.
6. Add robust accessibility and release evidence.

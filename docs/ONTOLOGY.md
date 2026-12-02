# MG-WP01 · Ontology 1.0

## Principles
MusicGenea is a historical **property graph**. It is not a rooted taxonomic tree. Nodes have stable, opaque IDs and typed attributes; historical assertions are separate versionable claim records. A visual genealogy is an intentionally reduced projection. Cycles, multiple ancestors, scene-mediated transmission and unresolved origin questions are legitimate.

## Entities
- GENRE: historically situated, socially negotiated musical category.
- SUBGENRE: identity within a broader genre; this is a classification, not a causal lineage.
- STYLE: trans-genre musical practices.
- SCENE: social network of practice, clubs, venues, participants and institutions.
- PERSON / COLLECTIVE: creative participants and groups.
- PLACE / VENUE: geographical or institutional sites, multiple roles (emergence, development, diffusion).
- RECORDING / RELEASE: recorded performance and its publication (not interchangeable).
- TECHNOLOGY: tools and systems shaping production, transmission or listening.
- FEATURE: musical characteristic such as rhythm or sound-design technique.
- EVENT: documented occurrence enabling or reflecting development.

The pilot `genres.csv` records GENRE, SUBGENRE and STYLE; additional entity files may be introduced by additive schema change.

## Relations and claims
See `config/relation-types.json` for machine keys. Type is not claim status.
- GEN: demonstrable direct musical lineage (causal).
- FND: foundational historical influence, not necessarily a descendant.
- HYB: contributory hybridization; preferably model shared emergence event where important.
- RHY: documented rhythmic transfer.
- SON: sonic/arrangement influence, not sufficient to assert direct descent.
- PRD: production practice transfer.
- TEC: technology enabled a practice.
- SCN: transfer via social scenes, DJs, clubs or infrastructure.
- MIG: migration/diaspora transmission.
- SAM: actual sampling connection between recordings.
- XPL: later cross-pollination between already established practices.
- REV: revival/reinterpretation.
- REA: reaction/counter-genre formation.
- AFF: perceived similarity with **no** demonstrated causation.
- ISA: taxonomic membership; **not** genealogical descent.

CON is **not** a relationship type: `CONTESTED` is an epistemic claim status. This prevents mixing epistemic judgement with causal semantics.

## Claim lifecycle
PROPOSED -> UNDER_REVIEW -> SUPPORTED | CONTESTED | REFUTED | WITHDRAWN.
SUPPORTED -> SUPERSEDED when better evidence changes interpretation.
All dispositions remain in history. Do not remove rejected or superseded claims; rebuild projections using SUPPORTED only. Any change to a SUPPORTED claim requires source review and changelog entry.

## Temporal model
Preserve earliest_attestation, emergence interval, recognition interval, diffusion and revival periods separately when evidence permits. No invented exact year. An interval is not a point. `start_year` in the small pilot is deliberately an approximate visualization anchor, and `date_basis` must explain it. `end_year` may be empty (open interval). Claims have a contextual period; a genre's date need not equal a relation's date.

## Geographic model
Geography is multi-valued and role-based: emergent_at, developed_at, transmitted_through and reinterpreted_at. The pilot has an initial `region` and `place` for navigation; these are not assertions of exclusive or singular origins. Later data must not rewrite multi-location histories into single country origin.

## Evidentiary logic
A source has credibility, access, rights and independence metadata. A claim has a status and confidence, separate from the source's grade. Evidence has an explicit support stance and locator. Two articles citing one interview are not independent confirmations. Sound similarity alone can justify AFF, never GEN.

## Validation invariants
1. IDs are stable and unique; no display label acts as a primary key.
2. All claim endpoints resolve.
3. All SUPPORTED causal claims have at least one linked attributable supporting source.
4. Supported edges are directional unless the type declares otherwise.
5. Candidate claims never compile as canonical graph edges.
6. Source content is linked, never reproduced as copied full texts.
7. Multiple sources and multiple parents are allowed.
8. Superseding a claim must preserve its prior record in revisions.

## Negative examples
- `Miami Bass -> Funk Carioca [AFF]` does not replace documented FND evidence.
- `Baltimore Club -> Funk Carioca [GEN]` cannot be assumed from contemporary DJ mixes.
- `Kuduro -> Gqom [GEN]` requires documented transmission, not simply similar aggressive percussion.
- `Dangdut Koplo ISA Dangdut` is a classification; `Dangdut -> Dangdut Koplo [GEN]` must be separately sourced.

# MG-WP01 · Source protocol (HARP alignment)

**Authority:** Pius System Codex 5.0 Appendix O (HARP): identify original sources; read and verify; cite with author, date, relevant section/page where available, full URL and access date; manually assess relevance; exclude unsuitable material. Apply RefA before public release; MinRA in iterative drafts. This local method does not claim that a full audit has been performed by merely storing citations.

## Source grading
A primary practitioner testimony or contemporaneous archive; B peer-reviewed research, institutionally curated original scholarship; C credible method-explicit reporting or specialist research; D unverified commentary or discovery signal. The letter describes *source context*, not whether any given claim is true. Set `verified_access` to an actual observation, not an inference.

## Claim review
1. Form the narrowest causal proposition (who/what influenced whom, when, by which mechanism).
2. Retrieve and read supporting passages. Capture exact page/paragraph/section in `claim_evidence.csv`.
3. Check chronology, geography, local terms and competing explanations.
4. Identify repeated citations of a common underlying interview.
5. Distinguish SUPPORTED, CONTESTED, PROPOSED, REFUTED, SUPERSEDED.
6. Write a concise, *original* contextual synthesis; do not copy source prose.
7. Run `python3 scripts/validate.py`; keep a revision record.
8. Publish only after appropriate intellectual, technical and rights review.

## Metadata
Source ID, author, year, title, publisher, full URL, accessed date, grade, rights/access class, verification status. Claim evidence must include source ID, stance (SUPPORTS|CONTRADICTS|QUALIFIES), locator and interpretation.

## Data acquisition and reuse
- MusicBrainz core data is CC0; supplementary data is CC BY-NC-SA 3.0. Determine which dataset and licence apply **before ingestion**.
- MusicBrainz API requires identification and at most one call per second. No scheduled importer is activated by this repo.
- Musicmap, Reebee and commercial websites are reference material for original research, not authorised bulk-copy datasets.
- Rate Your Music: automated acquisition and redistribution on HOLD pending separately documented permissions.
- Journals, interviews and oral histories: store bibliographic metadata, short original summaries and pointers, not full copyrighted texts.
- No audio, album art or artist photography is embedded without explicit rights evidence.

## Copyright and data provenance
This repo presently declares **no blanket licence**. Adding an OSS code licence does not confer rights to third-party texts/images or inferred historical data. Document future per-folder licence boundaries before release.

## Harvard reference pattern
Author (Year) *Title*. Publisher/site. Available at: full URL (Accessed: YYYY-MM-DD). Include section/page/paragraph in evidence locator where available. Unknown author or publication date is explicitly marked.

## Core references
- MusicBrainz (n.d.) *Data License*. https://musicbrainz.org/doc/About/Data_License (Accessed: 2026-12-02).
- MusicBrainz (n.d.) *MusicBrainz API*. https://musicbrainz.org/doc/MusicBrainz_API (Accessed: 2026-12-02).
- Pius System Codex 5.0, Appendix O, user-supplied governing protocol.

# MusicGenea — User guide (research alpha)

## Start locally
Download or clone the repository. Run:
```bash
python3 scripts/validate.py
python3 scripts/build.py
python3 -m http.server 8000
```
Then open `http://localhost:8000/app/`. Opening `index.html` directly from disk may block `fetch('./graph.json')` due to browser security; use the local server.

## Explore
1. The default **Network** view shows the Black Atlantic corridor.
2. Select **Jazz evolution** or **Indonesian dangdut** in Research corridor to change scope, or choose **All corridors** for the complete pilot.
3. Switch **Timeline** for approximate chronology or **Regions** for geographic-grouped lanes. Regions are *not* a travel/coordinate map.
4. Choose **Connection** to show one historical claim type; choose **Confidence** to filter HIGH or MEDIUM.
5. Search by label, place, alias, region or summary. Matching nodes and their immediate connections remain.
6. Click a node to inspect description, context and sourced relationships.
7. Click a link to read a claim's exact mechanism, period, confidence and bibliographic evidence links.
8. Use the plain-text directory below the graph for keyboard-accessible node selection.
9. Use + / − / home to zoom/reset; wheel to zoom, drag empty graph space to pan.
10. **Export SVG** downloads the currently filtered graph drawing, not the entire corpus or source documents.

## How to interpret a line
- Directional arrow: stated historical relation, not a proof of sole authorship or exclusive ancestry.
- Green: provisionally HIGH confidence based on the pilot claim state.
- Amber dashed: MEDIUM confidence; research context is less certain.
- Dashed node outline: contextual entity (e.g. scene, venue, producer), not a genre.
- No line: **absence of a supported pilot claim**, not proof of no influence.

## Critical research caveat
This is a pilot with incomplete historical RefA source audit; do not treat graph relationships as independently certified academic conclusions. Unresolved proposed historical connections live in `data/staging/` and are intentionally not drawn as supported edges.

## Update data
See `docs/OPERATIONS.md`. Add claims with exact source locators, pass review, preserve old IDs and rebuild exports. **Never edit `app/graph.json` manually**; it is generated from canonical CSV tables.

## Known limitations
- Geography uses coarse regional grouping; not an actual map of clubs or venues.
- No automatic syncing, scraping, server database or background monitoring.
- Graph layout intentionally simplified for a small pilot; performance with thousands of nodes is not yet demonstrated.
- WCAG 2.2 AA conformance is a target, not a verified certification.

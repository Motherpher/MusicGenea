#!/usr/bin/env python3
"""Compile canonical MusicGenea CSV sources to deterministic static graph export."""
import json
from pathlib import Path
from validate import ROOT, load_csv, validate

BASELINE = "MG-PILOT-2026-12-02"
def build(root=ROOT, output=None):
    root = Path(root)
    validate(root, quiet=True)
    data = root / "data/canonical"
    genres = load_csv(data / "genres.csv")
    entities = load_csv(data / "entities.csv")
    claims = load_csv(data / "claims.csv")
    sources = {x["id"]: x for x in load_csv(data / "sources.csv")}
    evidence = load_csv(data / "claim_evidence.csv")
    nodes = []
    for g in genres:
        nodes.append({
            "id":g["id"], "label":g["label"], "type":"GENRE", "corridor":g["corridor"],
            "region":g["region"], "place":g["place"],
            "start_year":int(g["start_year"]) if g["start_year"] else None,
            "date_basis":g["date_basis"], "summary":g["summary"],
            "aliases":g["aliases"].split("|") if g["aliases"] else [], "status":g["status"]
        })
    for e in entities:
        nodes.append({
            "id":e["id"], "label":e["label"], "type":e["type"], "corridor":e["corridor"],
            "region":e["region"], "place":e["place"], "start_year":None,
            "date_basis":"Contextual entity; historical dating requires event-level sources",
            "summary":e["summary"], "aliases":[], "status":"EVIDENCED"
        })
    edges = []
    for c in claims:
        if c["status"] != "SUPPORTED":
            continue
        provenance = []
        for e in evidence:
            if e["claim_id"] != c["id"]:
                continue
            s = sources[e["source_ref"]]
            provenance.append({
                "id":s["id"], "author":s["author"], "year":s["year"],
                "title":s["title"], "url":s["url"], "grade":s["grade"],
                "accessed":s["accessed"], "access_level":s["verified_access"],
                "locator":e["locator"], "stance":e["stance"]
            })
        edges.append({
            "id":c["id"], "from":c["from_id"], "to":c["to_id"], "type":c["relation"],
            "status":c["status"], "confidence":c["confidence"], "period":c["period"],
            "mechanism":c["mechanism"], "note":c["note"], "sources":provenance
        })
    payload = {
        "meta":{
            "id":BASELINE, "generated_from":"data/canonical",
            "release_status":"RESEARCH_ALPHA_NOT_EDITORIALLY_CLEARED",
            "node_count":len(nodes), "edge_count":len(edges),
            "research_note":"Supported pilot claims have source pointers; several are pending full HARP RefA review."
        },
        "nodes":sorted(nodes, key=lambda x:x["id"]),
        "edges":sorted(edges, key=lambda x:x["id"])
    }
    target = Path(output) if output else root / "app/graph.json"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Built {target}: {len(nodes)} nodes / {len(edges)} accepted edges")
    return payload

if __name__ == "__main__":
    build()

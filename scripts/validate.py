#!/usr/bin/env python3
"""Validate MusicGenea provenance and canonical CSV corpus. Python 3.10+; stdlib only."""
import csv
import json
import re
from collections import Counter
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
COLUMNS = {
    "genres": {"id", "label", "corridor", "region", "place", "start_year", "date_basis", "summary", "status"},
    "entities": {"id", "type", "label", "corridor", "region", "place", "summary"},
    "claims": {"id", "from_id", "to_id", "relation", "status", "confidence", "period", "mechanism"},
    "sources": {"id", "author", "year", "title", "url", "accessed", "grade", "rights", "verified_access"},
    "claim_evidence": {"id", "claim_id", "source_ref", "stance", "locator", "interpretation"},
}
CORRIDORS = {"black-atlantic", "jazz", "indonesia"}
STATUSES = {"PROPOSED", "UNDER_REVIEW", "SUPPORTED", "CONTESTED", "REFUTED", "SUPERSEDED", "WITHDRAWN"}
ACCESS = {"FULL_TEXT_READ", "ABSTRACT_READ", "SEARCH_EXCERPT_REVIEWED", "METADATA_ONLY"}

def load_csv(path):
    with open(path, newline="", encoding="utf-8-sig") as file:
        reader = csv.DictReader(file)
        rows = list(reader)
        if not reader.fieldnames or len(reader.fieldnames) != len(set(reader.fieldnames)):
            raise ValueError(f"{path}: missing or duplicate CSV headers")
        if any(None in r for r in rows):
            raise ValueError(f"{path}: inconsistent CSV columns")
        return rows

def validate(root=ROOT, quiet=False):
    root = Path(root)
    errors, warnings = [], []
    tables = {}
    for table, required in COLUMNS.items():
        path = root / "data" / "canonical" / (table + ".csv")
        if not path.exists():
            errors.append(f"Missing file: {path}")
            continue
        try:
            rows = load_csv(path)
        except (ValueError, OSError) as exc:
            errors.append(str(exc))
            continue
        tables[table] = rows
        if rows and (required - set(rows[0])):
            errors.append(f"{table}: missing fields {sorted(required - set(rows[0]))}")
        ids = [r.get("id", "") for r in rows]
        if len(set(ids)) != len(ids):
            errors.append(f"{table}: duplicate IDs")
        if any(not identifier for identifier in ids):
            errors.append(f"{table}: empty ID")
    if len(tables) != len(COLUMNS):
        raise ValueError("\n".join(errors))
    genres, entities, claims, sources, evidence = [tables[k] for k in COLUMNS]
    all_nodes = genres + entities
    node_ids = {r["id"] for r in all_nodes}
    if len(node_ids) != len(all_nodes):
        errors.append("Duplicate IDs across node tables")
    for g in genres:
        if not re.fullmatch(r"GEN-\d{6}", g["id"]):
            errors.append(f"{g['id']}: invalid genre ID")
        if g["corridor"] not in CORRIDORS:
            errors.append(f"{g['id']}: invalid corridor")
        if g["status"] not in {"CONTEXT", "EVIDENCED"}:
            errors.append(f"{g['id']}: invalid record status")
        if g["start_year"]:
            try:
                yr = int(g["start_year"])
                if not 1500 <= yr <= 2100:
                    raise ValueError
            except ValueError:
                errors.append(f"{g['id']}: invalid year")
        if not g["date_basis"].strip():
            errors.append(f"{g['id']}: missing date precision caveat")
    for e in entities:
        if not re.fullmatch(r"ENT-\d{6}", e["id"]):
            errors.append(f"{e['id']}: invalid entity ID")
        if e["corridor"] not in CORRIDORS:
            errors.append(f"{e['id']}: invalid corridor")
        if e["type"] not in {"SCENE", "PERSON", "COLLECTIVE", "PLACE", "VENUE", "RECORDING", "RELEASE", "TECHNOLOGY", "FEATURE", "EVENT"}:
            errors.append(f"{e['id']}: invalid entity type")
    refs = {s["id"]: s for s in sources}
    for s in sources:
        if not re.fullmatch(r"SRC-\d{6}", s["id"]):
            errors.append(f"{s['id']}: invalid source ID")
        if urlparse(s["url"]).scheme not in {"https", "http"}:
            errors.append(f"{s['id']}: source URL missing")
        if s["grade"] not in {"A", "B", "C", "D"}:
            errors.append(f"{s['id']}: invalid source grade")
        if s["verified_access"] not in ACCESS:
            errors.append(f"{s['id']}: invalid access observation")
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", s["accessed"]):
            errors.append(f"{s['id']}: malformed access date")
    valid_types = set(json.loads((root / "config" / "relation-types.json").read_text(encoding="utf-8"))["types"])
    supported_ids = set()
    for c in claims:
        if not re.fullmatch(r"CLM-\d{6}", c["id"]):
            errors.append(f"{c['id']}: invalid claim ID")
        if c["from_id"] not in node_ids or c["to_id"] not in node_ids:
            errors.append(f"{c['id']}: missing node endpoint")
        if c["from_id"] == c["to_id"]:
            errors.append(f"{c['id']}: self relationship requires explicit review")
        if c["relation"] not in valid_types:
            errors.append(f"{c['id']}: unknown relationship type")
        if c["status"] not in STATUSES:
            errors.append(f"{c['id']}: unknown status")
        if c["confidence"] not in {"HIGH", "MEDIUM", "LOW", "UNRESOLVED"}:
            errors.append(f"{c['id']}: invalid confidence")
        if c["status"] == "SUPPORTED":
            supported_ids.add(c["id"])
            if c["confidence"] == "UNRESOLVED":
                errors.append(f"{c['id']}: supported but confidence unresolved")
    seen_ev = set()
    evidence_by_claim = {}
    for e in evidence:
        if not re.fullmatch(r"EVD-\d{6}", e["id"]):
            errors.append(f"{e['id']}: invalid evidence ID")
        if e["claim_id"] not in {c["id"] for c in claims}:
            errors.append(f"{e['id']}: evidence references missing claim")
        if e["source_ref"] not in refs:
            errors.append(f"{e['id']}: evidence references missing source")
        if e["stance"] not in {"SUPPORTS", "QUALIFIES", "CONTRADICTS"}:
            errors.append(f"{e['id']}: unknown evidence stance")
        if not e["locator"].strip():
            errors.append(f"{e['id']}: missing source locator")
        evidence_by_claim.setdefault(e["claim_id"], []).append(e)
        if (e["claim_id"], e["source_ref"], e["locator"]) in seen_ev:
            warnings.append(f"{e['id']}: repeated source and locator")
        seen_ev.add((e["claim_id"], e["source_ref"], e["locator"]))
    for claim_id in supported_ids:
        linked = evidence_by_claim.get(claim_id, [])
        if not any(e["stance"] == "SUPPORTS" for e in linked):
            errors.append(f"{claim_id}: SUPPORTED claim missing supporting evidence")
        if any(refs[e["source_ref"]]["grade"] == "D" for e in linked if e["stance"] == "SUPPORTS"):
            warnings.append(f"{claim_id}: D-grade source needs non-load-bearing review")
        if any(refs[e["source_ref"]]["verified_access"] != "FULL_TEXT_READ" for e in linked):
            warnings.append(f"{claim_id}: complete RefA source audit pending")
    staged_genres_path = root / "data/staging/candidate_genres.csv"
    staged_ids = set()
    if staged_genres_path.exists():
        staged_genres = load_csv(staged_genres_path)
        staged_ids = {row["id"] for row in staged_genres}
        if len(staged_ids) != len(staged_genres):
            errors.append("Staging genres: duplicate IDs")
        if staged_ids & node_ids:
            errors.append("Staging genres: canonical ID collision")
        for genre in staged_genres:
            if genre["status"] != "CANDIDATE":
                errors.append(f"{genre['id']}: staging genre must have CANDIDATE status")
    cand_path = root / "data/staging/candidate_claims.csv"
    if cand_path.exists():
        candidates = load_csv(cand_path)
        for c in candidates:
            if c["status"] == "SUPPORTED":
                errors.append(f"{c['id']}: staging claim cannot be SUPPORTED")
            if c["from_id"] not in node_ids | staged_ids or c["to_id"] not in node_ids | staged_ids:
                errors.append(f"{c['id']}: staging endpoint invalid")
            if c["relation"] not in valid_types:
                errors.append(f"{c['id']}: staging relation invalid")
    if errors:
        raise ValueError("DATA QA FAILED:\n" + "\n".join(" - " + e for e in errors))
    report = {"nodes": len(all_nodes), "genres":len(genres), "claims":len(claims), "supported":len(supported_ids), "evidence":len(evidence), "sources":len(sources), "warnings":sorted(set(warnings))}
    if not quiet:
        print(json.dumps(report, indent=2, ensure_ascii=False))
        print("PASS: referential/schema integrity; editorial RefA is NOT implied")
    return report

if __name__ == "__main__":
    validate()

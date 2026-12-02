import csv
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from validate import validate, load_csv
from build import build

class CorpusTests(unittest.TestCase):
    def test_baseline_validates(self):
        report = validate(quiet=True)
        self.assertGreaterEqual(report["genres"], 40)
        self.assertGreaterEqual(report["supported"], 10)
        self.assertGreaterEqual(report["evidence"], report["supported"])

    def test_export_reproducible(self):
        with tempfile.TemporaryDirectory() as t:
            one, two = Path(t)/"a.json", Path(t)/"b.json"
            build(output=one)
            build(output=two)
            self.assertEqual(one.read_bytes(), two.read_bytes())
            graph = json.loads(one.read_text())
            self.assertEqual(graph["meta"]["edge_count"], len(graph["edges"]))
            self.assertTrue(all(x["status"] == "SUPPORTED" and x["sources"] for x in graph["edges"]))
            self.assertTrue(all(x["id"].startswith("GEN-") or x["id"].startswith("ENT-") for x in graph["nodes"]))

    def test_canonical_excludes_candidates(self):
        genres = load_csv(ROOT/"data/canonical/genres.csv")
        staged = load_csv(ROOT/"data/staging/candidate_genres.csv")
        self.assertTrue(all(g["status"] != "CANDIDATE" for g in genres))
        self.assertTrue(all(g["status"] == "CANDIDATE" for g in staged))
        self.assertFalse(set(g["id"] for g in genres) & set(g["id"] for g in staged))

    def test_reject_duplicate_genre_ids(self):
        with tempfile.TemporaryDirectory() as t:
            tmp = Path(t)
            shutil.copytree(ROOT/"data", tmp/"data")
            shutil.copytree(ROOT/"config", tmp/"config")
            path = tmp/"data/canonical/genres.csv"
            rows = load_csv(path)
            with path.open("a", encoding="utf-8", newline="") as f:
                w = csv.DictWriter(f, fieldnames=rows[0].keys())
                w.writerow(rows[0])
            with self.assertRaisesRegex(ValueError, "duplicate IDs"):
                validate(tmp, quiet=True)

    def test_reject_unsupported_supported_claim(self):
        with tempfile.TemporaryDirectory() as t:
            tmp=Path(t)
            shutil.copytree(ROOT/"data", tmp/"data")
            shutil.copytree(ROOT/"config", tmp/"config")
            path=tmp/"data/canonical/claim_evidence.csv"
            rows=load_csv(path)
            kept=[r for r in rows if r["claim_id"]!="CLM-000005"]
            with path.open("w", encoding="utf-8", newline="") as f:
                w=csv.DictWriter(f, fieldnames=rows[0].keys())
                w.writeheader(); w.writerows(kept)
            with self.assertRaisesRegex(ValueError, "missing supporting evidence"):
                validate(tmp, quiet=True)

if __name__ == "__main__":
    unittest.main()

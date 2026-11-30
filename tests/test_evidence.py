import copy
import unittest

from build import read_json
from learning import resolve_evidence, validate_learning


class EvidenceTests(unittest.TestCase):
    def test_legacy_and_stable_resolution(self):
        decision = {"id":"existing", "title":"Previously published"}
        dossier = {"decisions":[decision]}
        for edge in ({"decision_id":"existing"}, {"decision_title":"Previously published"}):
            self.assertIs(resolve_evidence(edge, dossier),decision)

    def test_title_edit_preserves_old_evidence_and_anchor(self):
        decision = {"id":"d01", "title":"A corrected title", "legacy_anchor":"decision-original-title"}
        for edge in ({"decision_title":"Original title"}, {"decision_id":"d01","decision_title":"Original title"}):
            self.assertIs(resolve_evidence(edge, {"decisions":[decision]}),decision)

    def test_invalid_locators_and_coverage(self):
        data = read_json("learning.json")
        for field in ("locator","coverage"):
            with self.subTest(field=field), self.assertRaises(ValueError):
                changed = copy.deepcopy(data)
                if field == "locator":
                    changed["mechanisms"][0]["implementations"][0]["locator"] = "missing"
                else:
                    changed["coverage"].pop("vllm")
                validate_learning(changed, read_json("data.json"), read_json("dossiers.json"))

    def test_source_must_belong_to_the_resolved_decision(self):
        data = read_json("learning.json")
        dossiers = read_json("dossiers.json")
        edge = next(edge for m in data["mechanisms"] for edge in m["implementations"]
                    if edge.get("source_url") and edge.get("evidence_kind") != "editorial")
        dossier = dossiers[edge["project_id"]]
        decision = resolve_evidence(edge, dossier)
        elsewhere = next(url for _, url in dossier["sources"] if url not in decision["source_urls"])
        for source in (elsewhere, None):
            with self.subTest(source=source), self.assertRaisesRegex(ValueError, "Source does not match"):
                edge["source_url"] = source
                validate_learning(data, read_json("data.json"), dossiers)

    def test_unlisted_decision_source(self):
        dossiers = read_json("dossiers.json")
        dossiers["vllm"]["decisions"][0]["source_urls"] = ["https://example.org/elsewhere"]
        with self.assertRaisesRegex(ValueError, "unlisted source"):
            validate_learning(read_json("learning.json"), read_json("data.json"), dossiers)

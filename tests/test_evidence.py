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

import copy
import unittest

from build import read_json
from classification import validate_classification


class ClassificationTests(unittest.TestCase):
    def setUp(self):
        self.schema = read_json("classification.json")
        self.project = next(p for p in read_json("data.json")["projects"] if p["id"] == "llama-cpp")

    def test_multiple_architectures_with_one_generation_paradigm(self):
        validate_classification(self.schema, [self.project])
        self.assertIn("ssm", self.project["facets"]["architecture"])
        self.assertIn("autoregressive", self.project["facets"]["generation"])

    def test_invalid_or_ambiguous_facets(self):
        for key, value in [("type", ["runtime"]), ("generation", "diffusion"),
                           ("architecture", ["unknown", "ssm"]), ("directions", ["typo"])]:
            with self.subTest(key=key), self.assertRaises(ValueError):
                project = copy.deepcopy(self.project)
                project["facets"][key] = value
                validate_classification(self.schema, [project])

    def test_maturity_requires_evidence(self):
        project = copy.deepcopy(self.project)
        project.pop("maturity_evidence")
        with self.assertRaises(ValueError):
            validate_classification(self.schema, [project])

    def test_reviewed_catalog_and_conditional_paths(self):
        projects = read_json("data.json")["projects"]
        by_id = {project["id"]: project["facets"] for project in projects}
        self.assertEqual(by_id["ggml"]["generation"], ["caller-defined"])
        self.assertEqual(by_id["layerskip"]["directions"], ["layer-skipping", "speculation"])
        self.assertIn("expert-offload", by_id["ssd-llama"]["directions"])
        self.assertNotIn("layer-skipping", by_id["ssd-llama"]["directions"])
        self.assertIn("expert-pruning", by_id["polystrata"]["directions"])
        self.assertIn("expert-routing", by_id["deepep"]["directions"])
        self.assertIn("activation-sparsity", by_id["powerinfer"]["directions"])

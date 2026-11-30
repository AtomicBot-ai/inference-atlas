import unittest
from comparison import comparison_data


class ComparisonAssessmentTest(unittest.TestCase):
    def test_negative_claim_requires_scoped_dossier_source(self):
        dossier = {"decisions":[{"id":"d01","body":"Device-specific limitation"}],
                   "sources":[["Reference","https://example.org/doc"]], "summary":"Example", "fit":"Scope"}
        assessment = {"project_id":"p", "mechanism_id":"m", "decision_id":"d01",
                      "source":"https://example.org/doc", "scope":"backend A", "status":"explicitly_unsupported"}
        config = {"presets":[], "scenarios":[], "assessments":[assessment]}
        learning = {"mechanisms":[{"id":"m","implementations":[]}]}
        self.assertEqual(comparison_data(config,learning,{"p":dossier},{})["assessments"],[assessment])
        for field, invalid in (("source","https://example.org/other"),("scope",""),("decision_id","missing")):
            bad = {**config, "assessments":[{**assessment, field:invalid}]}
            with self.subTest(field=field), self.assertRaises(ValueError):
                comparison_data(bad,learning,{"p":dossier},{})

import copy, json, unittest
from pathlib import Path
from relationships import validate_relationships
ROOT=Path(__file__).resolve().parents[1]
class RelationshipsTests(unittest.TestCase):
    def setUp(self):
        self.data=json.loads((ROOT/'content/relationships.json').read_text());self.catalog=json.loads((ROOT/'content/data.json').read_text())
    def test_valid(self):validate_relationships(self.data,self.catalog)
    def test_unknown_project(self):
        bad=copy.deepcopy(self.data);bad['edges'][0][0]='missing'
        with self.assertRaises(ValueError):validate_relationships(bad,self.catalog)
    def test_duplicate_edge(self):
        bad=copy.deepcopy(self.data);bad['edges'].append(bad['edges'][0])
        with self.assertRaises(ValueError):validate_relationships(bad,self.catalog)
    def test_bad_type(self):
        bad=copy.deepcopy(self.data);bad['edges'][0][2]='same-vibes'
        with self.assertRaises(ValueError):validate_relationships(bad,self.catalog)

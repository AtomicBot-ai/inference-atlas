import copy,json,unittest
from pathlib import Path
from learning import validate_learning,project_learning_links
ROOT=Path(__file__).resolve().parents[1]
def load(name):return json.loads((ROOT/'content'/name).read_text())
class LearningTests(unittest.TestCase):
    def setUp(self):self.data=load('learning.json');self.cat=load('data.json');self.dos=load('dossiers.json')
    def test_data(self):validate_learning(self.data,self.cat,self.dos)
    def test_bad_decision(self):
        bad=copy.deepcopy(self.data);bad['mechanisms'][0]['implementations'][0]['decision_title']='missing'
        with self.assertRaises(ValueError):validate_learning(bad,self.cat,self.dos)
    def test_bad_mechanism(self):
        bad=copy.deepcopy(self.data);bad['stages'][0]['mechanisms'].append('missing')
        with self.assertRaises(ValueError):validate_learning(bad,self.cat,self.dos)
    def test_duplicate_category(self):
        bad=copy.deepcopy(self.data);bad['stack'][0]['categories'].append(bad['stack'][1]['categories'][0])
        with self.assertRaises(ValueError):validate_learning(bad,self.cat,self.dos)
    def test_project_link(self):self.assertIn('../learn.html#mechanism-paged-kv',project_learning_links('vllm',self.data))

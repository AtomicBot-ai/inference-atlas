'use strict';
const DemoModels = (() => {
  function pages(step) {
    const owners = {};
    if (step < 3) owners.A = step ? [0, 1] : [0];
    if (step >= 2 && step < 4) owners.B = [0, 2];
    const references = [0, 0, 0];
    Object.values(owners).flat().forEach(page => references[page]++);
    return {owners, references, contents:['ABCD','E···','X···'].map((s,i) => references[i] ? s : '····')};
  }
  function batch(step) {
    const budget = 10;
    const decodes = [0,2,1,2][step];
    const remainingBefore = [17,17,9,0][step];
    const prefill = step ? Math.min(budget - decodes, remainingBefore) : 0;
    return {budget,decodes,prefill,remaining:remainingBefore-prefill};
  }
  function prefix(draft,target) {
    let count = 0;
    while (count < draft.length && count < target.length && draft[count] === target[count]) count++;
    return count;
  }
  function topExperts(scores,k) {
    return scores.map((score,id) => ({score,id})).sort((a,b) => b.score-a.score || a.id-b.id).slice(0,k).map(e => e.id);
  }
  return {pages,batch,prefix,topExperts};
})();
if (typeof module !== 'undefined') module.exports = DemoModels;

const assert = require('node:assert/strict');
const {pages,batch,prefix,topExperts} = require('../web/demo-models.js');
assert.deepEqual(pages(2).references,[2,1,1]);
assert.notEqual(pages(2).owners.A[1],pages(2).owners.B[1]);
assert.deepEqual(pages(3).contents,['ABCD','····','X···']);
assert.deepEqual(pages(4).references,[0,0,0]);
for (let step=0;step<4;step++) {
  const s=batch(step);
  assert.ok(s.prefill+s.decodes<=s.budget);
  assert.equal(s.remaining,[17,9,0,0][step]);
}
assert.equal(prefix('ABC','ABD'),2);
assert.equal(prefix('','ABC'),0);
assert.deepEqual(topExperts([.1,.9,.2,.8],2),[1,3]);

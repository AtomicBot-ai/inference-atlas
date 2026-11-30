/* Targeted corrections against a served dist. Optional third argument saves screenshots. */
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');
const [base, output, selectedChecks] = process.argv.slice(2);
const enabled = name => !selectedChecks || selectedChecks.split(",").includes(name);
const scenes = ['serial-frontier', 'masked-words', 'state-stream', 'context-selection',
  'latent-history', 'virtual-kv', 'specialized-engines'];

async function run(browser) {
  const page = await browser.newPage({viewport: {width: 1440, height: 960}, reducedMotion: 'reduce'});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const open = url => page.goto(new URL(url, base).href);
  async function facet(key, value) {
    await page.locator('.classification-controls').evaluate(el => { el.open = true; });
    await page.locator('[data-facet="' + key + '"]').selectOption(value);
  }
  async function shot(name, element) {
    if (!output) return;
    if (element) await element.scrollIntoViewIfNeeded();
    await (element || page).screenshot({path: path.join(output, name + '.png'), animations: 'disabled'});
  }

  if (enabled('sort')) {
    await open('index.html#directory');
    await page.locator('#directory-sort').selectOption('signal');
    const ids = [];
    for (;;) {
      ids.push(...await page.locator('#directory-body [data-open-id]').evaluateAll(rows => rows.map(r => r.dataset.openId)));
      if (await page.locator('#directory-next').isDisabled()) break;
      await page.locator('#directory-next').click();
    }
    const expected = await page.evaluate(() => {
      const order = ['rising', 'established', 'emerging', 'niche', 'unknown'];
      const rows = [...ATLAS_DATA.projects].sort((a,b) => order.indexOf(a.signal) - order.indexOf(b.signal) || a.name.localeCompare(b.name));
      return {ids: rows.map(p => p.id), unknown: rows.filter(p => p.signal === 'unknown').length};
    });
    assert.ok(expected.unknown > 0);
    assert.deepEqual(ids, expected.ids);
    console.log('signal sort across ' + ids.length + ' catalog rows');
  }

  if (enabled('graph')) {
    await open('graph.html#family=virtual-memory&project=vattention');
    await page.locator('#language-select').selectOption('ru');
    await facet('directions', 'scheduling');
    let selected = await page.locator('#lineage-svg .selected').getAttribute('data-project');
    assert.equal(selected, 'vllm');
    assert.equal(new URLSearchParams(new URL(page.url()).hash.slice(1)).get('project'), selected);
    assert.equal(await page.locator('#inspector h2').innerText(), 'vLLM');
    await page.locator('#family-title').evaluate(el => el.scrollIntoView({block:'start'}));
    await shot('graph');
    await facet('directions', 'layer-skipping');
    assert.equal(await page.locator('#lineage-svg .selected').getAttribute('data-project'), 'layerskip');
    await facet('architecture', 'recurrent');
    assert.equal(await page.locator('#lineage-svg .graph-node').count(), 0);
    assert.match(await page.locator('#inspector').innerText(), /Нет проектов/);
    await facet('architecture', '');
    assert.equal(await page.locator('#lineage-svg .selected').getAttribute('data-project'), 'layerskip');
    await facet('directions', '');
    console.log('graph fallback within family, between families, empty and restored');
  }

  if (enabled('dossier')) {
    await open('projects/ggml.html');
    await page.locator('#language-select').selectOption('ru');
    await facet('type', 'kernel');
    const related = page.locator('.dr-similar');
    const actual = () => related.locator('.dr-related .dr-project').evaluateAll(links =>
      links.map(a => a.pathname.split('/').pop().replace('.html', '')));
    const allowed = await page.evaluate(() => ATLAS_DATA.projects.filter(p=>p.facets.type==='kernel').map(p=>p.id));
    const visible = await actual();
    assert.ok(visible.length);
    assert.ok(visible.every(id => allowed.includes(id)));
    const term = await related.locator('.dr-related .dr-project').first().innerText();
    await related.locator('input').fill(term);
    assert.deepEqual(await actual(), [visible[0]]);
    await related.locator('select').selectOption('inside');
    const inside = await actual();
    await related.locator('select').selectOption('outside');
    assert.equal(inside.length + (await actual()).length, 1);
    await related.locator('input').fill('');
    await related.locator('select').selectOption('all');
    await shot('related', related);
    await facet('type', '');
    await open('projects/ssd-llama.html');
    await page.locator('.dossier-classification summary').click();
    assert.equal(await page.locator('.dossier-classification dt').count(), 5);
    assert.match(await page.locator('.dossier-classification').innerText(), /выгрузка экспертов/i);
    await shot('classification', page.locator('.dossier-classification'));
    console.log('dossier classification and intersecting related-project filters');
  }

  if (enabled('mechanisms')) {
    await open('learn.html#mechanism-latent-kv');
    await page.locator('#language-select').selectOption('ru');
    const membership = await page.locator('.problem-group article').evaluateAll(cards => cards.map(c => c.id));
    assert.equal(membership.length, 74);
    assert.equal(new Set(membership).size, 74);
    assert.equal(await page.locator('#problem-links a').count(), 9);
    await page.locator('#mechanism-search').fill('latent-kv-no-such-mechanism');
    assert.equal(await page.locator('.problem-group:visible').count(), 0);
    await page.evaluate(() => { location.hash = 'mechanism-early-exit'; });
    await page.locator('#mechanism-early-exit').waitFor({state:'visible'});
    const link = await page.locator('#mechanism-early-exit a[href*="#decision-"]').first().getAttribute('href');
    await open(link);
    assert.equal(await page.locator(':target').count(), 1);
    await open('learn.html#mechanisms');
    await page.locator('#mechanisms-title').evaluate(el => el.scrollIntoView({block:'start'}));
    await shot('mechanisms');
    console.log('all mechanism anchors, group search, and direct decision links');
  }

  if (enabled('lecture')) {
    await open('lecture.html#alternative/serial-frontier');
    await page.locator('#language-select').selectOption('ru');
    for (const [index, scene] of scenes.entries()) {
      await open('lecture.html#alternative/' + scene);
      const img = page.locator('#visual img.technical-figure');
      await img.evaluate(el => el.decode());
      assert.match(await img.getAttribute('src'), new RegExp(scene + '\\.ru\\.svg$'));
      assert.ok((await img.getAttribute('alt')).length > 35);
      assert.ok(await img.evaluate(el => el.naturalWidth > 0 && el.clientWidth > 350));
      await shot('lecture-' + (index + 1) + '-' + scene, page.locator('section[aria-live]'));
    }
  }

  if (enabled('mobile')) {
    await open('lecture.html#alternative/serial-frontier');
    await page.setViewportSize({width:390,height:844});
    await page.locator('#language-select').selectOption('en');
    for (const scene of scenes) {
      await open('lecture.html#alternative/' + scene);
      const img = page.locator('#visual img');
      await img.evaluate(el => el.decode());
      assert.match(await img.getAttribute('src'), new RegExp(scene + '\\.en\\.svg$'));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    }
    await page.locator('#title').evaluate(el => el.scrollIntoView({block:'start'}));
    await shot('lecture-mobile');
    console.log('seven English figures without overflow at 390px');
  }

  assert.deepEqual(errors, []);
  await page.close();
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  try { await run(browser); } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

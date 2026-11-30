/* Targeted R12 navigation check against a served dist directory. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.argv[2];

async function exercise(browser, width, lang) {
  const context = await browser.newContext({viewport: {width, height: 900}, reducedMotion: 'reduce'});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  const open = path => page.goto(new URL(path, base).href);
  const facet = key => page.locator('[data-facet="' + key + '"]');
  async function controls() {
    const box = page.locator('.classification-controls');
    if (!await box.evaluate(el => el.open)) await box.locator('summary').click();
  }
  try {
    await open('index.html#directory');
    await page.locator('#language-select').selectOption(lang);
    await controls();
    await facet('generation').selectOption('diffusion');
    await facet('type').selectOption('serving');
    await page.locator('#directory-search').fill('sangam');
    assert.equal(await page.locator('#directory-body tr').count(), 1);
    await page.locator('#directory-body a[href="projects/sangam.html"]').click();
    await controls();
    assert.equal(await facet('generation').inputValue(), 'diffusion');
    const target = page.locator('.ps-open select');
    assert.deepEqual(await target.locator('option').evaluateAll(opts => opts.map(o => o.value).sort()), ['diffulex','sangam']);
    await target.selectOption('diffulex');
    await page.locator('.ps-open button').click();
    await page.waitForURL('**/projects/diffulex.html');
    assert.equal(await facet('type').inputValue(), 'serving');
    assert.match(await page.locator('.project-dossier-intro').innerText(), lang === 'ru' ? /обслуживает/ : /serves/);
    const decision = page.locator('#decision-d01 a').first();
    assert.match(await decision.getAttribute('href'), /\/blob\/[a-f0-9]{40}\//);
    await controls();
    await page.locator('.classification-controls button').click();
    await open('graph.html#family=virtual-memory&project=vattention');
    assert.ok(await page.locator('#lineage-svg [data-project="sarathi-serve"]').isVisible());
    assert.ok(await page.locator('#inspector a[href*="/vattention/blob/"]').first().isVisible());
    await controls();
    await facet('directions').selectOption('memory-virtualization');
    assert.equal(await page.locator('#lineage-svg [data-project]').count(), 1);
    await page.locator('.classification-controls button').click();
    await open('projects/rwkv-cpp.html');
    assert.ok(await page.locator('.dr-related a[href*="web-rwkv.html"]').first().isVisible());
    await page.locator('.dr-related a[href*="web-rwkv.html"]').first().click();
    await page.waitForURL('**/projects/web-rwkv.html');
    await open('compare.html');
    const groups = ['dInfer / Diffulex / Sangam / Fast-dLLM','RetroInfer / MInference / SparDA (NOSI backend)','llama.cpp / rwkv.cpp / web-rwkv','vLLM / vAttention'];
    for (const label of groups) {
      await page.locator('#presets a').filter({hasText: label}).click();
      await page.waitForFunction(expected =>
        document.querySelector('#mode').value === 'architecture' &&
        [...document.querySelectorAll('#matrix thead a')].map(a => a.textContent).join(' / ') === expected, label);
      assert.ok(await page.locator('#matrix a[href*="#decision-"]').count() >= 2);
    }
    await controls();
    await facet('architecture').selectOption('recurrent');
    const slot = page.locator('#slots select').last();
    assert.ok(await slot.locator('option[value="rwkv-cpp"]').count());
    assert.equal(await slot.locator('option[value="sangam"]').count(), 0);
    await page.locator('.classification-controls button').click();
    await open('lecture.html#alternative/serial-frontier');
    assert.equal(await page.locator('#scene-index option').count(), 7);
    for (let i = 0; i < 7; i++) {
      await page.locator('#visual img.technical-figure').evaluate(image => image.decode());
      const href = await page.locator('#refs a[href^="projects/"]').getAttribute('href');
      assert.equal((await context.request.get(new URL(href, base).href)).status(), 200);
      if (i < 6) {
        await page.locator('#next').click();
        await page.waitForFunction(index => document.querySelector('#scene-index').selectedIndex === index, i + 1);
      }
    }
    await open('learn.html#mechanism-latent-kv');
    await page.locator('#mechanism-latent-kv a[href*="projects/llama-cpp.html#decision-mla"]').first().click();
    assert.ok(await page.locator(':target h3').isVisible());
    await open('projects/vllm.html#decision-paged-attention-makes-kv-memory-shareable');
    assert.equal(await page.locator(':target').count(), 1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(overflow <= 1, 'Dossier horizontal overflow: ' + overflow);
    assert.deepEqual(errors, []);
    console.log(width + 'px ' + lang + ' scenario passed');
  } finally { await context.close(); }
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH || undefined});
  try {
    await exercise(browser, 390, 'ru');
    await exercise(browser, 1440, 'en');
  } finally { await browser.close(); }
})().catch(error => {console.error(error); process.exitCode = 1;});

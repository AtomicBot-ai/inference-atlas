// Run against a generated dist/ with an optional, separately installed Playwright.
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

async function rehearse(page, base) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(new URL('lecture.html#full/pages', base).href);
  await page.locator('#language-select').selectOption('ru');
  await page.locator('.demo button').nth(1).click();
  await page.locator('#scene-demo a[href="learn.html#mechanism-paged-kv"]').click();
  await page.locator('#mechanism-paged-kv a[href="#bottleneck-capacity"]').click();
  await page.locator('#bottleneck-capacity a[href="graph.html#bottleneck-capacity"]').click();
  const next = page.locator('#neighbors a[href="#mechanism-paged-kv"]');
  if (!await next.count()) await page.locator('#after').click();
  await next.focus();
  await page.keyboard.press('Enter');
  await page.waitForURL('**#mechanism-paged-kv');
  await page.locator('#neighbors a[href="#project-vllm"]').click();
  await page.waitForURL('**#project-vllm');
  await page.locator('#neighbors a[href="projects/vllm.html#decision-d01"]').first().click();
  assert.ok(await page.locator(':target h3').isVisible());
  assert.ok(await page.locator('#sources + ul a[href="https://arxiv.org/abs/2309.06180"]').count());
  await page.locator('a[href="../evolution.html"]').click();
  await page.locator('#track').selectOption('memory');
  assert.ok(await page.locator('#vllm-paper').isVisible());
  await page.locator('a[href="compare.html"]').click();
  await page.locator('#mode').selectOption('scenario');
  await page.locator('#scenario').selectOption('serving');
  await page.waitForURL('**scenario=serving');
  assert.ok(await page.locator('#matrix a[href="projects/vllm.html#decision-d03"]').isVisible());
  await page.reload();
  assert.equal(await page.locator('#scenario').inputValue(), 'serving');
  assert.match(await page.locator('#matrix').textContent(), /vLLM V1/);
  assert.deepEqual(errors, []);
}

if (require.main === module) {
  (async () => {
    const browser = await chromium.launch({executablePath: process.env.CHROME_PATH || undefined});
    try {
      const page = await browser.newPage({viewport:{width:1280,height:720}, reducedMotion:'reduce'});
      const base = process.argv[2] || pathToFileURL(path.resolve('dist') + path.sep).href;
      await rehearse(page, base);
      console.log('Lecture-to-comparison route passed.');
    } finally { await browser.close(); }
  })().catch(error => {console.error(error);process.exitCode = 1;});
}

module.exports = rehearse;

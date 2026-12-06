import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const site = new URL('site/', root);

test('homepage has one main heading, working navigation anchors and a contact link', async () => {
  const html = await readFile(new URL('index.html', site), 'utf8');
  assert.equal([...html.matchAll(/<h1\b/g)].length, 1);
  assert.match(html, /<html lang="en">/);
  for (const [, anchor] of html.matchAll(/href="#([\w-]+)"/g)) {
    assert.ok(html.includes(`id="${anchor}"`), `Missing target ${anchor}`);
  }
  assert.match(html, /href="mailto:[\w.+-]+@scaperev\.com"/);
  assert.match(html, /href="\/styles\.css"/);
  assert.ok((await readFile(new URL('styles.css', site), 'utf8')).length > 0);
});

test('only website assets are published, with a restrictive content policy', async () => {
  const config = JSON.parse(await readFile(new URL('wrangler.jsonc', root), 'utf8'));
  assert.equal(config.assets.directory, './site');
  assert.deepEqual((await readdir(site)).sort(), ['_headers', 'index.html', 'styles.css']);
  const headers = await readFile(new URL('_headers', site), 'utf8');
  assert.match(headers, /default-src 'none'/);
  assert.match(headers, /frame-ancestors 'none'/);
  assert.match(headers, /X-Content-Type-Options: nosniff/);
});

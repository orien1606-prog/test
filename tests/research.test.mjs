import assert from 'node:assert/strict';
import test from 'node:test';
import { runResearch } from '../scripts/research.mjs';

const options = { topic: 'landing-pages', model: 'test-model', key: 'test-key' };
const citations = ['https://example.org/one', 'https://example.com/two']
  .map((url) => ({ type: 'url_citation', title: 'Fixture', url }));

function reply(text, annotations = []) {
  return new Response(JSON.stringify({
    status: 'completed',
    output: [{ type: 'message', role: 'assistant', content: [{ type: 'output_text', text, annotations }] }],
  }));
}

test('research hands off its brief and citations to a reviewer without tools', async () => {
  const requests = [];
  const result = await runResearch({ ...options, fetcher: async (url, request) => {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    requests.push(JSON.parse(request.body));
    return requests.length === 1 ? reply('Draft', citations) : reply('Check the evidence');
  } });
  assert.equal(requests.length, 2);
  assert.equal(requests[0].tools[0].type, 'web_search');
  assert.deepEqual(requests[1].tools, []);
  assert.equal(JSON.parse(requests[1].input).brief.text, 'Draft');
  assert.equal(result.brief.sources.length, 2);
  assert.equal(result.editorialReview, 'Check the evidence');
  assert.ok(requests.every((request) => request.store === false));
});

test('rejects unapproved topics before calling the API', async () => {
  await assert.rejects(runResearch({ ...options, topic: 'custom', fetcher: () => assert.fail() }), /supported/);
});

test('fails closed on missing credentials', async () => {
  await assert.rejects(runResearch({ ...options, key: '', fetcher: () => assert.fail() }), /OPENAI_API_KEY/);
});

test('duplicate and non-web citations do not meet the source requirement', async () => {
  let calls = 0;
  const annotations = [citations[0], citations[0], { type: 'url_citation', url: 'javascript:alert(1)' }];
  await assert.rejects(runResearch({ ...options, fetcher: async () => {
    calls += 1;
    return reply('Draft', annotations);
  } }), /two distinct/);
  assert.equal(calls, 1);
});

test('HTTP errors omit the response body', async () => {
  await assert.rejects(runResearch({ ...options, fetcher: async () => new Response('private detail', { status: 429 }) }), {
    message: 'OpenAI API request failed (HTTP 429).',
  });
});

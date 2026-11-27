import assert from 'node:assert/strict';
import { GET, POST, OPTIONS } from '../api/drip.js';

async function runTests() {
  // 1. OPTIONS preflight
  const optRes = await OPTIONS();
  assert.equal(optRes.status, 204);

  // 2. GET metadata
  const getRes = await GET();
  assert.equal(getRes.status, 200);
  const getJson = await getRes.json();
  assert.equal(getJson.ok, true);
  assert.equal(getJson.standard, 'SMM Panel API v2');

  // 3. POST test / balance simulation
  const testReq = new Request('http://localhost/api/drip', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'test', dryRun: true }),
  });
  const testRes = await POST(testReq);
  assert.equal(testRes.status, 200);
  const testJson = await testRes.json();
  assert.equal(testJson.ok, true);
  assert.equal(testJson.mode, 'simulation');

  // 4. POST add with Multi-Video Rotator (3 videos, 9 runs, 10 min interval)
  const addReq = new Request('http://localhost/api/drip', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'add',
      service: '101',
      links: [
        'https://www.tiktok.com/@demo/video/1',
        'https://www.tiktok.com/@demo/video/2',
        'https://www.tiktok.com/@demo/video/3',
      ],
      quantity: 2,
      runs: 9,
      interval: 10,
      platform: 'tiktok',
      dryRun: true,
    }),
  });
  const addRes = await POST(addReq);
  assert.equal(addRes.status, 200);
  const addJson = await addRes.json();
  assert.equal(addJson.ok, true);
  assert.equal(addJson.summary.runs, 9);
  assert.equal(addJson.summary.intervalMinutes, 10);
  assert.equal(addJson.summary.totalQuantity, 18);
  assert.equal(addJson.perTargetDistribution.length, 3);
  assert.equal(addJson.perTargetDistribution[0].allocatedRuns, 3);
  assert.equal(addJson.perTargetDistribution[1].allocatedRuns, 3);
  assert.equal(addJson.perTargetDistribution[2].allocatedRuns, 3);

  // 5. Validation error on bad runs
  const badRunsReq = new Request('http://localhost/api/drip', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'add',
      link: 'https://www.instagram.com/p/123/',
      runs: 0,
      interval: 10,
      dryRun: true,
    }),
  });
  const badRunsRes = await POST(badRunsReq);
  assert.equal(badRunsRes.status, 400);

  // 6. Security check: reject non-https or private host in live mode
  const ssrfReq = new Request('http://localhost/api/drip', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'test',
      apiUrl: 'http://127.0.0.1:9000/api/v2',
      apiKey: 'secret123',
      dryRun: false,
    }),
  });
  const ssrfRes = await POST(ssrfReq);
  assert.equal(ssrfRes.status, 400);

  console.log('All /api/drip tests passed successfully!');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});

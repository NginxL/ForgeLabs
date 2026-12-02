import { expect, it } from 'vitest';
import { parseLeetcodeProgress } from '../src/data/leetcode';

it('recovers from missing, corrupt or unsupported stored progress', () => {
  for (const raw of [null, '{', 'null', '[]', '{"version":2,"solved":["two-sum"]}', '{"version":1,"solved":true}']) {
    expect([...parseLeetcodeProgress(raw)]).toEqual([]);
  }
});
it('restores only known completed challenges and deduplicates them', () => {
  expect([...parseLeetcodeProgress(JSON.stringify({ version: 1, solved: ['two-sum', 'unknown', 'two-sum', 12, null, 'coin-change'] }))]).toEqual(['two-sum', 'coin-change']);
});

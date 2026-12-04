import { describe, expect, it } from 'vitest';
import { diagnoseRun } from '../src/lib/ci-diagnostics.mjs';
import { checkEvidence } from '../src/lib/workbench.mjs';

describe('failed job without check annotations', () => {
  it('retains the actual failed step and job link without guessing a source location', async () => {
    const run = 'https://github.com/example/project/actions/runs/123';
    const responses = [
      { head_sha: 'a'.repeat(40), run_attempt: 1, status: 'completed', conclusion: 'failure' },
      { jobs: [{ id: 456, name: 'test', conclusion: 'failure', check_run_url: 'https://api.github.com/repos/example/project/check-runs/456', steps: [{ name: 'Run npm test', conclusion: 'failure' }] }] },
      [],
    ];
    const paths = [];
    const request = async (url) => {
      paths.push(url);
      return { ok: true, json: async () => responses.shift() };
    };
    const report = await diagnoseRun(run, { request });
    const caseEvidence = checkEvidence(report, 'en');
    expect(paths).toHaveLength(3);
    expect(caseEvidence.findings).toEqual([]);
    expect(caseEvidence.notes.join(' ')).toContain('Run npm test');
    expect(caseEvidence.notes.join(' ')).toContain(`${run}/job/456`);
    expect(caseEvidence.notes.join(' ')).toContain('configure CI to publish file and line annotations');
  });
});

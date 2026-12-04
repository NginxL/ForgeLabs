import { describe, expect, it } from 'vitest';
import { renderCiSummary } from '../src/lib/ci-summary.mjs';

const url = 'https://github.com/example/project/actions/runs/123/attempts/2';
const base = { repository: 'example/project', conclusion: 'failure', failedJobs: 1, evidence: [], missing: [], incomplete: false };

describe('Actions CI summary', () => {
  it('links to verified source evidence, includes guidance, and escapes untrusted annotation text', () => {
    const report = { ...base, evidence: [{
      job: 'typecheck', path: 'src/main.ts', line: 72, endLine: 72,
      message: '<script>bad</script>\n[click](https://evil.example)', suggestion: 'types',
      source: `https://github.com/example/project/blob/${'a'.repeat(40)}/src/main.ts#L72`,
    }] };
    const output = renderCiSummary(report, url);
    expect(output).toContain('actions/runs/123/attempts/2');
    expect(output).toContain(`blob/${'a'.repeat(40)}/src/main.ts#L72`);
    expect(output).toContain('Next: Compare the signature');
    expect(output).toContain('&lt;script&gt;');
    expect(output).not.toContain('[click](https://evil.example)');
  });

  it('reports annotationless failures and partial results without guessing a source link', () => {
    const output = renderCiSummary({ ...base, incomplete: true, missing: [{
      job: 'test', step: 'npm test', reason: 'no-annotation',
      jobUrl: 'https://github.com/example/project/actions/runs/123/job/456',
    }] }, url);
    expect(output).toContain('step: npm test');
    expect(output).toContain('job/456');
    expect(output).toContain('Partial diagnosis');
    expect(output).not.toContain('Open source at the reported line');
  });
});

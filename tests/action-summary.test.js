import { describe, expect, it } from 'vitest';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

describe('CI action output', () => {
  it('writes the case, Markdown artifact, and job summary for a failed run', () => {
    const directory = mkdtempSync(join(tmpdir(), 'forgelab-action-test-'));
    const outputs = join(directory, 'outputs');
    const summary = join(directory, 'summary');
    const sha = 'a'.repeat(40);
    const script = `
      const responses = [
        { head_sha: '${sha}', run_attempt: 1, status: 'completed', conclusion: 'failure' },
        { jobs: [{ id: 456, name: 'typecheck', conclusion: 'failure', check_run_url: 'https://api.github.com/repos/example/project/check-runs/456' }] },
        [{ annotation_level: 'failure', path: 'src/main.ts', start_line: 72, end_line: 72, message: 'TS2322 incompatible types' }],
      ];
      globalThis.fetch = async () => ({ ok: true, json: async () => responses.shift() });
      await import(${JSON.stringify(new URL('../action/index.mjs', import.meta.url).href)});
    `;
    const result = spawnSync(process.execPath, ['--input-type=module', '--eval', script], {
      env: {
        ...process.env,
        RUNNER_TEMP: directory,
        GITHUB_OUTPUT: outputs,
        GITHUB_STEP_SUMMARY: summary,
        'INPUT_RUN-URL': 'https://github.com/example/project/actions/runs/123',
      }, encoding: 'utf8',
    });
    expect(result.status, result.stderr).toBe(0);
    const values = Object.fromEntries(readFileSync(outputs, 'utf8').trim().split('\n').map((line) => line.split('=')));
    expect(values['evidence-count']).toBe('1');
    expect(JSON.parse(readFileSync(values['case-path'], 'utf8')).findings).toHaveLength(1);
    expect(readFileSync(values['report-markdown-path'], 'utf8')).toBe(readFileSync(summary, 'utf8'));
    expect(readFileSync(summary, 'utf8')).toContain('src/main\\.ts:72');
  });
});

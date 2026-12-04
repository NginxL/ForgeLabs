import { readFile, writeFile, mkdtemp, appendFile } from 'node:fs/promises';
import { join } from 'node:path';
import { diagnoseRun } from '../src/lib/ci-diagnostics.mjs';
import { checkEvidence, packageCase } from '../src/lib/workbench.mjs';
import { renderCiSummary } from '../src/lib/ci-summary.mjs';

async function runUrl() {
  const supplied = process.env['INPUT_RUN-URL']?.trim();
  if (supplied) return supplied;
  if (process.env.GITHUB_EVENT_NAME !== 'workflow_run' || !process.env.GITHUB_EVENT_PATH) {
    throw new Error('Provide run-url or invoke this action from a workflow_run event.');
  }
  const event = JSON.parse(await readFile(process.env.GITHUB_EVENT_PATH, 'utf8'));
  const run = event.workflow_run;
  if (!run?.html_url || !Number.isSafeInteger(run.run_attempt) || run.run_attempt < 1) {
    throw new Error('The workflow_run event does not identify a valid attempt.');
  }
  return `${run.html_url}/attempts/${run.run_attempt}`;
}

try {
  const url = await runUrl();
  const report = await diagnoseRun(url, {
    token: process.env['INPUT_GITHUB-TOKEN']?.trim() || undefined,
    signal: AbortSignal.timeout(90_000),
  });
  const { findings, notes } = checkEvidence(report);
  const directory = await mkdtemp(join(process.env.RUNNER_TEMP, 'forgelab-'));
  const path = join(directory, 'case.json');
  const markdownPath = join(directory, 'report.md');
  await writeFile(path, JSON.stringify(packageCase(findings, notes), null, 2) + '\n', { mode: 0o600 });
  const markdown = renderCiSummary(report, url);
  await writeFile(markdownPath, markdown, { mode: 0o600 });
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, markdown);
  await appendFile(process.env.GITHUB_OUTPUT, `case-path=${path}\nreport-markdown-path=${markdownPath}\nevidence-count=${findings.length}\n`);
  console.log(`ForgeLabs case generated with ${findings.length} failure annotations.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}

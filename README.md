# ForgeLab

**Turn GitHub Actions check annotations into a shareable investigation linked to the source code.** Open a public run in the browser or install the Action in your repository to save an evidence case after a CI failure.

[**Open a real CI failure**](https://brunnojob.github.io/ForgeLabs/?lang=en&case=ci) · [**Set up the GitHub Action**](#github-action) · [**Study Python and Git**](https://brunnojob.github.io/ForgeLabs/?study=1&lang=en)

[![Quality](https://github.com/brunnojob/ForgeLabs/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/brunnojob/ForgeLabs/actions/workflows/ci.yml) [![GitHub Pages](https://github.com/brunnojob/ForgeLabs/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/brunnojob/ForgeLabs/actions/workflows/pages.yml) [![Version v1.0.0](https://img.shields.io/badge/Action-v1.0.0-2088FF?logo=githubactions&logoColor=white)](https://github.com/brunnojob/ForgeLabs/releases/tag/v1.0.0) [![MIT license MIT](https://img.shields.io/badge/License-MIT-25805A)](LICENSE)

[![Silent ForgeLab demo showing the tour, study track, a CI failure traced to the source code, and the tool catalog.](public/forge-lab/media/forgelab-preview-en.gif)](https://brunnojob.github.io/ForgeLabs/?lang=en)

[Open the workbench](https://brunnojob.github.io/ForgeLabs/) · [Watch the original Portuguese demo (MP4)](public/forge-lab/media/forgelab-preview-silencioso.mp4)

## Diagnose a failure in your browser

[![17-second demo following a failed typecheck to src/main.ts:72](public/forge-lab/media/forge-ci-demo.gif)](https://brunnojob.github.io/ForgeLabs/?lang=en&case=ci)

1. [Open the guided CI case](https://brunnojob.github.io/ForgeLabs/?lang=en&case=ci) and select **Load case evidence**.
2. Follow a file link to the commit that produced the annotation. Record what you would verify next, then export the case as JSON or Markdown.

You can also [download a sample case](https://raw.githubusercontent.com/brunnojob/ForgeLabs/main/docs/examples/typecheck-case.json) and import it under **My investigation**. See the [five-minute walkthrough](docs/first-ci-investigation.md) for the sample, the real CI run, and the steps for investigating your own failure.

## Fix notifications

Open **Notifications** in the workbench and enter a repository as `owner/repository`. The feed shows recent pull requests, merges, issues and failed workflow runs. With a GitHub token, it also checks pending repository invitations across your account.

Choose **Locate in source** to open a CI failure annotation or an inline PR review comment at its file, commit and line. Events without a source location link to the original GitHub item. CI evidence comes from check annotations.

Public mode refreshes every four minutes. Token mode refreshes every minute while the page is open. The integration makes read-only requests. Use a token with access to the repository and read permissions for pull requests, issues, Actions and Checks as needed. Pending invitations require a token that can list repository invitations. The token stays in page memory and is cleared when you disconnect or reload.

## LeetCode practice

Open **LeetCode** in the workbench to practice nine curated algorithm challenges, filter by difficulty, and manually mark completed problems. Each challenge opens its original LeetCode page in a new tab. Progress is saved only in this browser, independently of study progress; no LeetCode login, API, submission execution, or account synchronization is provided. Clearing browser data removes these marks.

## Run locally

Use Node.js 22.12 or later and Python 3.

```sh
git clone https://github.com/brunnojob/ForgeLabs.git
cd ForgeLabs
npm ci --ignore-scripts
npm run dev
```

To generate a CI case from the terminal, run:

```sh
node bin/devstart.mjs ci https://github.com/brunnojob/devstart-lab/actions/runs/38196511827/attempts/1 --case > case.json
```

The `scan` mode uses JDK 21 to run the Java engine locally. Roslyn analysis uses .NET 10. [Installation details](docs/forge-lab.md)

## Try a workflow

| I want to… | Where to start |
| --- | --- |
| Find where CI failed | [**A CI check failed**](docs/first-ci-investigation.md) walks through a public run and its check annotations. |
| Learn programming fundamentals, Python, and Git | [**Study**](https://brunnojob.github.io/ForgeLabs/?study=1) offers 20 steps, 25 project ideas, and 9 labs. Your browser stores your progress. |
| Review a diff | **Orders without losing coverage** shows how to spot removed tests and record a hypothesis during review. |
| Understand the impact of a change | **Checkout across two runtimes** brings together dependencies, diagnostics, and tests to consider running. |
| Investigate my own project | **My investigation** combines a diff, a JSON report, and CI evidence. Export the case as JSON or Markdown. |

<details>
<summary>How does CI diagnosis work?</summary>

The workbench and the Action read check annotations without downloading logs. The result includes the diagnostic reported by the tool and a suggested follow-up check. If an annotation lacks a file or line number, the case records that limitation. The browser supports public runs. The Action and CLI can also use a token with read permissions.

</details>

<details>
<summary>What's in the catalog?</summary>

The [tool catalog](https://brunnojob.github.io/ForgeLabs/#catalogo) contains 77 searchable references. ForgeScope contributed 22 RevScope tools. The other 55 cover collaboration, testing, builds, infrastructure, observability, and code quality. Each entry explains what the tool does and links to its documentation.

</details>

## GitHub Action

**ForgeLab CI Evidence** generates a `forgelab-case-v1` case from a GitHub Actions run. Trigger it on a `workflow_run` event or pass the run URL through `run-url`. The Action exposes `case-path` and `evidence-count` as outputs.

The example watches the upstream workflow named `Qualidade`. If your CI workflow uses a different name, replace that value with the exact workflow name.

```yaml
name: Diagnose CI
on:
  workflow_run:
    workflows: [Qualidade]
    types: [completed]
permissions:
  actions: read
  checks: read
jobs:
  evidence:
    if: github.event.workflow_run.conclusion == 'failure'
    runs-on: ubuntu-latest
    steps:
      - uses: brunnojob/ForgeLabs@v1.0.0
        id: forgelab
      - uses: actions/upload-artifact@v4
        with:
          name: forgelab-case
          path: ${{ steps.forgelab.outputs.case-path }}
```

[Copy the full workflow](docs/examples/diagnose-ci.yml) · [Read the CLI and CI/CD guide](docs/forge-lab.md)

## Community

[**Try the Action in your repository and share your results**](https://github.com/brunnojob/ForgeLabs/issues/8). Help test the installation or contribute a [Python test failure](https://github.com/brunnojob/ForgeLabs/issues/4) or [lint example](https://github.com/brunnojob/ForgeLabs/issues/5).

[How to contribute](CONTRIBUTING.md) · [Good first issues](https://github.com/brunnojob/ForgeLabs/labels/good%20first%20issue) · [Security policy](SECURITY.md) · [Report an issue](https://github.com/brunnojob/ForgeLabs/issues/new/choose)

## Credits

Created by [BrunnoDev](https://github.com/brunnojob). ForgeLab integrates study materials from [DevStart Lab](https://github.com/brunnojob/devstart-lab), the [ForgeScope](https://github.com/brunnojob/forgescope) engine, and the [PatchScope](https://github.com/brunnojob/patchscope) analyzer. [MIT license](LICENSE)

# ForgeLab

[![Silent ForgeLab demo showing the tour, study track, a CI failure traced to the source code, and the tool catalog.](public/forge-lab/media/forgelab-preview.gif)](public/forge-lab/media/forgelab-preview-silencioso.mp4)

[![Quality](https://github.com/brunnojob/ForgeLabs/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/brunnojob/ForgeLabs/actions/workflows/ci.yml) [![GitHub Pages](https://github.com/brunnojob/ForgeLabs/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/brunnojob/ForgeLabs/actions/workflows/pages.yml) [![Version v1.0.0](https://img.shields.io/badge/Action-v1.0.0-2088FF?logo=githubactions&logoColor=white)](https://github.com/brunnojob/ForgeLabs/releases/tag/v1.0.0) [![MIT license MIT](https://img.shields.io/badge/License-MIT-25805A)](LICENSE)

**From your first line of code to evidence-based pull request reviews.** ForgeLab brings together study tracks, a tool catalog, and a workbench for investigating CI failures, code changes, and affected tests.

[**Open the workbench**](https://brunnojob.github.io/ForgeLabs/) · [Study Python and Git](https://brunnojob.github.io/ForgeLabs/?study=1) · [Explore all 76 tools](https://brunnojob.github.io/ForgeLabs/#catalogo) · [Run locally](#quick-start) · [Set up the Action](#github-action)

[Open the interactive demo](https://brunnojob.github.io/ForgeLabs/) · [Watch the silent MP4](public/forge-lab/media/forgelab-preview-silencioso.mp4)

## Quick start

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
| Learn programming fundamentals, Python, and Git | [**Study**](https://brunnojob.github.io/ForgeLabs/?study=1) offers 20 steps, 25 project ideas, and 9 labs. Your browser stores your progress. |
| Find where CI failed | **A check failed** uses GitHub Actions annotations to show the file and line in the commit when the check reports a location. |
| Review a diff | **Orders without losing coverage** shows how to spot removed tests and record a hypothesis during review. |
| Understand the impact of a change | **Checkout across two runtimes** brings together dependencies, diagnostics, and tests to consider running. |
| Investigate my own project | **My investigation** combines a diff, a JSON report, and CI evidence. Export the case as JSON or Markdown. |

<details>
<summary>How does CI diagnosis work?</summary>

The workbench and the Action read check annotations without downloading logs. The result includes the diagnostic reported by the tool and a suggested follow-up check. If an annotation lacks a file or line number, the case records that limitation. The browser supports public runs. The Action and CLI can also use a token with read permissions.

</details>

<details>
<summary>What's in the catalog?</summary>

The catalog contains 76 searchable references. ForgeScope contributed 22 RevScope tools. The other 54 cover collaboration, testing, builds, infrastructure, observability, and code quality. Each entry explains what the tool does and links to its documentation.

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

[How to contribute](CONTRIBUTING.md) · [Security policy](SECURITY.md) · [Report an issue](https://github.com/brunnojob/ForgeLabs/issues/new/choose)

## Credits

Created by [BrunnoDev](https://github.com/brunnojob). ForgeLab integrates study materials from [DevStart Lab](https://github.com/brunnojob/devstart-lab), the [ForgeScope](https://github.com/brunnojob/forgescope) engine, and the [PatchScope](https://github.com/brunnojob/patchscope) analyzer. [MIT license](LICENSE)

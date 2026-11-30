# Investigate a failed CI check in five minutes

1. Open [A CI check failed](https://brunnojob.github.io/ForgeLabs/?lang=en&case=ci) and select **Load case evidence**.
2. Inspect the evidence for the [public GitHub Actions attempt](https://github.com/brunnojob/devstart-lab/actions/runs/38196511827/attempts/1). The `verify` job failed at `npm run typecheck`, and the test and build steps were skipped. Read the check's message and note its file and line when the annotation provides them.
3. Open the referenced file at the run's commit. Compare the code at that location with the diagnostic and write down a hypothesis.
4. Choose the smallest check that could confirm the hypothesis, such as rerunning `npm run typecheck` after addressing the reported diagnostic. Record what result you expect before running it.
5. Export the case as JSON to reopen it later, or as Markdown to share the evidence, hypothesis, and next check in a review.

If a check reports a message without a source location, use the check name and message to choose what to inspect. File and line come from the annotations published by CI.

## Import a saved case

[Download the JSON example](examples/typecheck-case.json). Open [My investigation](https://brunnojob.github.io/ForgeLabs/?lang=en&case=own), select **JSON report or case**, choose the file, and select **Add evidence**. The sample includes one annotation from the public run. Look for `src/main.ts:72` and the review plan in the imported case. This works without fetching annotations from GitHub.

## Generate the same case from the CLI

From the ForgeLabs checkout, run:

```sh
node bin/devstart.mjs ci https://github.com/brunnojob/devstart-lab/actions/runs/38196511827/attempts/1 --case > case.json
```

Open **My investigation** (**Minha investigação**) and import the JSON report to inspect the generated case.

## Try it in your repository

Copy the [example workflow](examples/diagnose-ci.yml) into `.github/workflows/`. Change `Qualidade` to the exact name of your upstream CI workflow. Once the diagnosis workflow is on the default branch, trigger a CI failure that publishes a check annotation. Download the `forgelab-case` artifact and import its `case.json` into the workbench. Compare the finding to the original check and record what you would verify next.

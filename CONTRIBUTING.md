# Contributing to ForgeLabs

The best contribution is a reproducible investigation: an observed CI failure, the check annotation (if available), a hypothesis, and a way to verify it. You can also improve accessibility, documentation, tests, and the study area.

## Choose a task

- [Lint annotation case](https://github.com/brunnojob/ForgeLabs/issues/5): a small, focused first contribution.
- [Failing test case](https://github.com/brunnojob/ForgeLabs/issues/13): show the test output and a verification step.
- [Action integration](https://github.com/brunnojob/ForgeLabs/issues/3): test setup in a separate repository and document friction.
- [External installations](https://github.com/brunnojob/ForgeLabs/issues/8): share a working integration and its public workflow.

Comment on the issue before starting. For a larger change, open an issue to agree on the scope. Reports of a real failed run, an empty annotation result, or an unclear setup step are useful even without a code change.

## Work locally

Use Node.js 22.12 or later and Python 3. Fork the repository if you do not have write access, then create a descriptive branch.

```sh
npm ci --ignore-scripts
npm run typecheck
npm test
npm run test:security
npm run build
```

In a PR, describe the problem, link the relevant issue, list the commands you ran, and show the before/after behavior. Keep tokens, personal data, environment files, generated dependencies, and incompatible third-party content out of the diff.

## Add a CI case

Provide a public run URL or sanitized case JSON, the failing commit, the check's diagnostic, and its file and line **only when the check actually provides them**. State your hypothesis separately from the observed evidence. Include the command or action that would confirm or reject it. If GitHub publishes no annotations, document that limitation and a useful next step instead of guessing a source location.

For a learning exercise, add the audience, difficulty, time, prerequisites, reproduction steps, and expected result. Keep code review comments focused on verifiable behavior.

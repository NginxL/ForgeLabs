# Contributing to ForgeLab

Start with a [good first issue](https://github.com/brunnojob/ForgeLabs/labels/good%20first%20issue). The initial tasks cover a [Python test failure](https://github.com/brunnojob/ForgeLabs/issues/4), a [lint annotation](https://github.com/brunnojob/ForgeLabs/issues/5), and an [Action integration in a separate repository](https://github.com/brunnojob/ForgeLabs/issues/3). Documentation, accessibility, study content, and tests are also welcome.

Comment on the issue if you plan to work on it. For a larger change, open an issue first so maintainers can agree on the scope and acceptance criteria. Use official documentation as the source for GitHub behavior and achievement requirements.

## Run the checks locally

Use Node.js 22.12 or later and Python 3. Fork the repository if you lack write access, then work on a descriptive branch.

```sh
npm ci --ignore-scripts
npm run typecheck
npm test
npm run test:security
npm run build
```

Include the motivation, related issue, and verification steps in your PR. Keep tokens, environment files, personal data, generated dependencies, and incompatible third-party content out of the diff. Follow the existing strict TypeScript settings and prefer clear names and functions.

## Contribute a learning case

Include the target audience, difficulty, estimated time, prerequisites, and commands to reproduce the result. For a CI case, link the public attempt or provide a sanitized case JSON. Identify which findings come from check annotations and explain how the learner can verify their hypothesis. Include a concrete expected result and, where useful, an optional challenge.

Keep reviews focused on the change and explain your reasoning with steps others can reproduce.

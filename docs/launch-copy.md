# ForgeLabs launch copy

The [17-second demo](../public/forge-lab/media/forge-ci-demo.gif) follows a real [failed CI run](https://github.com/brunnojob/devstart-lab/actions/runs/38196511827/attempts/1) from the failed typecheck to the [annotation at src/main.ts:72](https://github.com/brunnojob/devstart-lab/blob/92f8b0d070e38b545ce8d840168e6cb5e1f662b7/src/main.ts#L72).

## Reddit

**Title:** I built an open-source workbench that turns GitHub Actions failures into source-linked review cases

**Post:** I built ForgeLabs because a red check often leaves me jumping between annotations, commits, and review notes. ForgeLabs takes the annotations GitHub Actions already publishes and puts the diagnostic, source link, and next step into a case you can share as JSON or Markdown.

The demo uses a real TypeScript failure. It takes you from a failed typecheck to `src/main.ts:72` at the commit that failed. Try it in the browser: https://brunnojob.github.io/ForgeLabs/?lang=en&case=ci

The project is MIT-licensed. The Action setup is at https://github.com/brunnojob/ForgeLabs#save-a-case-from-your-ci. If you try it on your own workflow, I'd love to know which annotations were useful and what was missing.

## LinkedIn

A failed CI check becomes easier to hand off when the next developer can open the exact line at the failing commit.

I built ForgeLabs to turn GitHub Actions annotations into a shareable review case. This short demo follows a real TypeScript failure to `src/main.ts:72` and shows what to verify next.

Try it: https://brunnojob.github.io/ForgeLabs/?lang=en&case=ci  
Install the Action: https://github.com/brunnojob/ForgeLabs#save-a-case-from-your-ci

I'm looking for maintainers willing to try the Action on a real workflow and share what helped or got in the way: https://github.com/brunnojob/ForgeLabs/issues/8

## GitHub Actions communities

I'm looking for maintainers to try ForgeLabs CI Evidence. It reads workflow check annotations and saves a source-linked JSON case after a failure. The example workflow requests read access to Actions and Checks. The quality of the case depends on the annotations that CI publishes.

Demo: https://brunnojob.github.io/ForgeLabs/?lang=en&case=ci  
Install: https://github.com/brunnojob/ForgeLabs#save-a-case-from-your-ci
Share an installation or feedback: https://github.com/brunnojob/ForgeLabs/issues/8

Contributors can add a [Python test failure case](https://github.com/brunnojob/ForgeLabs/issues/4) or a [lint annotation example](https://github.com/brunnojob/ForgeLabs/issues/5).

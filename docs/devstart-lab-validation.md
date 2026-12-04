# ForgeLabs v1.1.0: verified installation in DevStart Lab

On December 4, 2026, ForgeLabs v1.1.0 ran successfully in another repository and generated a downloadable investigation case from a real historical CI failure.

This is a same-maintainer integration test: both repositories belong to brunnojob. It is not independent adoption and does not count toward [the external-maintainer target](https://github.com/brunnojob/ForgeLabs/issues/8).

## Evidence

- [Merged installation PR](https://github.com/brunnojob/devstart-lab/pull/215), with Actions pinned to immutable SHAs.
- [Passing PR CI](https://github.com/brunnojob/devstart-lab/actions/runs/47401872960), including Chromium verification.
- [Successful Action execution](https://github.com/brunnojob/devstart-lab/actions/runs/47402064758).
- [Historical failed run investigated](https://github.com/brunnojob/devstart-lab/actions/runs/38196511827/attempts/1).
- [Preserved case.json](examples/devstart-lab-v1.1.0-case.json), copied from the downloaded workflow artifact.

The artifact contains 10 failure annotations. One reports that `progress` is declared but never read at [src/main.ts:72](https://github.com/brunnojob/devstart-lab/blob/92f8b0d070e38b545ce8d840168e6cb5e1f662b7/src/main.ts#L72). Each finding links to the source at the failing commit. This validates evidence collection, not an automatically inferred cause or fix.

The downloaded ZIP SHA-256 was `caa60968d7ad5b2b43a9872e8bb209b2b7758d928c5d97eed5da59a47e6080ae`. The Actions artifact is retained for seven days; the JSON above remains versioned here.

## Reproduce

1. Open [ForgeLabs CI evidence](https://github.com/brunnojob/devstart-lab/actions/workflows/forgelabs-ci.yml).
2. Choose **Run workflow** on `main` and keep the default historical run URL.
3. Download `forgelabs-ci-case`, then import `case.json` into [My investigation](https://brunnojob.github.io/ForgeLabs/?lang=en&case=own).
4. Verify the 10 findings and the source link to `src/main.ts:72` at commit `92f8b0d070e38b545ce8d840168e6cb5e1f662b7`.

The workflow reads Actions and Checks, does not check out source, and fails the upload if no case was generated. Future failed `Qualidade` runs trigger it automatically; successful runs skip the evidence job.

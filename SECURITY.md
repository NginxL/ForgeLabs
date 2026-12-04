# Security

## Scope and data

ForgeLabs is a public static workbench hosted on GitHub Pages. It investigates public GitHub Actions runs in the browser and offers an optional GitHub Action for saving a CI case. The browser form for a run URL does not require a token. The Action uses the workflow token and the permissions granted by the installing repository; its output artifact can contain repository names, diagnostics, code locations, and other evidence. Review it before sharing it publicly.

The separate repository activity panel accepts an optional GitHub token for API requests. The token is held in page memory while that polling session is active and is sent in an Authorization header directly to `api.github.com`; the app does not persist it in browser storage. Stop the session and close the tab when finished. Use the least permissions needed for your use case, and do not paste secrets into investigation notes, imports, or public issues.

Progress and preferences may be stored locally in the browser. They are not encrypted. Imported cases and reports can contain sensitive repository data; use sanitized examples for public contributions. Source code and downloaded browser assets are public.

## Controls and limits

- CI uses lockfile installs, dependency audits, and commit-pinned Actions for repository workflows. The sample workflow requests read access to Actions and Checks; the deployment job has separate Pages permissions.
- The build checks production assets for inline executable markup, source maps, and size budgets. The site uses a meta Content Security Policy. This is a defense in depth measure, not a substitute for HTTP response headers.
- Browser demos and importers have input limits and execution timeouts. They are educational tools; do not treat their output as a security audit.
- ForgeLabs reads check annotations, not raw workflow logs. Missing annotations, rate limits, and permissions can limit an investigation. A diagnostic or suggested fix is not proof of a root cause.

GitHub Pages controls TLS, CDN behavior, and response headers. A meta CSP cannot enforce `frame-ancestors`. Projects on the same `brunnojob.github.io` origin share a browser trust boundary. Browser extensions, dependencies, maintainer accounts, and upstream services remain relevant risks.

## Reporting

Use the repository's Security tab to report a vulnerability privately if private reporting is enabled. Otherwise, contact the maintainer through the GitHub profile to request a private channel before sharing exploit details. Never post credentials, private evidence, or a working exploit in a public issue.

# AGENTS.md - TFG_UNIR-angular (Angular 21 frontend)

This is one of several implementations of the same TFG app. Siblings live in the parent dir
(`../TFG_UNIR-backend`, `-react`, `-vue3`, `-monorepo`); cross-project conventions are in
`../AGENTS.md`. Root-level docs live here (`DOCS_INDEX.md` indexes them; plans in `docs/plans/`).

## Stack & tooling (verified 2026-12-07)

- Angular **22.2.4** + TypeScript 6.0.3; Karma/Jasmine (213 unit tests) + Cypress 16.7.0 for E2E.
- **pnpm only, never npm.** CI runs pnpm 10 / Node 24.x.
- ESLint 9 flat config (`eslint.config.js`, angular-eslint 22), **type-aware** since 2026-11-22
  (`recommendedTypeChecked` + `projectService`): `pnpm run lint` runs `eslint .` over the whole
  repo — including `cypress/**` and templates — so type-level findings match Codacy without
  pushing. Unsafe-* / `any` / modernization rules (`prefer-inject`, `prefer-control-flow`) are
  `warn` in app code (legacy policy above) and off in specs/cypress. No Prettier is installed.
- SonarCloud gate: coverage ≥ 80%, branches ≥ 80%. Current: 96.83% lines / 95.16% branches
  (213 tests, measured 2026-12-07).

## Commands

```bash
pnpm start                 # dev server on http://localhost:4200
pnpm run build             # prod build; also the de-facto typecheck (AOT + strictTemplates)
npx tsc -p tsconfig.app.json --noEmit   # typecheck only, faster
pnpm test                  # Karma in watch mode
pnpm run test-headless     # run once in ChromeHeadless
pnpm run test-headless-cc  # + coverage -> coverage/frontend-angular/
pnpm run test-headless --include="**/auth.service.spec.ts"   # single spec file
pnpm run lint              # eslint . — type-aware, whole repo incl. cypress (warnings allowed)
pnpm run verify            # test-headless && build && tsc -p tsconfig.cypress.json --noEmit && audit --prod
pnpm security              # multi-tool audit: scripts/security-check.sh
pnpm security:cve-lite     # CVE Lite CLI gate (prod) + baseline + overrides locales
pnpm run cypress:run       # E2E — requires `pnpm start` already serving :4200
pnpm run cypress:run:coverage # E2E with coverage
pnpm run cypress:open      # Cypress UI (e2e baseUrl = http://localhost:4200)
pnpm run a11y              # pa11y-ci audit (htmlcs+axe, WCAG2AA) — requires dev server on :4200
```

Reports land in `reports/a11y/` (gitignored): `index.html` summary + one HTML per URL + `report.json`.
Use `pa11y-ci-reporter-html` (the pa11y-ci-compatible reporter). `pa11y-reporter-html` does not
work inside pa11y-ci `reporters` — pa11y-ci discards reporter return values.
Stack (unified 2026-10-31 with react/vue3): `pa11y@10` + `pa11y-ci@5` + `pa11y-ci-reporter-html@9`
(Node ≥ 22.13). The reporter's `supports` field is indicative only — pa11y-ci does not validate it;
the ONLY compatibility proof is running `pnpm run a11y` (no PR pipeline check runs pa11y; the
`a11y.yml` workflow is weekly/dispatch and informational, never a merge gate). Upgrade policy:
bump `pa11y-ci` and the reporter in the same branch, re-lock with `pnpm up`, re-check accepted
advisories whose routes pass through the pa11y tree, run `pnpm run a11y` before merging.
Full guide: `docs/accessibility.md`.

There is no `typecheck`/`format` script; `pnpm run build` is the gate.

## Testing Note
- **Cypress component testing is DISABLED** with Angular 22 due to incompatibility with @cypress/webpack-dev-server
- **E2E testing works** with `cy.intercept` (mocking backend) - requires dev server on :4200
- Coverage is handled by Karma for unit tests

## Architecture notes (not obvious from filenames)

- `src/main.ts` bootstraps standalone with `bootstrapApplication(AppComponent, { providers: [provideRouter(routes), provideZoneChangeDetection({ eventCoalescing: true }), provideHttpClient(withInterceptors([authInterceptor, sesionInterceptor]))] })`.
  There are no NgModule classes in the app shell (`app.module.ts` was removed 2026-12-07);
  routing lives in `src/app/app.routes.ts` (plain `routes` array, no `AppRoutingModule` class).
- All 12 routed components load lazily via `loadComponent` (one chunk per component);
  `AutenticacionGuard` protects `mis-datos` and `mis-cursos` and stays eager.
- Backend URL comes from `src/environments/`: `environment.ts` (dev, `http://localhost:8080/api`)
  and `environment.prod.ts` (`https://tfg-api.estilolibre.eu/api`, applied via `fileReplacements`
  in the production build). `src/app/utils/constants.ts` re-exports `API_URL = environment.apiUrl`.
  There is **no dev-server proxy**: the Spring Boot backend must run on :8080 for real data.
  Cypress E2E intercepts still target `localhost:8080` because `pnpm start` uses the dev environment.
- Auth: JWT kept in `localStorage` under keys `token`, `usuario`, `isLoggedIn` (see `constants.ts`,
  `AuthService`). Services use `HttpClient` + RxJS; user-facing errors go through SweetAlert2
  (`sweetalert2` is listed in `allowedCommonJsDependencies` in `angular.json`).
- `sweetalert2` is aligned across the three frontend applications (vue3, react, angular) with caret range (`^`) in all three `package.json` files — bump it in all three repos in the same iteration, do not update it unilaterally in this repo.
- `cypress` is aligned across the three frontend applications (vue3, react, angular) with caret range (`^`) in all three `package.json` files — bump it in all three repos in the same iteration, do not update it unilaterally in this repo.
- Imports are written as `src/app/...` (tsconfig has `baseUrl: ./` and **no path aliases**).
- Coverage excludes `src/app/model/**` and `src/app/utils/constants.ts` by design
  (`angular.json` `codeCoverageExclude` + `sonar-project.properties` + `.nycrc.json`). Do not add
  new exclusions to reach the 80% gate.

## Code style: legacy vs new

Existing code does **not** follow modern Angular: explicit `standalone: true`, constructor
injection, `*ngIf`/`*ngFor`, no signals, some `@Input()`/`@Output()`, mixed 2- and 4-space
indentation. Don't reformat unrelated files (no formatter is enforced).

New code must: omit `standalone`, use `input()`/`output()`/`computed()`/`inject()`,
`ChangeDetectionStrategy.OnPush`, native control flow (`@if`/`@for`/`@switch`), `host` object
instead of `@HostBinding`/`@HostListener`, class/style bindings instead of `ngClass`/`ngStyle`.
Full rules: `.agents/best-practices.md`. Accessibility (WCAG AA / AXE) is required.

## Gotchas

- **Cypress component testing is DISABLED** with Angular 22 due to incompatibility with 
  @cypress/webpack-dev-server (cannot resolve @angular-devkit/build-angular paths). 
  Only E2E testing is available and works with `cy.intercept` (mocking backend) — requires dev server on :4200.
- **Local env (pnpm 12) breaks `build` and `lint`**: `TS2688: Cannot find type definition file for
  'node'` and `Cannot find package '@eslint/js'`. `tsconfig.app.json` (`types: ["node"]`) and
  `eslint.config.js` reference packages that are only transitive deps; the repo relies on
  `shamefully-hoist` (.npmrc) exposing them in `node_modules/`. CI (pnpm 10) is green. Fix locally
  with `pnpm add -D @types/node @eslint/js typescript-eslint`, or run the project with pnpm 10.
- pnpm 12 warns that `pnpm.overrides` / `pnpm.onlyBuiltDependencies` in `package.json` are ignored;
  pnpm 10 (CI) still honours them. Never delete those security overrides. Under pnpm 12 every
  `pnpm run <script>` re-resolves and rewrites `pnpm-lock.yaml` + adds migrated settings to
  `pnpm-workspace.yaml` — `git checkout` both before committing unless the migration is intended.
  (It also prints a "supply-chain policy" warning block that can look fatal; the script still runs.)
- **pa11y uses system Chrome**: puppeteer's postinstall (browser download) is blocked by
  `pnpm.onlyBuiltDependencies`, so `.pa11yci` points `chromeLaunchConfig.executablePath` at
  `/usr/bin/google-chrome-stable`. One-off `pnpm exec pa11y <url>` runs need
  `PUPPETEER_EXECUTABLE_PATH=/usr/bin/google-chrome-stable` (the CLI ignores `.pa11yci`).
  Routes `/home`, `/categorias` and `/categoria/:id` need the backend on :8080 for real data.
- Dependency bumps: never hand-edit versions in `package.json`. Use
  `pnpm up '<pkg>@^x.y.z'` so `pnpm-lock.yaml` stays in sync. `pnpm up --latest '<pkg>@spec'`
  errors — use `--latest` without specs.
- CI: `pnpm audit --prod` is a hard gate (0 vulnerabilities); dev-only findings are warnings with an
  accepted-list in `.github/workflows/security.yml`. After the 2026-10-15 batch (overrides +
  `@angular/cli`/`@angular-devkit/build-angular` 21.2.27 + `pa11y-ci` 5), `pnpm audit` reports 0 vulnerabilities (the withdrawn `braces` advisory no longer applies).
  `extract-zip` no longer exists in the tree (`pa11y-ci@5` → puppeteer 25 → `@puppeteer/browsers` 3.x).
- **`glob` advisory (GHSA 2026-12, fix `>=14.0.6`)**: the fixable tree paths are forced to the
  patched 14.x line via `pnpm.overrides` (`test-exclude>glob`, `rimraf@6>glob`, range
  `glob@>=13 <14.0.6` for the nested `nyc@18`) and `globby` is bumped to `^11.1.0` (fast-glob based,
  same override as React). **Not fixable**: `glob@7.2.3` consumers (`karma>glob`, `nyc@17>glob`) —
  both require the glob 7 callable/sync API (`new Glob(p, {sync:true})`, `promisify(glob)`; removed
  in glob ≥10; verified empirically — karma drops the jasmine adapter and nyc crashes with
  `ERR_INVALID_ARG_TYPE`). glob 7 has no patch and karma is final (deprecated); the real fix is
  migrating `ng test` off karma (vitest). These dev-only paths stay on `glob@7.2.3` and remain as
  the single `pnpm audit` finding. `pnpm audit --prod` stays clean.
  The `a11y.yml` workflow (weekly + dispatch, informational, artifact `a11y-reports`) audits the app
  with backend + the project's postgres image in containers (PoC: DB starts empty until a seeded DB
  image is published; full audits with real data are local); it is NOT a merge gate.
  Third-party actions must be pinned to 40-char SHAs; secrets are not allowed in `if:` conditions.
- **Accepted advisories (no upstream patch)**: an advisory is only ever "accepted" when no patched
  version is published. It must be registered in `docs/security/accepted-advisories.md` and
  rechecked every iteration with `pnpm security:accepted` (step *Accepted advisories recheck* in
  `security.yml`), which fails as soon as OSV publishes a fix — then bump the dependency and remove
  the silencing (`ACCEPTED` list, Dependabot dismissal) in the same PR.
- No git hooks are installed (`.husky-example/` is only a template) — run `pnpm run verify` manually.
- Trust `package.json` / `pnpm-lock.yaml` and `.github/workflows/` (Node 24.x, pnpm 10) over prose docs.

## Pre-commit checklist

- [ ] `pnpm run test-headless` — 0 failures
- [ ] `pnpm run test-headless-cc` — branches ≥ 80%
- [ ] `pnpm run build` — succeeds
- [ ] `pnpm run lint` — no new errors (warnings allowed)
- [ ] `pnpm audit --prod` — 0 vulnerabilities
- [ ] Docs updated if versions, scripts or rules changed

## Skills

Project skills in `.agents/skills/` — load the matching one before the task:
`angular-component` (new components, signals, host bindings), `angular-testing` (unit tests,
TestBed, mocks), `angular-architect` (routing/state/RxJS/architecture), `wcag` (accessibility).
Supplementary: `.agents/best-practices.md` (full style rules).

User-level skill `codely-git-conventional_commit` (`~/.agents/skills/`) — **load it before every
commit**. It enforces Conventional Commits and adds the required trailer
`Co-Authored-By: opencode - <model> (<reasoning_effort>) <noreply@opencode.ai>`.

## Branch policy (MUST)

- **Before opening a PR:** with backend on `:8080` and the dev server running, execute
  `pnpm a11y` and require **8/8 URLs with 0 errors**; do not open the PR if it fails. Include the
  result in the PR description. `a11y.yml` is informational and not a merge gate, so this check is
  the PR author's responsibility (see `docs/accessibility.md`).
- **NEVER commit or push directly to `main` or `master`.** Everything goes through a branch + PR
  (squash merge). Prefixes: `feature/`, `fix/`, `docs/`, `ci/`, `chore/`, `security/`, `release/`.
- **NEVER approve or merge a PR if ANY check is failing or pending — including checks GitHub
  marks as non-required** ("Some non-required checks are failing" is a NO-GO). Wait until every
  check is green (build, lint, unit/E2E, Codacy, CodeQL, SonarCloud, security). The repository
  ruleset only blocks deletions and force-pushes, so GitHub does not enforce this gate: the
  responsibility is on the person or agent merging.
- **Codacy PR gate:** the org's "Default coding standard" runs the legacy ESLint8 tool, which
  cannot parse this repo's flat `eslint.config.js` and floods `error typed` noise. It is resolved
  per-repo by enabling **ESLint9 with "use configuration file"** (`codacy tool eslint9 --enable
  --configuration-file true`); local type-aware `pnpm run lint` remains the source of truth and
  Codacy adds only its own patterns (plan 2026-11-20, P2 decision 2026-11-22). If a PR shows a
  new wave of `ESLint8_*` annotations, re-apply the tool swap and reanalyze the PR.
- **After merging, pull `main` and confirm the merge commit's CI is green.**
- **NEVER force-push to `main` or `master`.** Releases use a `release/X.Y.Z` branch, merged via PR,
  then the tag is created from the updated `main`.
- Commits use Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:` …) and
  are created via the `codely-git-conventional_commit` skill (including its `Co-Authored-By` trailer).
- This applies to AI agents too.

## Plan mode & execution records (MUST)

- In **plan mode**, state it explicitly in every response and do NOT change anything until the user
  approves with `adelante` and the system switches to build mode.
- Non-trivial plans go to `docs/plans/YYYY-MM-DD-brief-description.md` including: date, tool/model,
  objectives, file changes, verification steps, design decisions, and status
  (planned / in progress / done).
- Confirm explicit approval before executing a plan; afterwards record the outcome and update status.

## SCA (Syft + Grype)

- `./scripts/security-check.sh` ejecuta Syft y Grype además del resto de comprobaciones.
- Workflow `sca.yml`: SBOM CycloneDX + Grype (`CRITICAL`/`HIGH` con parche bloquean) y cron diario de la imagen publicada.
- Versiones en `.sca-tools.env`; imágenes base fijadas por digest y renovadas por Dependabot (`docker`).
- Excepciones en `.grype.yaml`, siempre registradas en `docs/security/accepted-advisories.md`.
- Detalle: `docs/security/sca-tooling.md`.

## CVE Lite CLI (OWASP)

- Versión fijada en `.security-tools.env` (`CVE_LITE_VERSION=1.50.0`); job `cve-lite` en `security.yml` con `OWASP/cve-lite-cli` fijada a SHA (`v1.50.0`), SARIF a Code Scanning y comentario delta en PR.
- `pnpm security:cve-lite` ejecuta el gate local `--prod-only --fail-on high` sobre `.cve-lite/baseline.json`, escribe `reports/cve-lite/` y audita los 61 overrides cuando hay `node_modules`.
- Sólo se acepta un advisory **sin parche**, con `reason` + `expires` en `.cve-lite/baseline.json` y espejo en `docs/security/accepted-advisories.md`; `pnpm security:accepted` lo revisa.
- Límites: backend fuera; hallazgos dev-only fuera del gate; higiene de overrides parcial en CI (sin `node_modules` se omiten OA004/OA006/OA008/OA009); sin modo `fix` en CI. Detalle en `docs/security/cve-lite-cli.md` y línea base en `docs/security/cve-lite-baseline.md`.

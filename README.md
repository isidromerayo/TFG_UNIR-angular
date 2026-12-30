# TFG UNIR - Angular

[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=isidromerayo_TFG_UNIR-angular&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=isidromerayo_TFG_UNIR-angular)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=isidromerayo_TFG_UNIR-angular&metric=coverage)](https://sonarcloud.io/summary/new_code?id=isidromerayo_TFG_UNIR-angular)
[![Bugs](https://sonarcloud.io/api/project_badges/measure?project=isidromerayo_TFG_UNIR-angular&metric=bugs)](https://sonarcloud.io/summary/new_code?id=isidromerayo_TFG_UNIR-angular)
[![Code Smells](https://sonarcloud.io/api/project_badges/measure?project=isidromerayo_TFG_UNIR-angular&metric=code_smells)](https://sonarcloud.io/summary/new_code?id=isidromerayo_TFG_UNIR-angular)
[![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=isidromerayo_TFG_UNIR-angular&metric=security_rating)](https://sonarcloud.io/summary/new_code?id=isidromerayo_TFG_UNIR-angular)
[![Maintainability Rating](https://sonarcloud.io/api/project_badges/measure?project=isidromerayo_TFG_UNIR-angular&metric=sqale_rating)](https://sonarcloud.io/summary/new_code?id=isidromerayo_TFG_UNIR-angular)

# Universidad Internacional de La Rioja

## Escuela Superior de Ingeniería y Tecnología 

### Grado en Ingeniería Informática

#### TFG: Frameworks frontend JavaScript: Análisis y estudio práctico

##### Angular

## 📅 Ciclo de Vida de Angular

**Current version: Angular 22.2.4** (proyecto en versión **0.4.6**)

Angular publica una nueva versión mayor cada 6 meses, y cada versión mayor recibe **18 meses de soporte total**, divididos en dos fases:

| Fase | Duración | Qué incluye |
|------|----------|-------------|
| Soporte activo (Active) | 6 meses | Actualizaciones programadas, versiones menores y parches rutinarios |
| Soporte a largo plazo (LTS) | 12 meses | Solo correcciones críticas de bugs y parches de seguridad |

### Estado de Angular 21

| Hito | Fecha |
|------|-------|
| Lanzamiento v21.0.0 | 19 de noviembre de 2025 |
| Fin del soporte activo | 3 de junio de 2026 (cuando se lanzó v22.0.0) |
| Fin del soporte LTS | ~junio de 2027 |
| Último parche disponible | 21.2.25 (30 de septiembre de 2026) |

### Implicaciones para este proyecto

- **Angular 21 está actualmente en fase LTS**: solo recibe correcciones críticas y parches de seguridad, ya no hay nuevas funcionalidades.
- **Angular 22 es la versión activa** (lanzada el 3 de junio de 2026). La migración a v22 no es urgente desde el punto de vista de soporte, pero es el siguiente paso planificado.
- **Es obligatorio mantener la rama 21.x al día**: los parches de seguridad (como el XSS i18n o el fallo de HttpTransferCache corregidos en 21.2.19) solo se aplican a las versiones dentro de la ventana de soporte.
- **Fuente oficial**: [Angular versioning and releases](https://angular.dev/reference/releases)

## Package Manager

This project uses [pnpm](https://pnpm.io/) as the package manager for better security, performance, and disk space efficiency.

### Installing pnpm

If you don't have pnpm installed, install it globally:

```bash
npm install -g pnpm
```

Or using other methods: https://pnpm.io/installation

### Installing dependencies

```bash
pnpm install
```

## Development server

Run `pnpm start` or `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `pnpm run build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `pnpm test` to execute the unit tests via [Karma](https://karma-runner.github.io).

For headless testing (CI/CD):
- `pnpm run test-headless` - Run tests once in headless Chrome
- `pnpm run test-headless-cc` - Run tests with code coverage

## Running end-to-end tests

Run `pnpm run cypress:open` to open Cypress test runner, or `pnpm run cypress:run` to execute the end-to-end tests in headless mode.

## a11y: Accessibility audits (pa11y)

Audits the running app against **WCAG 2.2 AA** (`standard: WCAG2AA` in `.pa11yci`) using both pa11y runners (`htmlcs` + `axe` — axe is what catches color-contrast issues, like browser extensions do).

```bash
pnpm start              # 1. serve the app on http://localhost:4200
pnpm run a11y           # 2. audit the public routes listed in .pa11yci
```

- Reports: `reports/a11y/` (gitignored) — `index.html` summary + one detailed HTML per URL + `report.json`.
- Scanned URLs: `/home`, `/categorias`, `/categoria/2`, `/curso/12`, `/carrito`, `/acceso`, `/registro` and the 404 page.
- `/home`, `/categorias` and `/categoria/:id` need the Spring Boot backend on `:8080` to render real course data. `/categoria/2` and `/curso/12` assume those seed rows exist in the local DB; adjust `.pa11yci` if your dataset differs.
- Chrome: puppeteer cannot download its own browser here (`onlyBuiltDependencies`), so `.pa11yci` points to `/usr/bin/google-chrome-stable`. For one-off `pnpm exec pa11y <url>` runs, export `PUPPETEER_EXECUTABLE_PATH=/usr/bin/google-chrome-stable`.
- HTML reports come from `pa11y-ci-reporter-html` (the dedicated pa11y-ci reporter). Note: the similar-sounding `pa11y-reporter-html` is a pa11y reporter and does **not** work in pa11y-ci `reporters` (pa11y-ci discards return values).
- Stack: `pa11y@10` + `pa11y-ci@5` + `pa11y-ci-reporter-html@9` (unified across the three frontends on 2026-10-31). Node ≥ 22.13 required (package engines).
- Exit code is non-zero when errors are found; it is **informational** (no a11y gate on the PR pipeline). The `a11y.yml` workflow runs the audit weekly + on `workflow_dispatch` with the Spring Boot backend and the project's PostgreSQL image in containers (PoC: the DB starts empty until a seeded DB image is published — dynamic routes are audited in their "no data" state in CI; full audits with real data stay local), publishes a step-summary table and uploads `reports/a11y/` as an artifact; it only goes red on infrastructure/toolchain failure, not on WCAG findings.
- Full guide (`.pa11yci` options, pa11y upgrade policy): [docs/accessibility.md](docs/accessibility.md).

## 🔒 Security

### Auditoría de Seguridad

```bash
# Auditoría completa multi-herramienta
pnpm security

# Verificar vulnerabilidades de producción (GATE en CI)
pnpm audit --prod

# Verificar todas las vulnerabilidades (dev + prod)
pnpm audit

# Ver dependencias desactualizadas
pnpm security:outdated
```

⚠️ **Importante**: `pnpm audit` solo consulta la npm Advisory Database. Para una seguridad completa:
- Revisar PRs de Snyk y Dependabot
- Monitorear security advisories de paquetes críticos
- Usar múltiples herramientas de auditoría

**Estado actual**: ✅ 0 vulnerabilidades de producción; 2 vulnerabilidades dev-only aceptadas (`image-size`, ver [SECURITY_AUDIT_ANALYSIS.md](./SECURITY_AUDIT_ANALYSIS.md))

Ver documentación completa:
- [SECURITY_SETUP.md](./SECURITY_SETUP.md) - Configuración de seguridad
- [SECURITY_AUDIT_ANALYSIS.md](./SECURITY_AUDIT_ANALYSIS.md) - Análisis de herramientas
- [DEPENDENCY_UPDATE_GUIDE.md](./DEPENDENCY_UPDATE_GUIDE.md) - Guía de actualización

### Why pnpm?

- **Security**: Strict dependency resolution prevents phantom dependencies
- **Performance**: Faster installation and better caching
- **Disk Space**: Content-addressable storage saves disk space
- **Monorepo Support**: Better support for monorepo structures

## 🚀 CI/CD

### GitHub Actions

El proyecto incluye los siguientes workflows en `.github/workflows/`. Todos usan **Node.js 24.x** (vía `actions/setup-node@v7`) y `pnpm` 10.x, y fijan las actions a commits SHA completos para builds inmutables.

#### Pipeline (node.js.yml)

Se ejecuta en push a `main` y pull requests a `main`. Dos jobs **paralelos**:
- **`lint`** - Checkout, setup Node.js 24.x, pnpm 10.x con caché, instalación con `--frozen-lockfile` y `pnpm run lint` (ESLint).
- **`build`** - Checkout (con `fetch-depth: 0`), setup Node.js 24.x, pnpm 10.x con caché, instalación con `--frozen-lockfile`, `pnpm run build` y **SonarQube** (SonarCloud, gate ≥ 80%, solo si `SONAR_TOKEN` está configurado).

#### Tests (tests.yml)

Ejecuta la suite de pruebas (Unit Tests Karma/Jasmine, Component Tests Cypress, E2E Cypress) con fusión de cobertura y resumen de tests, en push a `main`/`develop` y PRs a esas ramas. La instalación usa estrictamente `--frozen-lockfile` (falla si `pnpm-lock.yaml` está desactualizado).

#### CodeQL (codeql.yml)

Análisis estático de seguridad (`github/codeql-action`) con el análisis `javascript-typescript`, resultados en **Security → Code Scanning**.

#### Notify Monorepo (notify-monorepo.yml)

Envía un evento `repository_dispatch` (`submodule-updated`) al monorepo en cada push a `main` para actualizar su puntero de submódulo. Requiere el secreto `MONOREPO_DISPATCH_TOKEN` con permiso de escritura sobre `isidromerayo/TFG_UNIR-monorepo`.

#### Security Workflow (security.yml)

Auditoría de seguridad multi-herramienta (diaria 2 AM UTC, push y PRs a `main`):
1. **pnpm audit (production gate)** - `pnpm audit --prod --json`; **falla el workflow** si hay vulnerabilidades de producción.
2. **pnpm audit (dev warning)** - `pnpm audit --json` completo; solo advierte, ignorando los riesgos dev-only aceptados y documentados en `SECURITY_AUDIT_ANALYSIS.md`.
3. **Outdated check** - `pnpm outdated` para detectar dependencias desactualizadas.
4. **Snyk** (opcional vía `SNYK_TOKEN`, `--severity-threshold=high`).
5. **OSV Scanner** (`google/osv-scanner-action/osv-scanner-action@<sha>`, versión v2.8.1) sobre `pnpm-lock.yaml`.
- Sube reportes como artifacts y crea issues/comentarios automáticos solo para **vulnerabilidades de producción** (permisos `issues: write` y `pull-requests: write`)
- Pasos con secretos protegidos con `if: env.X != ''` (los secretos no son válidos en condiciones `if:`)

#### Release (release.yml)

Publica una versión del frontend bajo demanda (`workflow_dispatch`): si `package.json` no está ya en esa versión, crea la rama `release/X.Y.Z`, abre un PR y lo mergea con squash (nunca hay push directo a `main`); después crea el tag `vX.Y.Z`, publica la imagen `isidromerayo/frontend-angular-tfg:<versión>` (y `latest`) en Docker Hub y crea la GitHub Release. Requiere los secretos `RELEASE_TOKEN` (PAT con `Contents` y `Pull requests: Read and write`), `DOCKER_HUB_USERNAME` y `DOCKER_HUB_TOKEN`.

El despliegue en Coolify se dispara automáticamente al publicar la release: el workflow
`Deploy to Coolify` (`.github/workflows/deploy.yml`) conecta por Tailscale, actualiza el tag
de la aplicación y lanza el deploy. Si faltan los secretos de Tailscale o Coolify, el poller
de la LAN sigue como respaldo.

## 🐳 Imagen Docker y despliegue

- `Dockerfile` multi-stage: `node:24-alpine` + pnpm (`corepack`) compila la app y `nginx-unprivileged` sirve los estáticos como usuario `nginx` (uid 101, puerto 8080), sin root en runtime.
- `nginx.conf`: fallback SPA a `index.html` (rutas del router), caché inmutable para los assets con hash e `index.html` sin caché.
- Producción: `https://tfg-angular.estilolibre.eu` (desplegada en Coolify) consumiendo la API de `https://tfg-api.estilolibre.eu`.
- Build local: `docker build -t frontend-angular-tfg .` y `docker run --rm -p 8081:8080 frontend-angular-tfg`.

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on our development workflow and how to submit pull requests.

**Note:** Direct commits or pushes to `main` are not allowed. All changes must go through a Pull Request.

### Quick Start for Contributors
```bash
pnpm install
pnpm run test-headless  # Verify tests pass
pnpm run build          # Verify build works
```

## Migration to pnpm

This project has been migrated from npm to pnpm. For detailed migration information, see:
- `MIGRATION_TO_PNPM.md` - Complete migration guide
- `CHANGELOG_PNPM.md` - Summary of changes
- `migrate-to-pnpm.sh` - Automated migration script

## Documentation

- [DOCS_INDEX.md](DOCS_INDEX.md) - Complete documentation index
- [AGENTS.md](AGENTS.md) - Project context for AI agents
- [CONTRIBUTING.md](CONTRIBUTING.md) - Contribution guidelines

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.

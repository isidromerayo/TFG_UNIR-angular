# 2026-12-18 — Push deploy a Coolify (tailnet + OAuth) y release 0.4.6

**Fecha:** 2026-12-18
**Herramienta / modelo:** OpenCode (DeepSeek V4.1 Flash)
**Origen:** petición del usuario de integrar el despliegue push desde GitHub Actions y
documentar los pasos tras el merge del PR #353.

## Estado

**done.** PR del workflow #353 mergeado; release `v0.4.6` publicada y desplegada por push en
72 s.

## Objetivo

Sustituir la dependencia del poller de la LAN por un despliegue push desde GitHub Actions:
la release publicada conecta a la tailnet con OAuth, actualiza el tag de la imagen en Coolify
y lanza el despliegue. Documentar el procedimiento completo (OAuth, secretos, PR, checks,
release y verificación).

## Procedimiento documentado

1. **Tailscale:** declarar `tagOwners` en Access controls:
   ```json
   "tagOwners": {
     "tag:ci": ["autogroup:admin"]
   }
   ```
2. **OAuth client:** Settings → Trust credentials → Credential → OAuth, nombre
   `github-actions-coolify`, scope **Auth Keys: Write** (`auth_keys: write`) y tag `tag:ci`.
   Copiar Client ID y Client secret (el secret solo se muestra una vez).
3. **Secretos GitHub (4 repos):** cargar `TS_OAUTH_CLIENT_ID`, `TS_OAUTH_SECRET`,
   `COOLIFY_HOST=100.108.41.30`, `COOLIFY_URL=http://100.108.41.30:8000`, `COOLIFY_TOKEN`
   (token `github-actions-coolify` de `/root/.coolify-api-token` del CT 110) y
   `COOLIFY_APP_UUID` con `gh secret set`, sin imprimir los valores.
4. **Workflow:** `.github/workflows/deploy.yml` en rama `ci/coolify-push-deploy` + PR #353 a
   `main` (base `main`, assignee `@me`). El workflow corre en `release: published` y
   `workflow_dispatch`: Tailscale OAuth `tag:ci`, `PATCH /api/v1/applications/<uuid>` con
   `docker_registry_image_tag`, `POST /api/v1/deploy?uuid=...` y espera del estado. Si faltan
   secretos, avisa y se salta el deploy (poller como respaldo).
5. **Verificación en `main`:** antes de liberar, esperar a que los 5 checks del commit de merge
   (`4fc0f2d`) estén en verde: CI, Tests, CodeQL Advanced, SCA (Syft + Grype), Security Audit.
6. **Generar versión:** `gh workflow run release.yml -R isidromerayo/TFG_UNIR-angular --ref main
   -f release_version=0.4.6` (patch: desde `v0.4.5` solo hay `chore(deps)` y `ci`). El workflow
   crea y mergea el PR de release #354 (`daaa65c`), etiqueta `v0.4.6`, publica la imagen en
   Docker Hub y crea la GitHub Release.
7. **Verificar el push deploy:** la release dispara `Deploy to Coolify`; confirmar run verde,
   tag `0.4.6` en Coolify (`running:healthy`) y URL pública 200.

## Archivos modificados (PR #353)

| Archivo | Cambio |
|---|---|
| `.github/workflows/deploy.yml` | Nuevo workflow de push deploy (Tailscale OAuth + API de Coolify) |
| `README.md` | Nota del workflow y del poller como respaldo; versión 0.4.6 |
| `VERSIONING_GUIDE.md` | Versión actual 0.4.6, paso 6 con `Deploy to Coolify` y tabla de secretos |

## Verificación

- `main` en `4fc0f2d` (PR #353) con los 5 checks en **success** antes de lanzar la release.
- Workflow `Release` run [50399574413](https://github.com/isidromerayo/TFG_UNIR-angular/actions/runs/50399574413)
  **success** en 1m59s (PR de release #354, merge `daaa65c`, tag `v0.4.6`).
- `main` en `daaa65c` con CI, Tests, CodeQL, SCA y Security Audit en **success**.
- Workflow `Deploy to Coolify` run [50399944044](https://github.com/isidromerayo/TFG_UNIR-angular/actions/runs/50399944044)
  **success** en **72 s** (`event=release`, `v0.4.6`).
- Coolify: `tfg-angular` con `docker_registry_image_tag=0.4.6`, estado `running:healthy`.
- `https://tfg-angular.estilolibre.eu/` → HTTP 200.
- `python3 -c "import yaml; yaml.safe_load(open('.github/workflows/deploy.yml'))"` sin errores.

## Resultado

Release v0.4.6 publicada: <https://github.com/isidromerayo/TFG_UNIR-angular/releases/tag/v0.4.6>

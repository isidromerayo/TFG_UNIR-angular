# 🔍 Análisis: ¿Por qué pnpm audit no detectó la vulnerabilidad de Next.js?

**Fecha**: 6 de diciembre de 2024  
**Vulnerabilidad**: SNYK-JS-NEXT-14173355  
**Paquete**: next@15.5.7

## 🤔 El Problema

Ejecutamos `pnpm audit` y reportó:
```
No known vulnerabilities found
```

Sin embargo, Snyk detectó una vulnerabilidad **CRÍTICA** (893/1000) en Next.js 15.5.7:
- **CVE**: SNYK-JS-NEXT-14173355
- **Tipo**: Arbitrary Code Injection
- **Severidad**: CRÍTICA

## 🔎 Investigación

### 1. Verificación de pnpm audit

```bash
$ pnpm audit
No known vulnerabilities found

$ pnpm audit --json
{
  "vulnerabilities": {
    "critical": 0,
    "high": 0,
    "moderate": 0,
    "low": 0
  }
}
```

### 2. Verificación de npm audit

```bash
$ npm audit
No vulnerabilities found
```

### 3. Consulta a npm Registry

```bash
$ curl -s "https://registry.npmjs.org/-/npm/v1/security/advisories/bulk" \
  -H "Content-Type: application/json" \
  -d '{"next":["15.5.7"]}'
{}
```

**Resultado**: La base de datos de npm NO tiene registrada esta vulnerabilidad.

## 💡 Explicación

### Diferencias entre Bases de Datos de Vulnerabilidades

Existen múltiples bases de datos de vulnerabilidades de seguridad:

| Base de Datos | Herramienta | Cobertura |
|---------------|-------------|-----------|
| **npm Advisory Database** | npm audit, pnpm audit | Vulnerabilidades reportadas a npm |
| **Snyk Vulnerability Database** | Snyk | Investigación propia + npm + otras fuentes |
| **GitHub Advisory Database** | Dependabot | GitHub Security Lab + npm |
| **OSV (Open Source Vulnerabilities)** | osv-scanner | Agregador de múltiples fuentes |
| **NVD (National Vulnerability Database)** | Varios | Base de datos oficial de NIST |

### ¿Por qué Snyk detectó la vulnerabilidad y pnpm no?

**Razones posibles**:

1. **Timing de Reporte**
   - Snyk puede descubrir vulnerabilidades antes de que sean reportadas a npm
   - La vulnerabilidad puede estar en proceso de ser añadida a npm Advisory Database
   - Puede haber un retraso entre el descubrimiento y la publicación oficial

2. **Investigación Propia de Snyk**
   - Snyk tiene su propio equipo de investigación de seguridad
   - Pueden descubrir vulnerabilidades independientemente
   - Tienen acceso a reportes privados de empresas

3. **Criterios de Inclusión**
   - npm puede tener criterios más estrictos para incluir una vulnerabilidad
   - Puede requerir más verificación antes de publicar
   - Puede estar esperando confirmación del maintainer

4. **Versión Específica**
   - La vulnerabilidad puede afectar solo a versiones específicas
   - Next.js 15.5.7 puede no estar en la lista de versiones afectadas en npm
   - Pero Snyk la detectó en su análisis

5. **Backport vs Versión Regular**
   - Next.js 15.4.8 es una versión "backport" con fix de seguridad
   - Esto sugiere que el fix fue aplicado retroactivamente
   - La vulnerabilidad puede no estar oficialmente documentada en npm

## 🔒 Implicaciones de Seguridad

### ¿Es seguro confiar solo en pnpm audit?

**NO**. Esta situación demuestra que:

1. **pnpm audit/npm audit NO son suficientes**
   - Solo consultan la base de datos de npm
   - Pueden tener retrasos en actualizaciones
   - No cubren todas las vulnerabilidades conocidas

2. **Se necesitan múltiples herramientas**
   - Snyk
   - Dependabot (GitHub)
   - osv-scanner
   - Trivy
   - Socket Security

3. **Monitoreo activo es esencial**
   - Revisar PRs de seguridad (Snyk, Dependabot)
   - Seguir anuncios de seguridad de los paquetes
   - Suscribirse a security advisories

## 📊 Comparación de Herramientas

### pnpm audit / npm audit

**Ventajas**:
- ✅ Integrado en el package manager
- ✅ Rápido
- ✅ Sin configuración adicional
- ✅ Gratuito

**Desventajas**:
- ❌ Solo consulta npm Advisory Database
- ❌ Puede tener retrasos
- ❌ Cobertura limitada
- ❌ No detecta todas las vulnerabilidades

### Snyk

**Ventajas**:
- ✅ Base de datos más completa
- ✅ Investigación propia
- ✅ Detección temprana
- ✅ Integración con GitHub
- ✅ Sugerencias de fix automáticas

**Desventajas**:
- ❌ Requiere cuenta
- ❌ Límites en plan gratuito
- ❌ Puede generar falsos positivos

### Dependabot (GitHub)

**Ventajas**:
- ✅ Integrado en GitHub
- ✅ PRs automáticas
- ✅ GitHub Advisory Database
- ✅ Gratuito para repos públicos

**Desventajas**:
- ❌ Solo para proyectos en GitHub
- ❌ Puede ser lento en detectar
- ❌ Menos detallado que Snyk

## 🛡️ Estrategia de Seguridad Recomendada

### Enfoque Multi-Capa

```
┌─────────────────────────────────────────┐
│  1. pnpm audit (Baseline)               │
│     - Ejecutar en cada instalación      │
│     - Incluir en CI/CD                  │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│  2. Snyk (Detección Avanzada)           │
│     - Monitoreo continuo                │
│     - PRs automáticas                   │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│  3. Dependabot (GitHub)                 │
│     - Actualizaciones automáticas       │
│     - Security advisories               │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│  4. Revisión Manual                     │
│     - Changelogs de paquetes            │
│     - Security blogs                    │
│     - CVE databases                     │
└─────────────────────────────────────────┘
```

### Implementación Práctica

#### 1. CI/CD Pipeline

```yaml
# .github/workflows/security.yml
name: Security Audit

on:
  schedule:
    - cron: '0 0 * * *'  # Diario
  push:
    branches: [main]

jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      
      # Auditoría con pnpm
      - name: pnpm audit
        run: pnpm audit
      
      # Auditoría con Snyk
      - name: Snyk Security Scan
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
      
      # Auditoría con osv-scanner
      - name: OSV Scanner
        uses: google/osv-scanner-action@v1
```

#### 2. Scripts Locales

```bash
# scripts/security-check.sh
#!/bin/bash

echo "🔍 Ejecutando auditorías de seguridad..."

echo "\n1️⃣ pnpm audit:"
pnpm audit

echo "\n2️⃣ npm audit (comparación):"
npm audit

echo "\n3️⃣ Snyk test:"
snyk test || echo "Snyk no configurado"

echo "\n4️⃣ Verificar dependencias desactualizadas:"
pnpm outdated

echo "\n✅ Auditoría completada"
```

#### 3. Configuración de Snyk

```yaml
# .snyk
version: v1.22.0
language-settings:
  javascript:
    ignoreUnknownCA: false
patch: {}
ignore: {}
```

#### 4. Configuración de Dependabot

```yaml
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "daily"
    open-pull-requests-limit: 10
    # Priorizar actualizaciones de seguridad
    labels:
      - "security"
      - "dependencies"
```

## 📈 Caso de Estudio: SNYK-JS-NEXT-14173355

### Timeline

1. **Descubrimiento**: Snyk descubre vulnerabilidad en Next.js
2. **Reporte a Vercel**: Snyk reporta a los maintainers de Next.js
3. **Fix Desarrollado**: Vercel crea fix en Next.js 15.4.8
4. **Backport Release**: Se publica 15.4.8 como "backport"
5. **Snyk PR**: Snyk crea PR automática (#15)
6. **npm Advisory**: Aún no publicado en npm Advisory Database

### ¿Por qué el retraso en npm?

Posibles razones:
- Proceso de verificación más largo
- Coordinación con Vercel para disclosure
- Esperando CVE oficial
- Proceso de embargo de seguridad

## 🎯 Conclusiones

### Lecciones Aprendidas

1. **No confiar en una sola herramienta**
   - `pnpm audit` es necesario pero no suficiente
   - Usar múltiples fuentes de información

2. **Monitorear PRs de seguridad**
   - Snyk y Dependabot pueden detectar antes
   - Revisar PRs automáticas regularmente

3. **Versiones "backport" son señales**
   - Next.js 15.4.8 siendo más antigua que 15.5.7 es sospechoso
   - Indica fix de seguridad retroactivo

4. **Actualizar proactivamente**
   - No esperar a que `pnpm audit` detecte
   - Seguir changelogs y security advisories

### Recomendaciones Finales

✅ **Hacer**:
- Ejecutar `pnpm audit` regularmente
- Configurar Snyk o Dependabot
- Revisar PRs de seguridad inmediatamente
- Seguir security advisories de paquetes críticos
- Mantener dependencias actualizadas

❌ **No hacer**:
- Confiar solo en `pnpm audit`
- Ignorar PRs de Snyk/Dependabot
- Retrasar actualizaciones de seguridad
- Asumir que "0 vulnerabilities" = seguro

## 📚 Referencias

- [npm Advisory Database](https://github.com/advisories)
- [Snyk Vulnerability Database](https://snyk.io/vuln/)
- [GitHub Advisory Database](https://github.com/advisories)
- [OSV - Open Source Vulnerabilities](https://osv.dev/)
- [NVD - National Vulnerability Database](https://nvd.nist.gov/)
- [Next.js Security](https://nextjs.org/docs/advanced-features/security-headers)

## 🔗 Enlaces Útiles

- [Snyk PR #15](https://github.com/isidromerayo/TFG_UNIR-react/pull/15)
- [Next.js 15.4.8 Release](https://github.com/vercel/next.js/releases/tag/v15.4.8)
- [SNYK-JS-NEXT-14173355](https://snyk.io/vuln/SNYK-JS-NEXT-14173355)

---

**Conclusión**: `pnpm audit` no detectó la vulnerabilidad porque aún no está en la npm Advisory Database. Esto demuestra la importancia de usar múltiples herramientas de seguridad y no depender de una sola fuente.

**Acción tomada**: Actualizamos Next.js a 15.4.8 basándonos en la PR de Snyk, demostrando la importancia de monitorear múltiples fuentes de seguridad.

---

**Generado**: 6 de diciembre de 2024  
**Autor**: Análisis de seguridad del proyecto TFG_UNIR-react

---

# 🛡️ Riesgos Aceptados — Proyecto TFG_UNIR-angular

**Actualizado**: 15 de agosto de 2026  
**Versión**: 0.2.3

## Vulnerabilidades restantes (sin parche disponible)

> **Resuelto el 12 de septiembre de 2026**: el bump del toolchain de Angular
> (`@angular-devkit/build-angular@21.2.24`) actualizó `less` a `4.9.0`, que ya **no
> depende de `image-size`**. `pnpm audit` (prod + dev) reporta **0 vulnerabilidades**.
> Se mantiene el histórico a continuación.

Tras el tratamiento de `pnpm audit` (30 → 2 vulnerabilidades) mediante actualizaciones de devDependencies y `pnpm.overrides`, permanecían **2 hallazgos high** en dependencias **solo dev** para las que **no existía versión parcheada** (`patched_versions: <0.0.0`).

| Paquete | CVE | Ruta | Riesgo |
|---------|-----|------|--------|
| `image-size` (≤2.0.2) | CVE-2025-71330 | `@angular-devkit/build-angular > less > image-size` | DoS infinito en parser ICNS |
| `image-size` (≤2.0.2) | CVE-2025-71329 | `@angular-devkit/build-angular > less > image-size` | DoS infinito en parser JXL/HEIF |

> **Lista de aceptados usada por el CI** (`.github/workflows/security.yml`): (ninguno).

### Decisión (histórico)
**Aceptado.** Justificación:
- Son dependencias **transitivas de desarrollo** (build toolchain de Angular), **no** se incluyen en el bundle de producción.
- `pnpm audit --prod` reporta **0 vulnerabilidades**.
- El paquete proviene de `less` (transitivo de `@angular-devkit/build-angular`); no hay versión parcheada ni override posible.
- No hay código de la aplicación que invoque directamente a `image-size` ni procese imágenes no confiables en runtime.

### Mitigación futura
- Revisar al actualizar Angular toolchain (las próximas versiones de `@angular/build` pueden reemplazar `less`/`image-size`).
- Aplicar si aparece una versión parcheada de `image-size` o `less`.
- El workflow de seguridad ya trata estas vulns como no bloqueantes (modo warn) cuando afectan solo a devDependencies.

---

# 🛡️ Actualización de seguridad Angular — 21.2.23

**Fecha**: 12 de septiembre de 2026

Se corrigen las **3 vulnerabilidades moderate de producción** que bloqueaban el gate duro `pnpm audit --prod`:

| Paquete | GHSA | Descripción | Corregido en |
|---------|------|-------------|--------------|
| `@angular/core` | GHSA-hh8m-fm6v-7cvg | Sanitization bypass vía directive host bindings | `>=21.2.20` |
| `@angular/compiler` | GHSA-hh8m-fm6v-7cvg | Sanitization bypass vía directive host bindings | `>=21.2.20` |
| `@angular/common` | GHSA-p297-fm68-3q8c | Information leak vía `HttpTransferCache` | `>=21.2.20` |

**Acción**: bump alineado de todo `@angular/*` a `21.2.23` (`@angular/cli` y `@angular-devkit/build-angular` a `21.2.24`) conservando el bloque `pnpm.overrides`.

Además, se acota el override `@babel/core` a `>=7.29.6 <8` y se fija `@babel/core@7.29.7` como devDependency para evitar que `auto-install-peers` resuelva la rama 8.x (incompatible con el `babel-loader` 7 de Karma/Cypress).

**Resultado**: `pnpm audit --prod` → **0 vulnerabilidades**. Además, el toolchain `21.2.24` actualiza `less` a 4.9.0, que deja de arrastrar `image-size`, por lo que `pnpm audit` completo también reporta **0 vulnerabilidades**.

---

# 🛡️ Actualización de seguridad Angular — 21.2.25

**Fecha**: 1 de octubre de 2026
**Run afectado**: [Security Audit #36836499061](https://github.com/isidromerayo/TFG_UNIR-angular/actions/runs/36836499061)

Se corrige la **vulnerabilidad high de producción** que bloqueaba el gate duro `pnpm audit --prod`:

| Paquete | GHSA | CVE | Descripción | Corregido en |
|---------|------|-----|-------------|--------------|
| `@angular/router` | GHSA-ff3f-86qr-9cv3 | CVE-2026-101896 | SSR: Denial of Service vía parámetros de matriz numéricos en URL | `>=21.2.24` |

**Acción**: bump alineado de `@angular/{animations,common,compiler,core,forms,platform-browser,platform-browser-dynamic,router}` y `@angular/compiler-cli` a `^21.2.25`, conservando `@angular/cli` y `@angular-devkit/build-angular` en `^21.2.24` (no existe `21.2.25` para la toolchain; su última versión en la rama 21.x es `21.2.24`). Se mantiene el bloque `pnpm.overrides` completo.

> Nota: el proyecto no usa SSR, pero el gate `pnpm audit --prod` es estricto y bloquea el run independientemente del vector de explotación.

**Resultado**: `pnpm audit --prod` → **0 vulnerabilidades**; 181 tests verdes, coverage 100% branches, build y lint OK.

---

# 🛡️ Actualización de seguridad del toolchain dev — 2 de octubre de 2026

**Rama**: `security/devtool-vulns-codeql-4.38.2`

Se revisó `pnpm audit` completo y las PR abiertas. El gate de producción ya estaba limpio
(`pnpm audit --prod` → 0), pero el árbol dev reportaba **15 avisos** (1 critical, 7 high,
6 moderate, 1 low), todos en dependencias **transitivas de desarrollo** fuera del bundle de
producción. Se corrigieron **13** subiendo `pnpm.overrides` a las versiones parcheadas:

| Paquete | Antes | Override nuevo | Resuelto |
|---------|-------|----------------|----------|
| `piscina` (critical) | 5.2.0 | `>=5.3.2` | 5.3.2 |
| `webpack-dev-middleware` (high) | 8.1.1 | `>=8.3.0` | 8.3.0 |
| `brace-expansion` (high/mod) | 5.0.9 | `>=5.0.12` | 5.0.12 |
| `engine.io` (high) | 6.6.9 | `>=6.6.10` | 6.6.11 |
| `basic-ftp` (high) | 5.3.1 | `>=6.2.1` | 6.2.1 |
| `js-yaml` (mod) | 5.4.2 | `>=5.4.1` | 5.4.2 |
| `fast-uri` (mod) | 4.1.4 | `>=4.1.5` | 4.2.1 |
| `ip-address` (mod) | 10.7.0 | `>=10.7.1` | 10.7.3 |
| `serialize-javascript` (low) | 7.1.1 | `>=7.1.2` | 7.1.2 |

**Riesgo aceptado (sin parche upstream).** `extract-zip@2.0.1`, transitivo de
`pa11y-ci > puppeteer > @puppeteer/browsers` (`patched_versions: <0.0.0`). Es una dependencia
**solo dev** del escáner de accesibilidad, no entra en el bundle de producción y no procesa
archivos ZIP de terceros en runtime. Aceptado y añadido a la lista del CI
(`.github/workflows/security.yml`).

**Resultado**: `pnpm audit --prod` → **0 vulnerabilidades**; `pnpm audit` completo pasa de
**15 → 2** (únicamente los 2 avisos high de `extract-zip`, aceptados). El workflow de seguridad
solo emite warning si quedan vulnerabilidades dev **no aceptadas**.

**CodeQL.** Las PR dependabot #265 (`analyze`) y #266 (`init`) fallaban porque cada una subía
solo una de las dos acciones a 4.38.2, provocando el desajuste
`Loaded a configuration file for version '4.38.2', but running version '4.38.1'`. Se sustituyen
por un único cambio que actualiza **init y analyze** al mismo SHA 4.38.2
(`.github/workflows/codeql.yml`).

---

# 🛡️ Alertas de Dependabot y auditoría dev — 15 de octubre de 2026

**Rama**: `security/dependabot-alerts-oct-2026`
**Alcance**: 5 alertas abiertas de Dependabot (#214, #228, #241, #242, #243) + los avisos extra
que `pnpm audit` reportaba y Dependabot no había abierto.

El gate duro de producción nunca estuvo en riesgo (`pnpm audit --prod` → 0). Partíamos de
**12 avisos dev / 7 módulos** (4 critical, 7 high, 1 moderate), todos en dependencias
**transitivas de desarrollo** fuera del bundle de producción.

## Corregido

| Paquete | Antes | Acción | Resuelto | Alerta |
|---------|-------|--------|----------|--------|
| `shell-quote` | 1.10.0 | override `>=1.8.4` → `>=1.11.0` | 1.12.0 | #242 (critical) |
| `http-cache-semantics` | 4.2.0 | override nuevo `>=4.3.0` | 4.3.0 | #241 (high) |
| `@modelcontextprotocol/sdk` | 1.30.0 | `@angular/cli` `^21.2.24` → `^21.2.27` (pinea 1.31.0) | 1.31.0 | #243 (high) |
| `extract-zip` | 2.0.1 | `pa11y-ci` `^4.1.1` → `^5.0.0` (puppeteer 25 + `@puppeteer/browsers` 3.x ya no lo usan) | **eliminado** | #214, #228 (high ×2) |
| `handlebars` | 4.7.9 | override nuevo `>=4.7.10` | 4.7.10 | — |
| `source-map-js` | 1.2.1 | override nuevo `>=1.2.2` | 1.2.2 | — |
| `proxy-addr` | 2.0.7 | override nuevo `>=2.0.8` | 2.0.8 | — |
| `compression` | 1.8.1 | override nuevo `>=1.8.2` | 1.8.2 | — |

`@angular-devkit/build-angular` se alinea a `^21.2.27` (mismas dependencias y peers que
`21.2.24`; `@angular/core`/`compiler-cli` se mantienen en `^21.2.25`, que es el techo de la rama
21.2.x). No se toca ningún pin de seguridad existente de `pnpm.overrides`.

## Riesgo aceptado (sin parche upstream)

Ninguno: el advisory `braces` (`GHSA-vfj7-8cjw-p6xm`) fue retirado por GitHub el 2026-10-23,
por lo que ya no aplica y se ha retirado de la lista del CI.

## Verificación

- `pnpm install` (pnpm 10.17.1, sin migración de lockfile): +36 / −88 paquetes.
- `pnpm audit --prod` → **0 vulnerabilidades**.
- `pnpm audit` completo → **0 vulnerabilidades**.
- `pnpm run lint` OK · `pnpm run test-headless-cc` 181 tests, branches 100 % · `pnpm run build` OK.
- `pnpm run a11y` con `pa11y-ci@5.0.0`: configuración `.pa11yci`, runners y reporters
  (`pa11y-ci-reporter-html`) funcionan igual. Único error (`h1` vacío en `/curso/12`) reproducido
  también con `pa11y-ci@4.1.1`: es dependiente de datos y se debe a que no había backend en
  `:8080` durante la prueba, no un cambio de comportamiento de la herramienta.

## Decisión

`pa11y-ci` 5.0.0 es un major que solo sube dependencias (pa11y 10, retirada de `kleur`) sin cambios
de CLI ni de formato de configuración; es la vía para eliminar `extract-zip` de verdad en lugar de
convivir con dos avisos sin parche. `@modelcontextprotocol/sdk` se corrige subiendo el CLI (que ya
pinea la 1.31.0 parcheada) en lugar de forzar un `override`, evitando desalinear el servidor MCP de
la versión que prueba Angular.



---

## Iteración 2026-10-25: Dependabot dev/transitive advisories

### Contexto (2026-10-25)

Dependabot abrió 19 alertas (todas *development/transitive*) sobre `pnpm-lock.yaml`:
`@modelcontextprotocol/sdk`, `launch-editor`, `undici`, `vite`, `fast-uri`, `hono`,
`serialize-javascript` (además de `body-parser`, `zod`, `ip-address` detectados por `pnpm audit`).
El gate duro `pnpm audit --prod` ya era 0; el objetivo es dejar también `pnpm audit` completo en 0
sin mergear los PRs de Dependabot (lockfile incompatible con `pnpm.overrides`).

### Cambios en `package.json` (`pnpm.overrides`) — 2026-10-25

Bumps de overrides existentes + 3 nuevos:

| Paquete | Antes | Después | Versión resuelta |
|---|---|---|---|
| `undici` | `>=8.9.0` | `>=8.12.2` | 8.12.3 |
| `serialize-javascript` | `>=7.1.2` | `>=7.1.3` | 7.1.4 |
| `hono` | `>=4.12.34` | `>=4.13.11` | 4.13.14 |
| `fast-uri` | `>=4.1.5` | `>=4.2.3` | 4.2.3 |
| `launch-editor` | `>=2.14.1` | `>=2.14.2` | 2.14.2 |
| `vite` | `>=8.0.16` | `>=8.3.3` | 8.3.5 |
| `body-parser` | `>=1.20.6` | `>=2.4.0` | 2.4.0 |
| `ip-address` | `>=10.7.1` | `>=10.7.4` | 10.7.5 |
| `@modelcontextprotocol/sdk` | (nuevo) | `>=1.32.0` | 1.32.2 |
| `zod` | (nuevo) | `>=4.6.6` | 4.6.6 |

`zod` se fuerza de 3.x a 4.6.6 (override) para cubrir el advisory en `chromium-bidi` (Cypress);
validado con `pnpm run cypress:run` (3/3 specs pasando).

### Verificación (2026-10-25)

- `pnpm install` (pnpm 10.17.1) → OK, sin migración de lockfile.
- `pnpm install --frozen-lockfile` → OK.
- `pnpm audit --prod` → **0 vulnerabilidades**.
- `pnpm audit` completo → **0 vulnerabilidades**.
- `pnpm run lint` → OK · `pnpm run test-headless` → 181 SUCCESS · `pnpm run build` → OK.
- `pnpm run cypress:run` → 3/3 specs OK.
- `pnpm security:accepted` → OK (registro sigue vacío).

---

## Iteración 2026-10-30: revisión completa de `pnpm.overrides`

### Contexto (2026-10-30)

Tras la iteración del 25-oct, OSV publicó entre el 27 y el 29-oct nuevos advisories que afectaban a
paquetes cuyos overrides se habían quedado en el mínimo anterior. `pnpm audit --prod` seguía en 0
(todo es *dev/transitive*), pero `pnpm audit` completo volvió a 5 avisos (1 high, 3 moderate, 1 low).
Dependabot **no** los refleja (sigue con 0 alertas abiertas) porque no resuelve los
`pnpm.overrides` del lockfile; por eso se auditó localmente y se revisaron los overrides uno a uno.

### Vulnerabilidades detectadas (todas dev/transitive, con parche)

| Sev | Paquete | Ruta | Advisory | Floor anterior |
|---|---|---|---|---|
| high | `systeminformation` 5.33.10 | `cypress` | GHSA-3f7j-7jwc-fxfj / CVE-2026-116576 | `>=5.31.6` |
| moderate | `systeminformation` | `cypress` | GHSA-7648-jmwf-vw7j / CVE-2026-116674 | `>=5.31.6` |
| low | `systeminformation` | `cypress` | GHSA-4vjg-vx72-qq4g / CVE-2026-116673 | `>=5.31.6` |
| moderate | `@hono/node-server` 2.1.1 | `@angular/cli` → `@modelcontextprotocol/sdk` | GHSA-rmxm-3fg6-px4f / CVE-2026-118663 | `>=2.0.10` |
| moderate | `qs` 6.16.0 | `@angular-devkit/build-angular` → `webpack-dev-server` → `express` | GHSA-6pq8-jhm2-2vcw / CVE-2026-110816 | `>=6.16.0` |

### Cambios en `package.json` (`pnpm.overrides`) — 2026-10-30

Bumps para cubrir los advisories + alineación de floors que, aun resolviendo ya a versión parcheada,
seguían declarando una versión mínima vulnerable (defensa en profundidad):

| Paquete | Antes | Después | Versión resuelta |
|---|---|---|---|
| `systeminformation` | `>=5.31.6` | `>=5.33.16` | 5.33.19 |
| `qs` | `>=6.16.0` | `>=6.16.1` | 6.17.1 |
| `@hono/node-server` | `>=2.0.10` | `>=2.1.3` | 2.1.5 |
| `flatted` | `>=3.4.0` | `>=3.4.2` | 3.4.2 |
| `http-proxy-middleware` | `>=3.0.6` | `>=4.1.1` | 4.2.0 |
| `postcss-selector-parser` | `>=7.1.3` | `>=7.1.6` | 7.1.6 |
| `tmp` | `>=0.2.6` | `>=0.2.7` | 0.2.7 |

### Revisión del resto de overrides
Contraste de los 50 overrides contra OSV (`api.osv.dev`, por paquete y versión mínima) y contra las
versiones realmente resueltas en `pnpm-lock.yaml`:

- **0 overrides con versión instalada vulnerable** tras el cambio.
- **5 overrides son hoy no-ops** (el paquete ya no está en el árbol): `@isaacs/brace-expansion`,
  `basic-ftp`, `node-forge`, `rollup`, `websocket-driver`. Se mantienen como defensa en profundidad
  por si una dependencia futura los reintroduce; no afectan a la resolución actual.
- `node-forge >=1.4.0` tiene un advisory sin parche (GHSA-86w9-cpqp-85rv) pero el paquete no está
  en el árbol, por lo que **no** se registra como advisory aceptado.
- Ningún override queda con un floor por debajo de la versión parcheada de un advisory que le afecte.

### Verificación (2026-10-30)

- `pnpm install` (pnpm 10.17.1) → OK; `pnpm install --frozen-lockfile` → OK.
- `pnpm audit --prod` → **0 vulnerabilidades**; `pnpm audit` completo → **0 vulnerabilidades**.
- `pnpm run lint` → OK · `pnpm run test-headless` → 181 SUCCESS · `pnpm run build` → OK.
- `pnpm security:accepted` → OK (registro vacío).

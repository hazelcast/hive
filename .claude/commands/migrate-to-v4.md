# Hive v4 Migration Assistant

You are helping a client app: `mc` (../management-center) or `cloud` (../hazelcast-cloud-frontend) migrate its `@hazelcast/ui` dependency from v3 to v4.

## Key concept: no `/old` fallback

Hive 4.0–4.1 shipped a `@hazelcast/ui/old` subpath with the v3 implementations of changed components. It was removed in 4.2.0, so every breaking change has to be migrated to the v4 API before upgrading to 4.2.0 or later. Existing `@hazelcast/ui/old` or `@hazelcast/ui/lib/old` imports must be migrated as well.

---

## Step-by-step process

### 1. Upgrade the package

```bash
npm install @hazelcast/ui@latest
```

Run the test suite immediately after. Failures indicate where breaking changes are.

### 2. Load the migration guide

Ask the user for the path to `docs/migration-v4.md` from the hive repo, or read it if already available. This is the source of truth for all breaking changes.

### 3. Inventory all hive imports

Search the client codebase:

```bash
grep -r "@hazelcast/ui" src --include="*.tsx" --include="*.ts" -l
```

For each file, note which components are imported.

### 4. Migrate each component

For every component that has a breaking change in the migration guide, apply the prop/behavior/CSS changes from `docs/migration-v4.md` at every usage site, including files that still import from `@hazelcast/ui/old` or `@hazelcast/ui/lib/old`.

For components with no breaking changes — nothing to do.

### 5. CSS / SCSS changes

HIVE ships no SCSS: `@hazelcast/ui/styles/constants`, `styles/helpers` and `styles/datepicker*.scss` were removed in 4.2.0. If the client still imports them:

```scss
/* remove these */
@use '@hazelcast/ui/styles/constants' as c;
@use '@hazelcast/ui/styles/helpers' as h;
```

Replace Sass variables and typography mixins with CSS custom properties, and copy any `helpers` mixins the client still needs into the client. The mapping is in `docs/migration-v4.md` under **CSS variables reference**.

### 6. Verify

```bash
npm test        # fix any remaining hive-related failures
npm run build   # ensure no TypeScript errors
```

---

## Output format

After scanning, produce a summary:

```
## Migration summary

### Migrated to v4 API
- <File>: <component> — <description of change>

### No changes needed
- <N> files import @hazelcast/ui but have no breaking changes

### Requires manual review
- <File>:<line> — <reason>
```

---

## Checking for legacy imports

Nothing may import the removed legacy entry point:

```bash
grep -rE "@hazelcast/ui/(lib/)?old" src --include="*.tsx" --include="*.ts"
```

---

## Important

- Do not change non-hive code unless the user asks
- After all fixes, run the client's test suite and fix any remaining failures related to hive
- `@hazelcast/ui/old` no longer exists — never redirect imports to it

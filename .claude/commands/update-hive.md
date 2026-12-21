# Hive Library Update — v4

You are helping update the `@hazelcast/ui` design system from v3 to v4.

## Library context

- **Package:** `@hazelcast/ui` at `/Users/mykolafant/Desktop/projects/hive`
- **Components:** `src/components/` — each component has its own `.tsx` + `.module.scss` (being replaced with `.module.css`)
- **Public API:** everything exported from `src/index.ts`
- **Stories:** `__stories__/<Component>.stories.tsx`
- **Tests:** `__tests__/<Component>.test.tsx`
- **Styles:** global tokens/constants in `styles/`

## Breaking changes

There is no legacy fallback: the `@hazelcast/ui/old` entry point with preserved v3 components was removed in 4.2.0. A breaking change updates the component in place, is documented in `docs/migration-v4.md`, and must be released as a minor or major version, never a patch.

## v4 rules

### SCSS → CSS

- All `*.module.scss` files must be migrated to `*.module.css`
- Replace `@use`/`@forward` with standard CSS custom properties
- Move shared design tokens to CSS variables in `styles/` (not SCSS variables/mixins)
- Update all `import styles from './Foo.module.scss'` → `import styles from './Foo.module.css'`

### Updating an existing component (breaking change)

1. Read the current component file (`src/components/<Name>.tsx`) and its SCSS module
2. Update `src/components/<Name>.tsx` with the new v4 changes
3. Migrate `src/components/<Name>.module.scss` → `src/components/<Name>.module.css` with the new styles
4. Update the story in `__stories__/` to reflect the new API
5. Update the test in `__tests__/` — keep tests passing
6. Log the change in `docs/migration-v4.md`

### Updating an existing component (non-breaking change)

Same steps as above. Log the change only if it affects the public API or visual output.

### Adding a new component

1. Create `src/components/<Name>.tsx`
2. Create `src/components/<Name>.module.css` (CSS, not SCSS)
3. Export from `src/index.ts`
4. Create `__stories__/<Name>.stories.tsx`
5. Create `__tests__/<Name>.test.tsx` with at minimum a render + accessibility test
6. Log the addition in `docs/migration-v4.md` under **New components**

### Removing a component

1. Remove it from `src/index.ts` and delete its source, styles, story and test
2. Log it under **Removed components** in `docs/migration-v4.md`, with the replacement to use

## Logging breaking changes (critical)

After **every** change that affects the public API or visual output, update `docs/migration-v4.md`.
Use the format defined in that file. Be specific — include before/after code examples.

Categories:

- **Updated component** — breaking prop/style/behavior change
- **Removed component** — removed from the main export, with its replacement
- **New component** — added to the library
- **CSS change** — class names or CSS variables changed

## Checklist per breaking change

- [ ] New component updated in `src/components/`
- [ ] SCSS → CSS migrated for the new component
- [ ] Story updated
- [ ] Tests updated and passing
- [ ] Unused imports and variables removed from every edited file (both source and test)
- [ ] `docs/migration-v4.md` updated
- [ ] `src/index.ts` unchanged (or updated if exports changed)

## REQUIRED: Update migration guide on breaking changes

After any task that introduces a **breaking change** (removed prop, renamed prop, changed type, visual redesign), you **must** update `docs/migration-v4.md` before considering the task done:

1. Add a row to the summary table (Category, Component, Change)
2. Add a full section under the appropriate heading (Updated / Removed / New) with before/after code examples and a prop change table

Non-breaking changes (internal refactors, bug fixes) do not need a migration guide entry.

## Running checks

```bash
npm test                          # all tests
npm test -- --testPathPattern=Foo # single component
npm run lint                      # ESLint
npm run dev                       # Storybook to verify visually
```

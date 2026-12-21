# Hazelcast Hive

![](./hive.png)

Hazelcast's React design system, built with accessibility in mind.

**Live Storybook**: https://master--5f80b6aa3ceb290022dfea61.chromatic.com/

## Installation

```
npm i @hazelcast/ui
```

Use the `@next` dist-tag for the latest canary build: `npm i @hazelcast/ui@next`.

## Usage

The package ships TypeScript compiled to `ES2018` — configure your bundler if you need to support older environments.

Styles are plain CSS modules imported per-component and use the `--hive-*` custom properties. Import the tokens and fonts once, at the app root (on Next.js, [global CSS](https://github.com/vercel/next.js/blob/master/errors/css-global.md) can only be imported there):

```typescript
import '@hazelcast/ui/styles/variables.css'
import '@hazelcast/ui/styles/typography/open-sans.css'
import '@hazelcast/ui/styles/typography/pp-telegraf.css'
// Calendar / CalendarRange also need the react-datepicker base styles
import 'react-datepicker/dist/react-datepicker.css'
```

### SSR

Components use [`react-uid`](https://github.com/thearnica/react-uid) for stable IDs. Wrap your app in `UIDReset` (and `UIDFork` for code-splitting) — see the [react-uid README](https://github.com/thearnica/react-uid#code-splitting).

## Development

```
npm install
npm run dev          # Storybook on :6006
npm test             # Jest unit tests
npm run lint         # ESLint
npm run compile      # compile src/ to lib/
npm run verify-all   # lint + test + build-storybook + visual regression
```

Visual regression tests use [Loki](https://loki.js.org/) against Storybook stories. If `npm run test:visual` fails on an intended change, review the diffs under `.loki`, then run `npm run test:visual:approve` to update the reference screenshots.

See `CLAUDE.md` for project structure and code conventions.

## Releasing

Releases are triggered manually via the ["manual release" GitHub Actions workflow](.github/workflows/release.yml):

1. Run the workflow (`workflow_dispatch`) with the desired version bump type.
2. It opens a PR bumping the version and enables auto-merge.
3. Once a code owner approves and it merges, npm publish and git tagging happen automatically.

# Migrating to HIVE

`@hazelcast/ui` is the HIVE design system. This guide summarizes breaking changes and how to migrate legacy usage to current HIVE APIs.

---

## Legacy `/old` entry point removed

Earlier releases kept legacy implementations of changed components at `@hazelcast/ui/old`. That entry point has been removed; migrate remaining imports to the current HIVE APIs described below.

To find imports that still need migrating:

```bash
grep -rE "@hazelcast/ui/(lib/)?old" src --include="*.tsx" --include="*.ts"
```

---

## Summary of breaking changes

<!-- Updated as HIVE is built. -->

| Category | Component                                                                                 | Change                                                                                                                                                                                                                      |
| -------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Updated  | `SimpleTable`                                                                             | Radix UI-inspired structure; `.Td` → `.Cell`, `.Th` → `.ColumnHeaderCell`; new `.RowHeaderCell`; new `variant`, `align`, `justify` props; SCSS → CSS                                                                        |
| Updated  | `Table`                                                                                   | Borderless by default; optional surface, title, description, search and actions; redesigned rows and headers                                                                                                                |
| Updated  | `Card`                                                                                    | Bordered cards and separators use a subtler theme-aware border color                                                                                                                                                        |
| Updated  | `Tooltip`                                                                                 | Radix UI base; new props; no render-prop children                                                                                                                                                                           |
| Updated  | `Badge`                                                                                   | `size` prop removed; borders + 8px radius added                                                                                                                                                                             |
| Updated  | `Button`                                                                                  | HIVE rebrand; `color` × `variant` axes (variant: contained/outlined/ghost/link, color: primary/secondary/warning/danger); `tooltipColor` removed; `size` reintroduced (`small`/`regular`); `capitalize` removed; SCSS → CSS |
| Updated  | `IconButton`                                                                              | HIVE rebrand; `kind` → `variant`; `size` is `sm`/`md`/`lg`; `padding` removed; SCSS → CSS                                                                                                                                   |
| New      | `ButtonGroup`                                                                             | Group of joined `Button`s sharing border-radius and shadow                                                                                                                                                                  |
| New      | `SideNavigation`                                                                          | Full-height desktop navigation and mobile drawer; defaults open and uses an application-owned mobile trigger                                                                                                                |
| Removed  | `AppSidebarItem`, `AppSidebarSection`, `AppSidebarFavorites`, `AppSidebarMenuItemCounter` | Use `SideNavigation` and its item, section, and badge APIs; manage favorites in the application                                                                                                                             |
| Removed  | `TopNavigation`                                                                           | Removed along with its type export; migrate header content and controls to an application-owned layout                                                                                                                      |
| Updated  | `Toggle`                                                                                  | HIVE pill switch; SCSS → CSS; no ON/OFF label                                                                                                                                                                               |
| Updated  | `TextField`                                                                               | HIVE rebrand; 36px height; 8px radius; `--hive-*` tokens; SCSS → CSS                                                                                                                                                        |
| Updated  | `TextArea`                                                                                | HIVE rebrand; 8px radius; white surface; neutral border, purple focus ring, error border; `--hive-*` tokens; SCSS → CSS                                                                                                     |
| Updated  | `NumberField`                                                                             | HIVE rebrand; inherits HIVE `TextField` input; single Regular size (`size` prop removed); stepper buttons re-tokenised to `--hive-*`; SCSS → CSS                                                                            |
| Updated  | `Checkbox`                                                                                | HIVE rebrand; primary fill when checked; 4px radius box; focus halo; `--hive-*` tokens; SCSS → CSS                                                                                                                          |
| Updated  | `Tabs`                                                                                    | HIVE visual redesign; line-tab style with active underline and hover color treatment; no API changes; SCSS → CSS                                                                                                            |
| Updated  | `Modal`                                                                                   | HIVE redesign; new `intent`, `eyebrow`, `description`, `helperLink` props; tinted header gradient and framed icon tile; Cancel now precedes primary actions in DOM order; SCSS → CSS                                        |
| Updated  | `SelectField` / `MultiSelectField` / `CheckableSelectField`                               | HIVE rebrand; 36px height; 8px radius; new menu surface + hover/selected states; `--hive-*` tokens; SCSS → CSS                                                                                                              |
| Updated  | `AutocompleteField`                                                                       | HIVE rebrand; 36px height; 8px radius; new menu surface + hover/selected states; `--hive-*` tokens; SCSS → CSS                                                                                                              |
| Updated  | `PasswordField`                                                                           | Uses HIVE `TextField` styling; locked to a single compact size (`size` prop removed); reveal eye button gains a circular hover/focus ring matching `NumberField`                                                            |
| Updated  | `InteractiveListFormik`                                                                   | HIVE redesign for tokenized list-entry input with integrated add button, refreshed item chips, and docs/stories overhaul; API unchanged; SCSS → CSS                                                                         |
| Updated  | `Toast`                                                                                   | Rebuilt on Radix UI Toast; new `variant` prop (`success/error/warn/info`), replaces `type` (`success/info/warning/critical`); `id`, `open`, `onOpenChange`, `duration` props replace react-toastify coupling; SCSS → CSS    |
| Updated  | `Alert`                                                                                   | HIVE restyle; tinted surface, matching border and coloured icon/title reusing the Toast colour system; full-width banner; API unchanged; SCSS → CSS                                                                         |
| Updated  | `Notification`                                                                            | HIVE restyle; tinted surface, matching border and coloured icon/text reusing the Toast colour system; 8px radius; API unchanged; SCSS → CSS                                                                                 |
| Removed  | `@hazelcast/ui/old`                                                                       | Legacy components and the `/old` entry point are removed; migrate to the main entry                                                                                                                                         |

---

## Updated components

Components that changed in a breaking way.

### Table

`Table` no longer adds a border or rounded corners by default. Rows use horizontal separators instead of stripes and vertical grid lines, and cells use HIVE text typography. Tables already inside a card can keep their existing wrapper and use the default `ghost` variant. For a standalone table, use `variant="surface"` to provide a single framed surface without a separate card.

The optional title, description, search and actions are part of the table layout. Search is controlled by the consumer; pass the same value as `searchValue` to use the table's existing local filtering, or omit `searchValue` when filtering on the server.

```tsx
const [query, setQuery] = useState('')

<Table
  variant="surface"
  title="Members"
  description="Members in this cluster"
  actions={<Button onClick={exportMembers}>Export</Button>}
  search={{ value: query, onChange: setQuery, ariaLabel: 'Search members', placeholder: 'Search members...' }}
  searchValue={query}
  columns={columns}
  data={members}
/>
```

Set `titleTagName` to the appropriate heading level when needed. Remove a surrounding card if switching to the `surface` variant; keep it when using `ghost`. All columns scroll together when the table overflows. Expanded content uses a themed inset surface; avoid wrapping it in another card.

Table header and data cells are 40px high, with compact spacing around titles and controls. The header has rounded top corners matching cards.

Empty tables hide column headings and show “No data yet”, or “No results found” when searching. The title, search and actions remain visible. Use `noDataTitle` and optional `noDataDescription` to supply application-specific text; the description is shown for both empty and no-results states.

Numeric values use Menlo or Consolas when available, with a bundled Fira Code Latin subset ([SIL Open Font License 1.1](../styles/typography/fonts/FiraCode-LICENSE.txt)) as a fallback. These fonts provide tabular digits and slashed zeros; the bundled font is requested only when a local font is unavailable and numeric cells need it. Unsupported characters fall back to HIVE's monospace font. The subset omits contextual ligatures, which are disabled for numeric cells. Numbers are detected from the underlying value, including numbers wrapped in native elements. Use `numeric: true` for formatted numeric strings or custom component values, or `numeric: false` to opt out. Set `align: 'right'` on numeric columns for comparison. Review application CSS that assumed the previous table border, row striping, cell height or font.

### Card

Bordered cards and their optional separators use `--hive-color-card-border-v4`, a subtler theme-aware color. The standalone table surface uses the same border color.

### Select option tooltips

`SelectField` retains its truncation-only tooltip by default. To use native titles for menu options and disable the selected value's Hive tooltip, without importing select internals or `react-select`, use:

```tsx
import { SelectField } from '@hazelcast/ui'

;<SelectField
  name="cluster"
  label="Select cluster"
  options={options}
  value={value}
  onChange={setValue}
  optionTooltip="native"
  singleValueTooltipVisible={false}
/>
```

Native option titles contain the option label and appear whether or not it is truncated. `SelectFieldOption` and `SelectFieldProps` are also available as type imports from `@hazelcast/ui`.

### Side navigation integration

- Desktop navigation starts open unless a persisted state exists. Use controlled `open` and `onOpenChange` when the application needs to own expansion state. Favorites and persisted section state are application-owned and existing keys are not migrated automatically.
- For external controls, provide a stable `id`, connect `aria-controls`, and reflect controlled state with `aria-expanded`. Use `mobileOpen`/`onMobileOpenChange` for the modal drawer. `ResponsiveNavigationProvider` and `useResponsiveNavigation()` optionally share breakpoint and drawer state with the header.
- Use `mobileDialogClassName` for a drawer's header offset and `--side-navigation-panel-width` / `--side-navigation-backdrop-background` overrides. The header remains outside the modal focus scope.
- Desktop navigation is always viewport-height and participates in the page layout. Place it beside the entire page, including the header, to span top to bottom. Its expanded width is content-sized (minimum 256px); the collapsed rail is 64px. Flex or grid layouts can reserve the actual width automatically.
- Remove manual indentation from children of `SideNavigationExpandableSection`; use `nested` only for standalone items.
- Optional `trailingAction` adds an independent pin/action outside the destination link. Keep favorites and route selection in application state; mark only one copy of a destination active.
- Set `showScrollIndicator={false}` to opt out of the new overflow arrow.

See the SideNavigation Storybook documentation for component behavior, editable examples, router adapters, and styling hooks.

For applications using an earlier SideNavigation preview, replace removed options as follows. There is no `/old` fallback for this new component.

| Earlier option                                     | Replacement                                                                                                                                                            |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `initialOpen`                                      | The default is open; use controlled `open` and `onOpenChange` if another initial state is required. Existing persisted state still takes precedence when uncontrolled. |
| `namespaceStorage`                                 | Manage favorites and section state in the application and migrate previously stored values explicitly if needed.                                                       |
| `showMobileTrigger` and `classNames.mobileTrigger` | Provide and style an application-owned trigger; control the drawer with `mobileOpen` and `onMobileOpenChange`.                                                         |
| `viewportPinned`                                   | Full-height layout is standard; place the navigation and page shell as siblings.                                                                                       |

```tsx
// Before
<SideNavigation ariaLabel="Main" initialOpen={false} viewportPinned showMobileTrigger={false} />

// After: the host owns the trigger and mobile state
<button aria-controls="main-nav" aria-expanded={mobileOpen} onClick={() => setMobileOpen(true)}>Open navigation</button>
<SideNavigation id="main-nav" ariaLabel="Main" mobile={isMobile}
  mobileOpen={mobileOpen} onMobileOpenChange={setMobileOpen} />
```

Status icons must use semantic foreground tokens, not raw palette colors or inherited menu text. For example:

```tsx
<Icon icon={AlertTriangle} size="small" color="var(--hive-color-warning-text-v4)" ariaLabel="Members require attention" />
```

Use `--hive-color-error-text-v4`, `--hive-color-success-text-v4`, and `--hive-color-info-text-v4` for error, success, and information respectively. These tokens adapt to light and dark schemes. Give meaningful icons an accessible label (or hide them when adjacent text already conveys the same status); color alone must not convey status.

### `TopNavigation` removal

`TopNavigation` and `TopNavigationProps` have been removed from `@hazelcast/ui`. Move any branding, navigation, actions, responsive layout and menu behavior previously passed to its props into an application-owned header or page layout. `AppHeader` remains unchanged.

For a mobile `SideNavigation` drawer, keep a mounted, accessible trigger in the application layout, give the sidebar a stable `id`, and connect the trigger with `aria-controls` and `aria-expanded`. Control the drawer with `mobileOpen` and `onMobileOpenChange`; preserve routing, permissions and focus behavior in the application. Review and update Management Center and Cloud integrations when adopting this change.

<!-- Template:
### `<ComponentName>`

<Short description of what changed and why.>

**Prop changes:**
| Prop | legacy | HIVE |
|---|---|---|
| `oldProp` | `string` | removed — use `newProp` |

**Before:**
```tsx
<ComponentName oldProp="value" />
```

**After:**
```tsx
<ComponentName newProp="value" />
```
-->

### `Badge`

The `size` prop and `BadgeSize` type have been removed. Only the small size remains. Badges now have a `1px` semantic border and `8px` border-radius (previously borderless pill shape).

**Prop changes:**

| Prop                         | legacy                       | HIVE                                        |
| ---------------------------- | ---------------------------- | ------------------------------------------- |
| `size?: 'small' \| 'normal'` | optional, default `'normal'` | removed — always small                      |
| `icon?: BadgeIconDescriptor` | n/a                          | new — overrides the default type-based icon |

**Type changes:**

`BadgeSize` type is no longer exported.

**Before:**

```tsx
import { Badge, BadgeSize } from '@hazelcast/ui'
<Badge type="success" size="normal" content="Active" />
<Badge type="warning" size="small" content="Pending" />
```

**After:**

```tsx
import { Badge } from '@hazelcast/ui'
<Badge type="success" content="Active" />
<Badge type="warning" content="Pending" />

// Custom icon
import { Star } from 'react-feather'
<Badge type="info" icon={{ icon: Star, ariaLabel: 'Star icon' }} content="Featured" />
```

---

### `Button`

Button has been rebranded to HIVE. The styling axis is now **two orthogonal props**: `variant` controls the visual treatment, `color` controls the semantic intent. `size` is removed. `capitalize` is removed. `tooltipColor` is removed.

**Prop changes:**

| Prop                                                                                                      | legacy                          | HIVE                                             |
| --------------------------------------------------------------------------------------------------------- | ------------------------------- | ------------------------------------------------ |
| `color?: 'primary' \| 'secondary' \| 'warning' \| 'brand' \| 'authPrimary' \| 'authSecondary' \| 'light'` | optional, default `'primary'`   | replaced — see new values below                  |
| `variant?: 'contained' \| 'outlined' \| 'text'`                                                           | optional, default `'contained'` | replaced — see new values below                  |
| `variant?: 'contained' \| 'outlined' \| 'ghost' \| 'link'`                                                | n/a                             | new — visual treatment, default `'contained'`    |
| `color?: 'primary' \| 'secondary' \| 'warning' \| 'danger'`                                               | n/a                             | new — semantic intent, default `'primary'`       |
| `size?: 'small' \| 'regular'`                                                                             | n/a                             | removed                                          |
| `tooltipColor?: 'dark' \| 'secondary'`                                                                    | optional                        | removed — tooltip color follows the design token |
| `capitalize?: boolean`                                                                                    | optional, default `true`        | removed — labels render as-is                    |

**legacy → HIVE mapping:**

| legacy                                                  | HIVE                                            |
| ------------------------------------------------------- | ----------------------------------------------- |
| `variant="contained"` (default) + `color="primary"`     | `variant="contained" color="primary"` (default) |
| `variant="contained"` + `color="secondary"`             | `variant="contained" color="secondary"`         |
| `variant="contained"` + `color="warning"`               | `variant="contained" color="warning"`           |
| `variant="contained"` + `color="light"` / dangerous red | `variant="contained" color="danger"`            |
| `variant="outlined"`                                    | `variant="outlined" color="secondary"`          |
| `variant="text"` / `color="light"`                      | `variant="ghost" color="secondary"`             |
| anchor-styled button                                    | `variant="link"` (color is ignored)             |

**Note:** the HIVE `color` is a small, semantic palette (`primary`, `secondary`, `warning`, `danger`). The legacy brand/auth colors are no longer first-class on Button — for those use cases, use `className` and the brand tokens directly.

**Before:**

```tsx
<Button size="medium">Save</Button>
<Button color="secondary" variant="contained">Delete</Button>
<Button color="light" variant="text">Cancel</Button>
<Button capitalize={false}>raw label</Button>
<Button tooltipColor="secondary" tooltip="Hi">Hover me</Button>
```

**After:**

```tsx
<Button>Save</Button>
<Button color="danger">Delete</Button>
<Button variant="ghost" color="secondary">Cancel</Button>
<Button>raw label</Button>
<Button tooltip="Hi">Hover me</Button>
```

---

### `IconButton`

`IconButton` has been rebranded to match the new `Button`. The `kind` prop is replaced by `variant` + `color`. `size` is removed. `padding` is removed. `iconSize` is removed.

**Prop changes:**

| Prop                                                            | legacy                            | HIVE                                      |
| --------------------------------------------------------------- | --------------------------------- | ----------------------------------------- |
| `kind?: 'primary' \| 'transparent'`                             | optional, default `'transparent'` | removed — replaced by `variant` + `color` |
| `variant?: 'contained' \| 'outlined' \| 'ghost' \| 'link'`      | n/a                               | new — default `'contained'`               |
| `color?: 'primary' \| 'secondary' \| 'warning' \| 'danger'`     | n/a                               | new — default `'primary'`                 |
| `size?: 'normal' \| 'small' \| 'medium' \| 'large' \| 'xlarge'` | optional                          | replaced — see `size` below               |
| `size?: 'small' \| 'regular'`                                   | n/a                               | removed                                   |
| `iconSize?: IconSize`                                           | optional                          | removed — derived internally              |
| `padding?: 'small' \| 'normal'`                                 | optional                          | removed — fully driven by `size`          |

**Before:**

```tsx
<IconButton kind="primary" size="medium" padding="normal" icon={X} ariaLabel="Close" />
```

**After:**

```tsx
<IconButton variant="contained" color="primary" icon={X} ariaLabel="Close" />
```

---

### `Tooltip`

Rebuilt on [Radix UI Tooltip](https://www.radix-ui.com/primitives/docs/components/tooltip). The `placement` / `autoPlacement` prop names are replaced with Radix-aligned equivalents, and the render-prop `children` pattern is replaced with a plain element.

**Prop changes:**

| Prop (legacy)                     | Prop (HIVE)                                     | Notes                                           |
| --------------------------------- | ----------------------------------------------- | ----------------------------------------------- |
| `children: (ref) => ReactElement` | `children: ReactElement`                        | No more render prop — pass the trigger directly |
| `placement?: Placement`           | `side?: 'top' \| 'right' \| 'bottom' \| 'left'` | 12-value floating-ui type → 4-value Radix side  |
| _(part of `placement`)_           | `align?: 'start' \| 'center' \| 'end'`          | Alignment is now a separate prop                |
| `autoPlacement?: boolean`         | `avoidCollisions?: boolean`                     | Matches Radix naming; default `true`            |
| `offset?: number`                 | `sideOffset?: number`                           | Matches Radix naming                            |
| `visible?: boolean`               | `open?: boolean`                                | Matches Radix naming                            |
| `padding?: number`                | _(removed)_                                     | Was used for arrow padding; no longer needed    |

**Before:**

```tsx
import { Tooltip } from '@hazelcast/ui'
;<Tooltip content="Save" placement="top-start" autoPlacement offset={8} visible={show}>
  {(ref) => <button ref={ref}>Save</button>}
</Tooltip>
```

**After:**

```tsx
import { Tooltip } from '@hazelcast/ui'
;<Tooltip content="Save" side="top" align="start" avoidCollisions sideOffset={8} open={show}>
  <button>Save</button>
</Tooltip>
```

---

### `Toggle`

Visual redesign to the HIVE pill switch: `32×18px` track, `16px` white thumb with shadow, brand color on state, neutral color off state, all driven by HIVE design tokens. The inline `ON` / `OFF` text label has been removed — the track state is communicated purely visually. Styles have also been migrated from SCSS to CSS modules.

The public prop contract is unchanged; only visuals and the internal DOM of the track have changed.

**Prop changes:**

| Prop  | legacy          | HIVE                               |
| ----- | --------------- | ---------------------------------- |
| _all_ | same public API | same — visual-only breaking change |

**Visual / DOM changes:**

| Aspect           | legacy                                           | HIVE                                      |
| ---------------- | ------------------------------------------------ | ----------------------------------------- |
| Track size       | `60×24` (`c.$grid * 15 × 6`)                     | `32×18.4`                                 |
| Colors           | `colorSuccess` on / `colorNeutral` off           | `#00d4aa` on / `#b5b8ba` off              |
| State text       | `ON` / `OFF` rendered inside the track           | Removed — visual only                     |
| Stylesheet       | `Toggle.module.scss` with SCSS `@use` and mixins | `Toggle.module.css` using CSS variables   |
| `data-test` hook | `${dataTest}-state` wraps the `ON` / `OFF` text  | `${dataTest}-state` is the track `<span>` |

**Before:**

```tsx
import { Toggle } from '@hazelcast/ui'
;<Toggle name="notifications" checked label="Enable notifications" onChange={onChange} />
// Renders a 60×24 track with the word "ON" inside.
```

**After:**

```tsx
import { Toggle } from '@hazelcast/ui'
;<Toggle name="notifications" checked label="Enable notifications" onChange={onChange} />
// Renders a 32×18 pill with a sliding thumb. No inline text.
```

If you relied on the `ON` / `OFF` text node (e.g. in tests with `getByText('ON')`), switch to asserting `checked` on the input or the `aria-checked` state.

---

### `TextField`

Visual redesign to the HIVE input: compact size (`30px`), `8px` border-radius (was `4px`), `4px 12px` padding, `Inter Medium 14px` label, `Inter Regular 14px` input text, neutral border on default, purple outline on focus, error border on invalid. All values now come from `--hive-*` design tokens. Styles have been migrated from SCSS (`TextField.module.scss`) to CSS modules (`TextField.module.css`).

`size` is removed from the new `TextField` API.

**Prop changes:**

| Prop   | legacy                     | HIVE    |
| ------ | -------------------------- | ------- |
| `size` | `small \| medium \| large` | removed |
| _rest_ | same public API            | same    |

**Visual / token changes:**

| Aspect           | legacy                                                       | HIVE                                                        |
| ---------------- | ------------------------------------------------------------ | ----------------------------------------------------------- |
| Container height | `40px` (`c.$inputHeight`)                                    | `30px` (`calc(var(--hive-grid) * 7.5)`)                     |
| Border radius    | `4px` (`c.$borderRadius`)                                    | `8px` (`var(--hive-border-radius)`)                         |
| Padding          | `c.$grid * 2` vertical / `c.$grid * 3` horizontal            | `4px 12px`                                                  |
| Border (default) | `c.$colorNeutralLight`                                       | `var(--hive-color-border-v4)`                               |
| Border (focus)   | `c.$colorPrimary` outline glow                               | `var(--hive-color-accessibility-outline)` 2px ring          |
| Border (error)   | `c.$colorError`                                              | `var(--hive-color-error-v4)`                                |
| Label            | `c.$colorTextSecondary`                                      | `var(--hive-color-text-v4)`, `Inter Medium 14px`            |
| Placeholder      | `c.$colorTextSecondary`                                      | `var(--hive-color-text-secondary-v4)`, `Inter Regular 14px` |
| Helper text      | `12px`                                                       | `12px` (`var(--hive-font-size-body-smaller)`)               |
| Stylesheet       | `TextField.module.scss` with SCSS `@use`, mixins, `c.$grid…` | `TextField.module.css` using `--hive-*` CSS variables       |

**Before:**

```tsx
import { TextField } from '@hazelcast/ui'
;<TextField name="cluster" label="Cluster name" value={value} onChange={onChange} />
// Renders a 40px-tall input with 4px radius.
```

**After:**

```tsx
import { TextField } from '@hazelcast/ui'
;<TextField name="cluster" label="Cluster name" value={value} onChange={onChange} />
// Renders a 30px-tall compact input with 8px radius and HIVE colors.
```

`NumberField`, `PasswordField`, `AutocompleteField`, `TimeField`, and `SelectField` all consume `TextField`-style classes; their visuals follow automatically.

---

### `TextArea`

Visual redesign to the HIVE multi-line input: `8px` border-radius (was `4px`), white surface (`--hive-color-neutral-white-v4`), neutral border on default (`--hive-color-border-v4`), purple focus ring (`--hive-color-accessibility-outline`), error border on invalid (`--hive-color-error-v4`), and `8px 12px` padding. Disabled state uses `opacity: 0.5`. The field remains vertically resizable by default (`resizable={false}` to lock). All values now come from `--hive-*` design tokens. Styles have been migrated from SCSS (`TextArea.module.scss`) to CSS modules (`TextArea.module.css`).

`size` is removed from the new `TextArea` API.

**Prop changes:**

| Prop   | legacy            | HIVE    |
| ------ | ----------------- | ------- |
| `size` | `small \| medium` | removed |
| _rest_ | same public API   | same    |

**Visual / token changes:**

| Aspect           | legacy                                                      | HIVE                                                 |
| ---------------- | ----------------------------------------------------------- | ---------------------------------------------------- |
| Border radius    | `4px` (`c.$borderRadius`)                                   | `8px` (`var(--hive-border-radius)`)                  |
| Surface          | `c.$colorOverlayBackground`                                 | `var(--hive-color-neutral-white-v4)`                 |
| Border (default) | `c.$colorNeutralLight`                                      | `var(--hive-color-border-v4)`                        |
| Border (hover)   | `c.$colorPrimary`                                           | `var(--hive-color-text-v4)`                          |
| Border (focus)   | outline mixin glow                                          | `var(--hive-color-accessibility-outline)` 2px ring   |
| Border (error)   | `c.$colorError`                                             | `var(--hive-color-error-v4)`                         |
| Placeholder      | `c.$colorTextSecondary`                                     | `var(--hive-color-text-secondary-v4)`                |
| Stylesheet       | `TextArea.module.scss` with SCSS `@use`, mixins, `c.$grid…` | `TextArea.module.css` using `--hive-*` CSS variables |

---

### `NumberField`

Visual alignment to HIVE. `NumberField` is built on `TextField`, so its input surface (single “Regular” size, 8px radius, neutral border, purple focus ring, error border) is inherited from the HIVE `TextField` automatically. The component-specific styles — the increment / decrement stepper buttons and their positioning — have been migrated from SCSS (`NumberField.module.scss`) to CSS modules (`NumberField.module.css`) and re-expressed with `--hive-*` design tokens.

HIVE fields use a single size, so the `size` prop has been removed from the public API; the field always renders at the Regular size.

**Prop changes:**

| Prop   | legacy                     | HIVE                                                 |
| ------ | -------------------------- | ---------------------------------------------------- |
| `size` | `small \| medium \| large` | **removed** — always renders the single Regular size |
| _rest_ | same public API            | same — visual-only                                   |

**Visual / token changes:**

| Aspect              | legacy                                                       | HIVE                                                              |
| ------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------- |
| Input surface       | legacy `TextField` styles                                    | inherited from HIVE `TextField` (single Regular size, 8px radius) |
| Stepper icon color  | `c.$colorPrimary`                                            | `var(--hive-color-primary-v4)`                                    |
| Stepper glyph line  | `black`                                                      | `var(--hive-color-text-v4)`                                       |
| Spacing / positions | SCSS `c.$grid`, `c.$iconSizeSmall`, `c.$iconSizeSmallMedium` | `calc(var(--hive-grid) * n)`                                      |
| Stylesheet          | `NumberField.module.scss` with SCSS `@use`, `$grid…`         | `NumberField.module.css` using `--hive-*` CSS variables           |

---

### `Checkbox`

Visual redesign to the HIVE checkbox: 16×16 box with `4px` radius, `--hive-color-primary-v4` fill when checked, white check icon, `--hive-color-border-v4` outline when unchecked, subtle drop shadow, and a purple focus ring. Disabled state is communicated via `opacity: 0.5`. Indeterminate (mixed) state remains supported. Styles have been migrated from SCSS (`Checkbox.module.scss`) to CSS modules (`Checkbox.module.css`).

The public prop contract is unchanged; only visuals have changed.

**Prop changes:**

| Prop  | legacy          | HIVE                               |
| ----- | --------------- | ---------------------------------- |
| _all_ | same public API | same — visual-only breaking change |

**Visual / token changes:**

| Aspect          | legacy                                                   | HIVE                                                               |
| --------------- | -------------------------------------------------------- | ------------------------------------------------------------------ |
| Box size        | `iconSizeSmall + 2 × borderWidth`                        | `16px`                                                             |
| Box radius      | `c.$grid` (4px)                                          | `4px` (`calc(var(--hive-grid) * 1)`)                               |
| Box (unchecked) | white bg, `c.$colorNeutralLight` border                  | white bg, `var(--hive-color-border-v4)` border, subtle drop shadow |
| Box (checked)   | `c.$colorSuccess` bg + border                            | `var(--hive-color-primary-v4)` bg + border                         |
| Box (indeterm.) | `c.$colorPrimaryLight`                                   | `var(--hive-color-primary-v4)` (same as checked)                   |
| Box (hover)     | `c.$colorPrimary` border                                 | `var(--hive-color-primary-v4)` border                              |
| Box (focus)     | `outlineFormField` mixin                                 | `var(--hive-color-accessibility-outline)` 2px ring                 |
| Box (disabled)  | `c.$colorNeutralLight` border, `c.$colorNeutral` checked | `opacity: 0.5` on the whole row                                    |
| Box (error)     | `c.$colorError` border                                   | `var(--hive-color-error-v4)` border                                |
| Label           | `bodySmall` typography mixin                             | `Inter Regular 14/20`, `var(--hive-color-text-v4)`                 |
| Label gap       | `c.$grid * 1.25`                                         | `8px` (`calc(var(--hive-grid) * 2)`)                               |
| Stylesheet      | `Checkbox.module.scss`                                   | `Checkbox.module.css` using `--hive-*` CSS variables               |

**Before:**

```tsx
import { Checkbox } from '@hazelcast/ui'
;<Checkbox name="tos" label="Accept terms" checked={value} onChange={onChange} />
// Renders a green-checked legacy checkbox.
```

**After:**

```tsx
import { Checkbox } from '@hazelcast/ui'
;<Checkbox name="tos" label="Accept terms" checked={value} onChange={onChange} />
// Renders a primary-teal HIVE checkbox with focus halo.
```

---

### `Tabs`

Visual redesign to HIVE line-tabs with active underline and hover color treatment. The typography and interaction model remain unchanged. Styles have been migrated from SCSS to CSS modules.

The public prop contract is unchanged; only visuals and internal styling have changed.

**Prop changes:**

| Prop  | legacy          | HIVE                               |
| ----- | --------------- | ---------------------------------- |
| _all_ | same public API | same — visual-only breaking change |

**Visual / DOM changes:**

| Aspect            | legacy                                        | HIVE                                                          |
| ----------------- | --------------------------------------------- | ------------------------------------------------------------- |
| Container height  | `40px` (`c.$grid * 10`)                       | `36px`                                                        |
| Container radius  | none (flex row)                               | `14px` (pill shape)                                           |
| Container bg      | transparent                                   | `#eaebec` (neutral gray)                                      |
| Tab height        | `40px` (`c.$grid * 10`)                       | `29px`                                                        |
| Tab padding       | `1px 20px` (`c.$grid × c.$grid * 5`)          | `5px 9px`                                                     |
| Tab radius        | none (underline style)                        | `14px` (pill shape)                                           |
| Selected state    | blue underline (`borderBottom` + `boxShadow`) | white background (`#fff`)                                     |
| Unselected border | `1px solid` neutral light bottom              | removed (transparent)                                         |
| Stylesheet        | `Tab.module.scss` + `TabList.module.scss`     | `Tab.module.scss` + `TabList.module.scss` using CSS variables |

**Before:**

```tsx
import { TabContextProvider, TabList, Tab, TabPanel } from '@hazelcast/ui'
;<TabContextProvider>
  <TabList ariaLabel="Tabs demo">
    <Tab value={0}>General</Tab>
    <Tab value={1}>Security</Tab>
    <Tab value={2}>Notifications</Tab>
  </TabList>
  <TabPanel value={0}>Content for General</TabPanel>
  <TabPanel value={1}>Content for Security</TabPanel>
  <TabPanel value={2}>Content for Notifications</TabPanel>
</TabContextProvider>
// Renders as a row of underlined tabs with blue underline for selected.
```

**After:**

```tsx
import { TabContextProvider, TabList, Tab, TabPanel } from '@hazelcast/ui'
;<TabContextProvider>
  <TabList ariaLabel="Tabs demo">
    <Tab value={0}>General</Tab>
    <Tab value={1}>Security</Tab>
    <Tab value={2}>Notifications</Tab>
  </TabList>
  <TabPanel value={0}>Content for General</TabPanel>
  <TabPanel value={1}>Content for Security</TabPanel>
  <TabPanel value={2}>Content for Notifications</TabPanel>
</TabContextProvider>
// Renders as a line-tab row with active underline.
```

---

### `SelectField` / `MultiSelectField` / `CheckableSelectField`

Visual redesign of the entire `react-select`-based stack to the HIVE input + menu surface: `36px` control height (was `40px`), `8px` border-radius (was `4px`), purple focus ring, neutral-on-hover and gray-on-selected option rows, and a soft elevation shadow on the menu. All values come from `--hive-*` design tokens. Styles have been migrated from SCSS modules to CSS modules.

The public prop contract is unchanged; only visuals have changed. The same applies to the `*FieldFormik` wrappers.

**Visual / token changes:**

| Aspect            | legacy                                               | HIVE                                               |
| ----------------- | ---------------------------------------------------- | -------------------------------------------------- |
| Control height    | `40px`                                               | `36px` (`calc(var(--hive-grid) * 9)`)              |
| Border radius     | `4px`                                                | `8px` (`var(--hive-border-radius)`)                |
| Border (default)  | `c.$colorNeutralLight`                               | `var(--hive-color-border-v4)`                      |
| Border (hover)    | `c.$colorPrimary`                                    | `var(--hive-color-text-v4)`                        |
| Border (focus)    | `c.$colorPrimary` outline glow                       | `var(--hive-color-accessibility-outline)` 2px ring |
| Menu shadow       | `c.$selectMenuShadowSize` SCSS variable              | `0 4px 12px oklch(0 0 0 / 0.08)` soft elevation    |
| Option (hover)    | `c.$colorNeutral`                                    | `var(--hive-color-surface-hover-v4)`               |
| Option (selected) | `c.$colorPrimary` text                               | `var(--hive-color-surface-active-v4)` filled row   |
| Stylesheet        | `*.module.scss` with SCSS `@use`, mixins, `c.$grid…` | `*.module.css` using `--hive-*` CSS variables      |

---

### `AutocompleteField`

Same HIVE redesign as `SelectField`, with the autocomplete-specific dropdown that visually attaches to the bottom of the control (no top border on the menu, top corners square on the open control).

The public prop contract is unchanged.

---

### `Modal`

HIVE redesign with a richer header anatomy and intent-driven theming. The modal container is wider (`max-width: 480px`), uses the neutral-lighter HIVE surface, and the header carries a soft gradient keyed to the new `intent` prop. An optional 40×40 icon tile, an `eyebrow` label, and a `description` paragraph give modals a consistent look across the product. A `helperLink` slot in the footer renders a docs link next to the actions. Styles have been migrated from SCSS to CSS modules.

**DOM order change:** the Cancel button now precedes the primary actions inside the footer so keyboard focus reaches the safer choice first. Existing consumers that asserted on `footer.children` order will need to update those tests.

**Prop changes:**

| Prop          | legacy    | HIVE                                                                  |
| ------------- | --------- | --------------------------------------------------------------------- |
| `intent`      | —         | new — `'action' \| 'confirm' \| 'info' \| 'danger' \| 'success'`      |
| `eyebrow`     | —         | new — category label above the title                                  |
| `description` | —         | new — short paragraph under the title                                 |
| `helperLink`  | —         | new — `{ label, href, ariaLabel?, target?, rel? }` footer docs link   |
| `icon`        | unchanged | unchanged — now renders inside a framed 40×40 tile coloured by intent |
| `title`       | unchanged | unchanged                                                             |
| `actions`     | unchanged | unchanged — order in footer is now `[Cancel, ...actions]`             |
| `hideActions` | unchanged | unchanged                                                             |
| `closable`    | unchanged | unchanged                                                             |

**Before:**

```tsx
import { Modal } from '@hazelcast/ui'
;<Modal
  isOpen={open}
  onClose={close}
  title="Delete cluster"
  icon={Trash2}
  iconAriaLabel="Delete"
  actions={[{ children: 'Delete', onClick: onDelete, color: 'danger' }]}
>
  This action cannot be undone.
</Modal>
```

**After:**

```tsx
import { Modal } from '@hazelcast/ui'
;<Modal
  isOpen={open}
  onClose={close}
  intent="danger"
  eyebrow="Danger zone"
  icon={Trash2}
  iconAriaLabel="Delete"
  title="Delete cluster"
  description="This permanently deletes the cluster and all data. Backups, IP whitelists, and saved configuration will be removed."
  actions={[{ children: 'Delete forever', onClick: onDelete, color: 'danger' }]}
  helperLink={{ label: 'Learn more in docs', href: '/docs/clusters#delete' }}
/>
```

---

### `SimpleTable`

Restyled to match the [Radix UI Table](https://www.radix-ui.com/themes/docs/components/table) component design. The sub-component names and available props have been updated to align with the Radix API. Two compound sub-components (`.Td` and `.Th`) have been renamed; a new `.RowHeaderCell` sub-component is added. The stylesheet has been migrated from SCSS to CSS modules.

**Prop changes:**

| Prop / Sub-component                                                                               | legacy               | HIVE                                                                   |
| -------------------------------------------------------------------------------------------------- | -------------------- | ---------------------------------------------------------------------- |
| `variant?: 'surface' \| 'ghost'`                                                                   | —                    | new — `'ghost'` (default) is borderless; `'surface'` adds a border box |
| `SimpleTable.Td`                                                                                   | data cell (`<td>`)   | **renamed** to `SimpleTable.Cell`                                      |
| `SimpleTable.Th`                                                                                   | header cell (`<th>`) | **renamed** to `SimpleTable.ColumnHeaderCell`                          |
| `SimpleTable.RowHeaderCell`                                                                        | —                    | new — `<th scope="row">` for row headers                               |
| `SimpleTable.Row` `align?: 'start' \| 'center' \| 'end' \| 'baseline'`                             | —                    | new — vertical alignment of cells within the row                       |
| `SimpleTable.Cell` / `ColumnHeaderCell` / `RowHeaderCell` `justify?: 'start' \| 'center' \| 'end'` | —                    | new — horizontal text alignment                                        |

**Visual / token changes:**

| Aspect          | legacy                                                     | HIVE                                                                   |
| --------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------- |
| Header cells    | unstyled `<th>` inside `<thead>`                           | medium-weight, secondary-color text, neutral-lighter bg, bottom border |
| Row separators  | column-based borders (`border-left`) on `<td>`             | row-based `border-top` between body rows                               |
| Surface variant | —                                                          | 1px border + 8px radius wrapping the table                             |
| Stylesheet      | `SimpleTable.module.scss` with SCSS `@use` and `c.$…` vars | `SimpleTable.module.css` using `--hive-*` CSS variables                |

**Before:**

```tsx
import { SimpleTable } from '@hazelcast/ui'
;<SimpleTable>
  <SimpleTable.Header>
    <SimpleTable.Row>
      <SimpleTable.Th>Id</SimpleTable.Th>
      <SimpleTable.Th>Name</SimpleTable.Th>
    </SimpleTable.Row>
  </SimpleTable.Header>
  <SimpleTable.Body>
    <SimpleTable.Row>
      <SimpleTable.Td>2312312</SimpleTable.Td>
      <SimpleTable.Td>Bob Adams</SimpleTable.Td>
    </SimpleTable.Row>
  </SimpleTable.Body>
</SimpleTable>
```

**After:**

```tsx
import { SimpleTable } from '@hazelcast/ui'
;<SimpleTable variant="surface">
  <SimpleTable.Header>
    <SimpleTable.Row>
      <SimpleTable.ColumnHeaderCell>Id</SimpleTable.ColumnHeaderCell>
      <SimpleTable.ColumnHeaderCell>Name</SimpleTable.ColumnHeaderCell>
    </SimpleTable.Row>
  </SimpleTable.Header>
  <SimpleTable.Body>
    <SimpleTable.Row>
      <SimpleTable.Cell>2312312</SimpleTable.Cell>
      <SimpleTable.Cell>Bob Adams</SimpleTable.Cell>
    </SimpleTable.Row>
  </SimpleTable.Body>
</SimpleTable>
```

---

### `PasswordField`

PasswordField now renders on top of the HIVE `TextField`, so it inherits the HIVE input styling (36px height, 8px radius, `--hive-*` tokens). It is locked to a **single compact size** — the `size` prop and the `TextFieldSize` passthrough have been removed. The reveal eye button gains a circular hover and focus ring, matching the stepper affordance on `NumberField`.

**Prop changes:**

| Prop                   | legacy                       | HIVE                             |
| ---------------------- | ---------------------------- | -------------------------------- |
| `size?: TextFieldSize` | optional, default `'medium'` | removed — always compact (small) |

**Before:**

```tsx
<PasswordField name="password" label="Password" size="large" value={value} onChange={onChange} />
```

**After:**

```tsx
<PasswordField name="password" label="Password" value={value} onChange={onChange} />
```

---

### `Toast`

Rebuilt on [Radix UI Toast](https://www.radix-ui.com/primitives/docs/components/toast). The component is no longer coupled to react-toastify. It renders a single notification with a colored left bar, a variant icon, content, and a close button. Styles have been migrated from SCSS to CSS modules using `--hive-*` design tokens.

**Prop changes:**

| Prop                  | legacy                                           | HIVE                                                  |
| --------------------- | ------------------------------------------------ | ----------------------------------------------------- |
| `type`                | `'success' \| 'info' \| 'warning' \| 'critical'` | **removed** — replaced by `variant`                   |
| `variant`             | —                                                | new — `'success' \| 'error' \| 'warn' \| 'info'`      |
| `id`                  | —                                                | new — unique key for deduplication and dismissal      |
| `open`                | —                                                | new — controlled open state (Radix pattern)           |
| `onOpenChange`        | —                                                | new — called with `false` when the toast is dismissed |
| `duration`            | —                                                | new — ms before auto-dismiss; `Infinity` = persistent |
| `closeToast`          | optional                                         | **removed** — use `onOpenChange`                      |
| `dismissableByEscKey` | optional, default `true`                         | **removed** — handled by Radix internally             |
| `content`             | `ReactNode`                                      | unchanged                                             |
| `className`           | optional                                         | unchanged                                             |

**Before:**

```tsx
import { Toast } from '@hazelcast/ui'
// Rendered by react-toastify — not mounted directly
;<Toast type="success" content="Saved." closeToast={close} />
```

**After:**

```tsx
import { Toast } from '@hazelcast/ui'
;<Toast id="save-toast" variant="success" content="Saved." duration={5000} open={open} onOpenChange={setOpen} />
```

Pair with `Toast.Provider` and `Toast.Viewport` from `@radix-ui/react-toast` (or use the app-level `ToastProvider` that wraps these).

---

### `InteractiveListFormik`

InteractiveListFormik has been visually redesigned to HIVE styling: tokenized input surface, integrated add button, and neutral removable item chips for entered values. The component behavior and API remain the same.

**Prop changes:**

| Prop  | legacy          | HIVE                               |
| ----- | --------------- | ---------------------------------- |
| _all_ | same public API | same — visual-only breaking change |

**Before:**

```tsx
<InteractiveListFormik name="emails" label="Email address" placeholder="name@company.com" />
```

**After:**

```tsx
<InteractiveListFormik name="emails" label="Email address" placeholder="name@company.com" />
```

---

### `Alert`

`Alert` has been restyled to HIVE. Each intent now reuses the **Toast colour system** — a tinted surface, a matching border, and a coloured icon and title — and the card spans the full width of its container. The component behaviour and public API are unchanged.

**Prop changes:**

| Prop  | legacy          | HIVE                               |
| ----- | --------------- | ---------------------------------- |
| _all_ | same public API | same — visual-only breaking change |

**Before:**

```tsx
<Alert type="success" title="Success" content="Your changes have been saved successfully." closeToast={onClose} />
```

**After:**

```tsx
<Alert type="success" title="Success" content="Your changes have been saved successfully." closeToast={onClose} />
```

---

### `Notification`

`Notification` has been restyled to HIVE: a tinted surface, a matching border, coloured icon and text (reusing the **Toast colour system**), and an 8px radius. The component behaviour and public API are unchanged.

**Prop changes:**

| Prop  | legacy          | HIVE                               |
| ----- | --------------- | ---------------------------------- |
| _all_ | same public API | same — visual-only breaking change |

**Before:**

```tsx
<Notification type="success" link="View" linkHref="/logs">
  Your changes have been saved successfully.
</Notification>
```

**After:**

```tsx
<Notification type="success" link="View" linkHref="/logs">
  Your changes have been saved successfully.
</Notification>
```

---

## Removed components

### Legacy sidebar components

`AppSidebarItem`, `AppSidebarSection`, `AppSidebarFavorites`, `AppSidebarMenuItemCounter`, and the item and section prop types have been removed. This is a breaking change; migrate consumers before upgrading. The `/old` entry point is not available.

| Legacy API                                  | Replacement                                                                            |
| ------------------------------------------- | -------------------------------------------------------------------------------------- |
| `AppSidebarItem` `title`                    | `SideNavigationItem` `label`                                                           |
| `AppSidebarItem` `adornment` or `available` | `badge` with application-provided content and accessible status                        |
| `AppSidebarSection` `title`                 | `SideNavigationSection` `label`, or `SideNavigationExpandableSection` for a disclosure |
| `AppSidebarFavorites` and item `id`         | Application-owned favorites and `SideNavigationItem` actions                           |
| `AppSidebarMenuItemCounter`                 | Application-provided counter in `SideNavigationItem` `badge`                           |

```tsx
// Before
<AppSidebarSection title="Workspace">
  <AppSidebarItem title="Maps" onClick={openMaps} />
</AppSidebarSection>

// After
<SideNavigation ariaLabel="Main navigation">
  <SideNavigationSection label="Workspace">
    <SideNavigationItem label="Maps" onClick={openMaps} />
  </SideNavigationSection>
</SideNavigation>
```

Favorites and expandable-section state are no longer persisted by the legacy components. If needed, migrate the existing `sideBarFavorites` and `isOpen::<section title>` localStorage values into application-owned state; HIVE does not migrate or delete them. The desktop sidebar expansion state continues to use `SideBarMenu`. Supply routing adapters, favorites actions, permissions, and mobile controls in the application; see the SideNavigation Storybook documentation.

### `Toast` (legacy)

The original react-toastify–coupled `Toast` (type: `success | info | warning | critical`, `closeToast` prop) was superseded by the Radix UI-based `Toast` and removed together with `@hazelcast/ui/old`.

**Replacement:**

```tsx
import { Toast } from '@hazelcast/ui'
;<Toast id="my-toast" variant="success" content="Saved." duration={5000} open={open} onOpenChange={setOpen} />
```

---

## New components

<!-- Template:
### `<ComponentName>`

<One-line description.>

```tsx
import { ComponentName } from '@hazelcast/ui'
<ComponentName prop="value" />
```
-->

_No new components yet._

### `ButtonGroup`

Groups several `Button`s into a single visually-joined control. Buttons share border-radius and shadow, and adjacent borders collapse so the group reads as one element.

```tsx
import { Button, ButtonGroup } from '@hazelcast/ui'
;<ButtonGroup>
  <Button variant="outline">Day</Button>
  <Button variant="outline">Week</Button>
  <Button variant="outline">Month</Button>
</ButtonGroup>
```

---

## Breaking: CSS changes

HIVE ships no SCSS. The Sass entry points `@hazelcast/ui/styles/constants`, `@hazelcast/ui/styles/helpers` and `@hazelcast/ui/styles/datepicker*.scss` were removed in 4.2.0.

### Remove library SCSS imports

```scss
/* legacy — remove these */
@use '@hazelcast/ui/styles/constants' as c;
@use '@hazelcast/ui/styles/helpers' as h;
```

Find them with `grep -rE "@hazelcast/ui/styles/(constants|helpers|datepicker)"`. Replace Sass variables with the custom properties below, and typography mixins (`c.typographyBodySmall` and others) with the matching `--hive-font-*`, `--hive-letter-spacing-*` and `--hive-line-height-*` properties. The `helpers` mixins have no CSS equivalent; copy the ones you still need into your app. For the date picker, import `react-datepicker/dist/react-datepicker.css` directly.

Import the CSS variables file instead (once, at your app root):

```css
@import '@hazelcast/ui/styles/variables.css';
```

### CSS variables reference

| SCSS variable (legacy)                          | CSS custom property (HIVE)     |
| ----------------------------------------------- | ------------------------------ |
| `c.$colorPrimary`                               | `--hive-color-primary`         |
| `c.$colorNeutralWhite`                          | `--hive-color-neutral-white`   |
| `c.$colorNeutralLight`                          | `--hive-color-neutral-light`   |
| `c.$colorNeutralLighter`                        | `--hive-color-neutral-lighter` |
| `c.$colorText`                                  | `--hive-color-text`            |
| `c.$colorTextSecondary` / `c.$colorTextSubdued` | `--hive-color-text-subdued`    |
| `c.$colorBrandText`                             | `--hive-color-brand-text`      |
| `c.$colorBrandAccent`                           | `--hive-color-brand-accent`    |
| `c.$colorSuccess`                               | `--hive-color-success`         |
| `c.$colorWarning`                               | `--hive-color-warning`         |
| `c.$colorError`                                 | `--hive-color-error`           |
| `c.$grid`                                       | `--hive-grid`                  |
| `c.$borderRadius`                               | `--hive-border-radius`         |
| `c.$borderWidth`                                | `--hive-border-width`          |
| `c.$tooltipMaxWidth`                            | `--hive-tooltip-max-width`     |
| `c.$fontFamilyText`                             | `--hive-font-family-text`      |
| `c.$fontSizeBodySmall`                          | `--hive-font-size-body-small`  |
| `c.$fontSizeBodyNormal`                         | `--hive-font-size-body-normal` |

Full list: see `styles/variables.css` in the hive repo.

### Dark mode

HIVE color tokens are defined with `light-dark()`. Each token has `-light-mode` and `-dark-mode` variants that can be overridden individually.

Use `useThemePreference` to drive the theme. It exposes `preference` (`light`, `dark`, or `system`), the resolved `scheme` (`light` or `dark`), and `setPreference`. System is the default for opted-in apps and follows OS changes while the app is open. Explicit choices are stored as JSON in `localStorage` (`hive-color-scheme`); existing saved Light and Dark choices remain valid.

HIVE defaults to light for backward compatibility. To opt in without a first-paint flash, include HIVE's bootstrap script in the document head before the app styles render. It reads the saved choice or falls back to the OS preference. The app should then call `useColorScheme` once near its root and connect the result to its theme toggle.

```tsx
import { getColorSchemeBootstrapScript, ThemeSwitcher, useThemePreference } from '@hazelcast/ui'

// Render in the server document <head>, before stylesheets and first paint.
const ThemeBootstrap = () => <script dangerouslySetInnerHTML={{ __html: getColorSchemeBootstrapScript() }} />

const ThemeToggle = () => {
  const { preference, setPreference } = useThemePreference()

  return <ThemeSwitcher value={preference} onChange={setPreference} />
}
```

Render `ThemeBootstrap` in the document head and call the hook once near the app root. Hook-only use opts into OS theme after mount and may flash; consumers that do not opt in remain light. Add the app's CSP nonce to the bootstrap script when required. A subtree can still be forced with `color-scheme: light` / `dark`.

`ThemeSwitcher` is controlled: it does not apply themes or access storage by itself. If the switcher is rendered below the app root, pass the root controller's preference and setter through props or the app's context. The existing `useColorScheme()` tuple API remains compatible: it returns a resolved Light/Dark value and its setter selects an explicit Light or Dark preference. Do not mount both hooks as independent theme controllers.

Requires Chrome/Edge 123+, Safari 17.5+, Firefox 120+. Older tokens are light-only.

In dark mode, `Table` uses `--hive-color-neutral-lighter-v4` as its body surface so alternating rows remain visible on different container backgrounds. Light-mode table backgrounds are unchanged. Consumers with custom table backgrounds or stripe overrides should review them when upgrading; `SimpleTable` uses separate styling.

## Management Center Consumer Note

The following translations apply only when migrating Management Center call sites that use its former `HiveControls` adapter. They are not Hive aliases or required mappings for other consumers; Hive's public APIs remain `Button`/`IconButton` `color` and `variant` props. Keep any necessary translation in the consuming application rather than adding MC-specific compatibility props to Hive.

For the MC values inventoried during this migration, use `variant="ghost"` instead of legacy `variant="text"`; use `color="primary"` instead of `brand` or `authPrimary`; and use `color="secondary"` instead of `authSecondary` or `light`. The former adapter rendered labels uppercase by default; preserve that only where the MC call site needs it with `style={{ textTransform: 'uppercase' }}`, or use `none` where the old call site passed `capitalize={false}`. For IconButton, the MC adapter mapped `kind="primary"` to `color="primary" variant="contained"`; its other kinds mapped to `color="secondary" variant="ghost"`. These are consumer-side visual translations, not new Hive prop names.

`Tooltip` supports element and render-function children. Use `side`, `align`, `sideOffset`, `avoidCollisions`, and `open` instead of legacy placement/visibility aliases. Disabled native triggers receive a keyboard-focusable wrapper so hover and focus tooltips work without enabling the control.

```tsx
import { Tooltip } from '@hazelcast/ui'

;<Tooltip content="Unavailable" side="right" sideOffset={8}>
  {(ref) => (
    <button ref={ref} disabled>
      Save
    </button>
  )}
</Tooltip>
```

### Imperative Toast service

Mount one `ToastContainer` in the application and import the singleton `toast` service. IDs are returned as strings; numeric IDs are normalized to strings. `autoClose: false` keeps a toast open until dismissed. Custom content may render its own close action with the supplied `closeToast` callback.

```tsx
import { ToastContainer, toast } from '@hazelcast/ui'

;<ToastContainer />

const id = toast.error('Connection failed', {
  toastId: 'connection-error',
  autoClose: false,
  onClose: () => reportToastClosed(),
})

toast.custom(({ closeToast }) => <button onClick={closeToast}>Review license</button>, {
  toastId: 'license',
  variant: 'warn',
  closeButton: false,
  closeOnClick: false,
})

toast.isActive(id)
toast.dismiss(id)
toast.dismiss()
```

Supported variants are `success`, `error`, `warn`, and `info`. `closeButton` defaults to `true`; `closeOnClick` defaults to `false`.

### Class name changes

| Component | Old class | New class |
| --------- | --------- | --------- |
| —         | —         | —         |

---

## Checklist for client migration

- [ ] Update `@hazelcast/ui` to HIVE
- [ ] Migrate each updated or removed component to its current HIVE API
- [ ] Remove all `@use '@hazelcast/ui/styles/...'` SCSS imports (removed in 4.2.0)
- [ ] Update CSS variable overrides (SCSS vars → CSS custom properties)
- [ ] Run the full test suite
- [ ] Visual QA
- [ ] No `@hazelcast/ui/old` or `@hazelcast/ui/lib/old` imports remain

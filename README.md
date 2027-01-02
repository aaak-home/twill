# @aaak-home/twill

React components for the [twill design system](https://claude.ai/artifact/SHBerwabUu4g1vwVSTsxVr),
built with Tailwind CSS 4, Radix UI and TypeScript, in a dark and a light theme.

See every component in [Storybook](https://twill.aaak.app).

## Install

The package is on GitHub Packages, which needs a token even for reading. Add this `.npmrc` to the
repository that uses it:

```ini
@aaak-home:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

Set `NODE_AUTH_TOKEN` to a classic personal access token with the `read:packages` scope. In GitHub
Actions, use `secrets.GITHUB_TOKEN` with `packages: read`, and give the repository access under
the package's settings, **Manage Actions access**.

```bash
pnpm add @aaak-home/twill
```

React 19 is required. Also install `recharts` and `react-is` to use `/charts`, and `nuqs` to use `/nuqs`.

## Styles

With Tailwind CSS 4, the components and your own markup share one theme (`bg-surface`, `text-muted`,
`font-ui`, `rounded-pill` and so on):

```css
@import 'tailwindcss';
@import '@aaak-home/twill/tailwind.css';
@import '@aaak-home/twill/fonts.css'; /* optional: self-hosted Inter */
```

The theme replaces some Tailwind defaults, such as `text-xl` (24px), `rounded-xs` (4px) and `rounded-sm`
(6px).

Without Tailwind, import the finished stylesheet. It includes Tailwind's reset:

```ts
import '@aaak-home/twill/styles.css'
import '@aaak-home/twill/fonts.css'
```

## Themes

Set `data-theme` on the `<html>` element. It applies to the whole page.

| Value           | Theme                                 |
| --------------- | ------------------------------------- |
| none, or `dark` | Dark. The design system is dark first |
| `light`         | Light                                 |
| `system`        | Follows the reader's operating system |

```html
<html data-theme="system"></html>
```

To let people switch and remember their choice, set the attribute yourself or use
[next-themes](https://github.com/pacocoursey/next-themes) with `attribute="data-theme"`.

Colour classes such as `bg-surface` and `text-muted` change with the theme, so your markup rarely
needs Tailwind's `dark:`. Where it does, `dark:` follows `data-theme` too. For translucent fills use
`bg-tint/5` instead of `bg-white/5`: `tint` is white in the dark theme and near-black in the light one.

## Use

```tsx
import { Button, Card } from '@aaak-home/twill'
import { LineChart } from '@aaak-home/twill/charts'
import { FlowBoard, RunCard } from '@aaak-home/twill/factory'
import { ChoiceList, HintPanel } from '@aaak-home/twill/practice'
import { QueryTabs } from '@aaak-home/twill/nuqs'
```

| Import      | Components                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`         | `Avatar` `Badge` `Breadcrumbs` `Button` `Callout` `Card` `Checkbox` `CheckboxCard` `Combobox` `CommandPalette` `Dialog` `DiffBlock` `Drawer` `DropdownMenu` `EmptyState` `FileField` `Icon` `IconButton` `ItemList` `Kbd` `Meter` `NavBar` `PageHeader` `Popover` `ProfileSwitcher` `Scorecard` `Screenshot` `SearchInput` `SearchTrigger` `SegmentedControl` `Select` `Sidebar` `SidebarToggle` `Skeleton` `Slider` `SplitView` `StatTile` `Status` `Switch` `SyncStatus` `Table` `Tabs` `TextArea` `TextField` `ThemeToggle` `Timeline` `Toast` `Tooltip` |
| `/factory`  | `ExceptionStrip` `FlowBar` `FlowBoard` `RunCard` `StageStepper`, and the timers `Elapsed` and `Remaining`                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `/charts`   | `AreaChart` `BarChart` `LineChart` `QuadrantChart` `RadarChart` `WaffleChart`, and `StatTile` for older code                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `/practice` | `AnswerComparison` `ChoiceList` `DifficultyGauge` `FigureSteps` `HintPanel` `LineReader` `NumberSequence` `PaperFigure` `PracticeTimer` `QuestionMap` `ResponseField` `ScoreEstimate` `Scratchpad` `SkillList` `SpeechPlayer` `WeekStrip`                                                                                                                                                                                                                                                                                                                   |
| `/nuqs`     | `QueryFilterPills` `QuerySearchInput` `QuerySegmentedControl` `QuerySelect` `QueryTabs`: they keep their state in the URL. Wrap the app in a [nuqs adapter](https://nuqs.dev/docs/adapters).                                                                                                                                                                                                                                                                                                                                                                |

`/factory` shows work that moves through stations by itself, so its board has no drag and drop. It
only draws: your app decides which column a run is in, how runs are sorted, and what counts as a
bottleneck. See **Factory/Floor** in Storybook for the parts together.

`/practice` is for test practice apps. It only draws too: your app keeps the answers, counts the time,
makes the sound and grades. Never send the right answer to the browser before the student has
answered. See **Practice/Screens** in Storybook for whole screens.

Form controls keep up with React's form actions: after an action resets the form, they show the current
`defaultValue` or `defaultChecked`.

Every component hands `ref`, `id`, `style`, `data-*` and event handlers on. They go to its outer element,
or for a field to the control itself.

Charts, `Table` and `ItemList` take `loading` for the first load and `empty` for when there is nothing to
show. `Skeleton` holds the place of other content.

`CommandPalette` and `ThemeToggle` do not bind keys or change the page. Open the palette from your own
Ctrl K handler, and set `data-theme` in `onThemeChange`.

For a router's link, use `<Button asChild>` or the `renderLink` prop of `NavBar`, `Sidebar`,
`Breadcrumbs`, `Card` and `RunCard`. `NavBar` suits a website and `Sidebar` an app with several views.

The lint rules can be shared too. In `.oxlintrc.json`:

```json
{ "extends": ["./node_modules/@aaak-home/twill/oxlint-config.json"] }
```

## Differences from the design system

`Badge`, `Button`, `Card`, `IconButton`, `NavBar`, `Screenshot`, `SearchInput`, `SearchTrigger` and
`TextArea` follow the design system's own components. The rest are not in it yet. They were
designed here from its tokens and brand book.

`src/styles/theme.css` is a hand copy of the system's `tokens.json`, plus values that only its brand
book states, and a few that the components needed: `rounded-xs`, `rounded-trigger`, `text-mini` and
`shadow-glow-warn`. Update it when the tokens change.

Both themes are in the design system, with the same colour values as here.

## Develop

| Command      | What it does                                                                               |
| ------------ | ------------------------------------------------------------------------------------------ |
| `pnpm dev`   | Opens Storybook                                                                            |
| `pnpm check` | Checks format, lint and types, then runs every story in Chromium with accessibility checks |
| `pnpm build` | Builds `dist`                                                                              |

## Release

Change `version` in `package.json` and merge to the default branch. CI publishes any version that is
not on GitHub Packages yet.

## Deploy

Every push to the default branch that passes the checks puts Storybook on <https://twill.aaak.app>.
To deploy again without a commit, run the **CI** workflow by hand on that branch. Pull requests do not
deploy.

The workflow needs the repository secret `VERCEL_TOKEN`, and the repository variables `VERCEL_ORG_ID`
and `VERCEL_PROJECT_ID`. The domain is set in the Vercel project, under **Settings → Domains**.
`vercel.json` turns off Vercel's own Git deployments, so each commit deploys once.

## Licence

Apache-2.0. The tokens are adapted from Open Design; see [LICENSE](LICENSE).

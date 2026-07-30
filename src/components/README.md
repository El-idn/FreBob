# FreBob UI components (Atomic Design)

Style with React Native `StyleSheet` and tokens from `@/src/theme`. Do **not** add NativeWind.

## Layers

| Layer | Path | Rule |
|-------|------|------|
| **atoms** | `atoms/` | Single-purpose UI: Button, Badge, StatusBadge, Enter*, SectionLabel, LoadingBlock |
| **molecules** | `molecules/` | Composed controls: Field, ListRow, Panel, SurfaceHeader, EmptyState, KPIs, cards |
| **organisms** | `organisms/` | Screenshell / features: PageCanvas, Screen, AppShell, AuthForm, brand, banners |
| **pages** | `app/` (Expo Router) | Screens compose organisms/molecules; avoid inventing new chrome here |

## Import style

```ts
import { Button, ChoiceChip, ChipGroup, SectionLabel } from '@/src/components/atoms';
import {
  Panel,
  ListRow,
  EmptyState,
  GradientMetricHero,
  HeroPill,
  SheetModal,
} from '@/src/components/molecules';
import { PageCanvas, AppShell } from '@/src/components/organisms';
```

Prefer extending an existing molecule/organism over copying StyleSheets into a route file.

## Aliases

- `DashEmptyState` → `EmptyState`
- `Card` → `Panel`
- `StatusPill` → `StatusBadge`
- `MetricTile` → `MetricCard`

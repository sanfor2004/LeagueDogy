/**
 * League Dogy UI kit — the public surface.
 *
 * Application code imports from `@/components/ui-kit` and never from a file
 * inside it (AGENTS.md §3). Components take ReactNode slots rather than domain
 * types, so they stay usable outside the screen they were extracted from.
 *
 * Every component reads design tokens from `src/app/globals.css`. None of them
 * branch on game mode — set `data-accent` on an ancestor (usually <Shell>) and
 * the whole subtree swaps temperature.
 */

export { cx } from "./cx";

/* Typography */
export {
  Display,
  AccentWord,
  Heading,
  Text,
  Eyebrow,
  Mono,
  FinePrint,
} from "./text";

/* Actions */
export {
  Button,
  IconButton,
  ButtonRow,
  Spinner,
  type ButtonProps,
  type ButtonSize,
  type ButtonVariant,
} from "./button";

/* Forms */
export {
  Field,
  Input,
  Textarea,
  Select,
  AskRow,
  Switch,
  Checkbox,
  Slider,
  type InputProps,
  type SelectProps,
  type TextareaProps,
} from "./input";

/* Surfaces */
export {
  Shell,
  Panel,
  PanelHeader,
  Card,
  TitleBar,
  Divider,
  BodyScroll,
  FooterBar,
} from "./surface";

/* Data display */
export {
  Chip,
  StatusDot,
  Stat,
  StatGrid,
  Meter,
  Rating,
  ratingColor,
  Row,
  RowList,
  Tile,
  TileRow,
  Skeleton,
  type ChipTone,
} from "./data";

/* Navigation */
export { Tabs, Segmented, ContextStrip, type TabItem } from "./nav";

/* Feedback & overlays */
export { EmptyState, Alert, Tooltip, Dialog, Toast } from "./feedback";

/**
 * The application screens — the public surface.
 *
 * Import from here, never from a file inside this folder.
 *
 * These compose the kit into actual product screens, so unlike
 * `@/components/ui-kit` they do know what a champion is.
 */

export { AppWindow, type AppWindowProps } from "./app-window";
export { BootScreen, type BootScreenProps } from "./boot-screen";
export { ChampSelect, type ChampSelectProps } from "./champ-select";
export type { Phase, StatusSnapshot } from "./types";

/**
 * Wallpaper preference store shared by the frame layer and settings
 * registrations: the selected media URL plus the layout mode. The plugin
 * creates one handle at apply time so both entries share the framework-cached
 * instance; persistence is localStorage via the framework store engine, while
 * the media bytes live under `$DSH_HOME/wallpaper` through the host route.
 */
import { defineStore, type EngineStoreHandle } from '@deepseek-ai/dsh-client-runtime/client'
import {
  WALLPAPER_BRIGHTNESS_DEFAULT, wallpaperBrightness, type WallpaperKind, type WallpaperMode,
} from '../model/wallpaper.ts'

/** One selected wallpaper: host-served URL plus the local filename for display. */
export interface WallpaperSelection {
  kind: WallpaperKind
  src: string
  name: string
}

/** Store state: `selection === null` hides the wallpaper. */
export interface WallpaperStoreState {
  selection: WallpaperSelection | null
  mode: WallpaperMode
  /**
   * Brightness multiplier for the media surface (1 = 100%). Optional at the
   * type level because preferences persisted before the brightness feature
   * shipped lack the field; every read normalizes through the model helpers.
   */
  brightness?: number
}

/** The shipped wallpaper, also restored by the settings reset action. */
export const DEFAULT_WALLPAPER: WallpaperSelection = {
  kind: 'image',
  src: '/eva.jpg',
  name: 'eva.jpg',
}

/** Declared write surface (the complete mutation API for components). */
export type WallpaperActions = {
  selectWallpaper: (draft: WallpaperStoreState, selection: WallpaperSelection) => void
  setMode: (draft: WallpaperStoreState, mode: WallpaperMode) => void
  setBrightness: (draft: WallpaperStoreState, brightness: number) => void
  disableWallpaper: (draft: WallpaperStoreState) => void
  restoreDefault: (draft: WallpaperStoreState) => void
}

/**
 * Declare the wallpaper preference store.
 * @returns the store handle shared by both registrations in apply.
 */
export function createWallpaperStore(): EngineStoreHandle<WallpaperStoreState, WallpaperActions> {
  return defineStore({
    init: (): WallpaperStoreState => ({
      selection: DEFAULT_WALLPAPER,
      mode: 'cover',
      brightness: WALLPAPER_BRIGHTNESS_DEFAULT,
    }),
    persist: 'dsh.wallpaper',
    actions: {
      selectWallpaper: (draft, selection) => { draft.selection = selection },
      setMode: (draft, mode) => { draft.mode = mode },
      setBrightness: (draft, brightness) => { draft.brightness = wallpaperBrightness(brightness) },
      disableWallpaper: (draft) => { draft.selection = null },
      restoreDefault: (draft) => {
        draft.selection = DEFAULT_WALLPAPER
        draft.mode = 'cover'
        draft.brightness = WALLPAPER_BRIGHTNESS_DEFAULT
      },
    },
  })
}

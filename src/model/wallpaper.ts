/**
 * Shared wallpaper media model: the MIME/extension whitelist consumed by the
 * host upload route and the client picker, plus the render-mode mapping shared
 * by the frame layer and the settings preview.
 */

/** One media kind supported by the wallpaper layer. */
export type WallpaperKind = 'image' | 'video'

/** User-facing layout modes; `tile` only applies to images. */
export type WallpaperMode = 'tile' | 'cover' | 'contain' | 'stretch'

/** CSS `background-repeat`/`object-fit` presentation resolved from the layout mode. */
export type WallpaperRenderMode = 'tile' | 'cover' | 'contain' | 'fill'

/** MIME type, storage extension, and media kind of one accepted format. */
export interface WallpaperMediaFormat {
  /** Canonical MIME type sent by the picker and echoed by the host route. */
  readonly mime: string
  /** Lowercase filename extension used under `$DSH_HOME/wallpaper`. */
  readonly extension: string
  /** Media kind derived from the MIME type. */
  readonly kind: WallpaperKind
}

/** The complete accepted-format whitelist (source of truth for both planes). */
export const WALLPAPER_FORMATS: readonly WallpaperMediaFormat[] = [
  { mime: 'image/png', extension: 'png', kind: 'image' },
  { mime: 'image/jpeg', extension: 'jpg', kind: 'image' },
  { mime: 'image/gif', extension: 'gif', kind: 'image' },
  { mime: 'image/webp', extension: 'webp', kind: 'image' },
  { mime: 'image/avif', extension: 'avif', kind: 'image' },
  { mime: 'image/svg+xml', extension: 'svg', kind: 'image' },
  { mime: 'video/mp4', extension: 'mp4', kind: 'video' },
  { mime: 'video/webm', extension: 'webm', kind: 'video' },
  { mime: 'video/ogg', extension: 'ogg', kind: 'video' },
]

/** `accept` attribute value for the settings file input. */
export const WALLPAPER_ACCEPT = WALLPAPER_FORMATS.map(format => format.mime).join(',')

/** User-facing layout options in settings order. */
export const WALLPAPER_MODES: readonly WallpaperMode[] = ['tile', 'cover', 'contain', 'stretch']

/**
 * Resolve an accepted format from a MIME type.
 * @param mime - raw header or File.type value; parameters are ignored.
 * @returns the matching format, or undefined when the type is not accepted.
 */
export function wallpaperFormatByMime(mime: string): WallpaperMediaFormat | undefined {
  const normalized = (mime.split(';', 1)[0] as string).trim().toLowerCase()
  if (normalized === '') return undefined
  return WALLPAPER_FORMATS.find(format => format.mime === normalized)
}

/**
 * Resolve an accepted format from a local filename extension (the picker
 * fallback when a browser reports an empty File.type).
 * @param name - local filename.
 * @returns the matching format, or undefined when the extension is not accepted.
 */
export function wallpaperFormatByFileName(name: string): WallpaperMediaFormat | undefined {
  const dot = name.lastIndexOf('.')
  if (dot < 0) return undefined
  const extension = name.slice(dot + 1).toLowerCase()
  if (extension === '') return undefined
  return WALLPAPER_FORMATS.find(format => format.extension === extension)
}

/**
 * Resolve the CSS presentation mode for one selection.
 * @param mode - user-selected layout mode.
 * @param kind - selected media kind.
 * @returns tile for images only; videos fall back to cover and stretch becomes fill.
 */
export function wallpaperRenderMode(mode: WallpaperMode, kind: WallpaperKind): WallpaperRenderMode {
  if (mode === 'tile') return kind === 'image' ? 'tile' : 'cover'
  if (mode === 'stretch') return 'fill'
  return mode
}

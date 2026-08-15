/**
 * Pure wallpaper surface: one sized container drawing the selected image or
 * video in the chosen layout mode. The frame layer portals it behind the app;
 * the settings page previews it inside a fixed-height box.
 */
import type { ReactNode } from 'react'
import { wallpaperRenderMode } from '../model/wallpaper.ts'
import type { WallpaperSelection } from './stores.ts'
import type { WallpaperMode } from '../model/wallpaper.ts'
import css from './WallpaperSurface.module.css'

export interface WallpaperSurfaceProps {
  selection: WallpaperSelection
  mode: WallpaperMode
}

/**
 * Render one wallpaper selection at 100% × 100% of its positioned container.
 * @param props - the selected media and layout mode.
 * @returns the media surface.
 */
export function WallpaperSurface(props: WallpaperSurfaceProps): ReactNode {
  const { selection, mode } = props
  const renderMode = wallpaperRenderMode(mode, selection.kind)
  if (renderMode === 'tile') {
    return (
      <div
        className={`${css.surface} ${css.tile}`}
        style={{ backgroundImage: `url("${selection.src}")` }}
      />
    )
  }
  const objectFit = renderMode
  const media = selection.kind === 'video'
    ? (
      <video
        className={css.media}
        src={selection.src}
        autoPlay
        muted
        loop
        playsInline
        style={{ objectFit }}
      />
    )
    : <img className={css.media} src={selection.src} alt="" draggable={false} style={{ objectFit }} />
  return <div className={css.surface}>{media}</div>
}

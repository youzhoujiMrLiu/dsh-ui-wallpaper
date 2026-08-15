/**
 * Wallpaper settings page: a live preview of the current selection, the four
 * layout modes, local-file upload through the host route, and disable/restore
 * actions. Selection and mode ride the shared store; upload failures render
 * inline while the input keeps its value cleared for the next pick.
 */
import { useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import type {
  InjectFace, PropsLocale, PropsRuntime, PropsStore,
} from '@deepseek-ai/dsh-client-ui-slots'
import { WALLPAPER_ACCEPT, WALLPAPER_MODES } from '../model/wallpaper.ts'
import type { WallpaperInjected } from './api.ts'
import type { createWallpaperStore } from './stores.ts'
import { WallpaperSurface } from './WallpaperSurface.tsx'
import css from './WallpaperSettings.module.css'

export type WallpaperSettingsProps =
  & PropsRuntime<'settings.section'>
  & PropsStore<ReturnType<typeof createWallpaperStore>>
  & InjectFace<WallpaperInjected>
  & PropsLocale<'wallpaper'>

/**
 * Render the wallpaper settings page.
 * @param props - the four composed shares.
 * @returns the settings section content.
 */
export function WallpaperSettings(props: WallpaperSettingsProps): ReactNode {
  const { useStore, actions, api, t } = props
  const { selection, mode } = useStore(s => s)

  const fileInput = useRef<HTMLInputElement | null>(null)
  const [uploading, setUploading] = useState(false)
  const [notice, setNotice] = useState<string | undefined>(undefined)
  const [uploadError, setUploadError] = useState<string | undefined>(undefined)

  const handleFiles = (event: ChangeEvent<HTMLInputElement>): void => {
    const input = event.currentTarget
    const file = event.target.files?.[0]
    if (file === undefined) return
    setUploading(true)
    setUploadError(undefined)
    setNotice(undefined)
    void (async () => {
      try {
        const uploaded = await api.upload(file)
        actions.selectWallpaper({ kind: uploaded.kind, src: uploaded.url, name: file.name })
        if (uploaded.kind === 'video' && mode === 'tile') actions.setMode('cover')
        setNotice(t('upload.done'))
      } catch (error) {
        setUploadError(error instanceof Error ? error.message : String(error))
      } finally {
        setUploading(false)
        input.value = ''
      }
    })()
  }

  return (
    <div className={css.page}>
      <p className={css.hint}>{t('intro')}</p>
      <div className={css.preview}>
        {selection === null
          ? <p className={css.empty}>{t('none')}</p>
          : <WallpaperSurface selection={selection} mode={mode} />}
      </div>
      <p className={css.current}>
        {selection === null ? t('none') : `${t('current')}：${selection.name}`}
      </p>
      <div className={css.controls}>
        <span className={css.controlsLabel}>{t('mode.label')}</span>
        {WALLPAPER_MODES.map(option => {
          const unavailable = selection?.kind === 'video' && option === 'tile'
          return (
            <button
              key={option}
              type="button"
              className={mode === option && !unavailable ? `${css.modeButton} ${css.active}` : css.modeButton}
              aria-pressed={mode === option && !unavailable}
              disabled={unavailable}
              title={unavailable ? t('mode.videoHint') : undefined}
              onClick={() => actions.setMode(option)}
            >
              {t(`mode.${option}`)}
            </button>
          )
        })}
        <span className={css.spacer} />
        <button type="button" className={css.actionButton} onClick={() => fileInput.current?.click()} disabled={uploading}>
          {uploading ? t('uploading') : t('choose')}
        </button>
        {selection !== null && (
          <button type="button" className={css.actionButton} onClick={() => actions.disableWallpaper()}>
            {t('disable')}
          </button>
        )}
        <button type="button" className={css.actionButton} onClick={() => actions.restoreDefault()}>
          {t('restore')}
        </button>
      </div>
      {uploadError !== undefined && <p className={css.error}>{uploadError}</p>}
      {notice !== undefined && <p className={css.notice}>{notice}</p>}
      <input
        ref={fileInput}
        className={css.hiddenInput}
        type="file"
        accept={WALLPAPER_ACCEPT}
        onChange={handleFiles}
      />
    </div>
  )
}

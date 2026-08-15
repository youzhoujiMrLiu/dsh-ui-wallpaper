/**
 * Host wallpaper API over the /dsh-wallpaper route: one raw-file upload that
 * stores the media under `$DSH_HOME/wallpaper` and returns the URL the store
 * persists. The picker derives a canonical MIME type before the fetch so the
 * host whitelist and the client accept surface stay one shared model.
 */
import {
  wallpaperFormatByFileName, wallpaperFormatByMime, type WallpaperKind,
} from '../model/wallpaper.ts'

/** Host upload response: the durable URL plus the media kind. */
export interface WallpaperUploadResult {
  kind: WallpaperKind
  url: string
}

/** The host API surface injected into the settings registration. */
export interface WallpaperApi {
  upload(file: File): Promise<WallpaperUploadResult>
}

/** Registrant business face for the settings page. */
export interface WallpaperInjected {
  api: WallpaperApi
}

/**
 * Upload one browser-picked local file; rejects with the host's message on
 * failure and with a client message when the type is not accepted.
 * @param file - the picked local file.
 * @returns the durable media URL and kind.
 */
export async function uploadWallpaper(file: File): Promise<WallpaperUploadResult> {
  const format = wallpaperFormatByMime(file.type) ?? wallpaperFormatByFileName(file.name)
  if (format === undefined) {
    throw new Error('不支持的文件类型，请选择 PNG、JPEG、GIF、WebP、AVIF、SVG 图片或 MP4、WebM、Ogg 视频')
  }
  const response = await fetch('/dsh-wallpaper/media', {
    method: 'POST',
    headers: { 'content-type': format.mime },
    body: file,
  })
  const body = await response.json().catch(() => ({})) as { url?: string; kind?: WallpaperKind; error?: string }
  if (!response.ok) {
    throw new Error(typeof body.error === 'string' && body.error !== '' ? body.error : `壁纸上传失败（${response.status}）`)
  }
  if (typeof body.url !== 'string' || body.url === '' || (body.kind !== 'image' && body.kind !== 'video')) {
    throw new Error('壁纸上传失败：服务端未返回有效的壁纸地址')
  }
  return { kind: body.kind, url: body.url }
}

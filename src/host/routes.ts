/**
 * Wallpaper HTTP routes mounted under /dsh-wallpaper: a raw-file POST that
 * stores one user-picked media file under `$DSH_HOME/wallpaper`, and a GET
 * that serves it back to the browser. Every route sits behind the browser
 * trust fence (loopback or configured authorities), the MIME whitelist is the
 * shared client/host model, and bodies are bounded before they touch disk.
 */
import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { join } from 'node:path'
import { WALLPAPER_FORMATS, wallpaperFormatByMime } from '../model/wallpaper.ts'

/** The webserver prefix these routes mount under. */
export const WALLPAPER_API_PATH = '/dsh-wallpaper'

/** One stored-format filename (the extension is the MIME authority). */
function mediaFileName(format: { readonly extension: string }): string {
  return `media.${format.extension}`
}

/** Route construction options resolved by the host apply. */
export interface WallpaperRoutesOptions {
  /** `$DSH_HOME/wallpaper` — the one writable media root. */
  root: string
  /** Maximum accepted upload body in bytes. */
  maxBytes: number
  /** Non-loopback authorities allowed past the trust fence. */
  trustedHosts: readonly string[]
}

/** Request-scoped failure carrying the HTTP status. */
class WallpaperHttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
  }
}

/**
 * Build the /dsh-wallpaper request handler.
 * @param options - storage root, upload bound, and trust fence authorities.
 * @returns the handler registered on the webserver prefix.
 */
export function createWallpaperRoutes(options: WallpaperRoutesOptions): { handle(req: IncomingMessage, res: ServerResponse): Promise<void> } {
  return {
    async handle(req, res) {
      if (!isTrustedWallpaperRequest(req, options.trustedHosts)) {
        writeJson(res, 403, { error: 'forbidden' })
        return
      }
      try {
        const url = new URL(req.url ?? '/', 'http://localhost')
        const segments = url.pathname.split('/').filter(segment => segment !== '')
        const method = req.method
        if (method === 'GET' && segments.length === 2 && segments[1] === 'media') {
          await serveMedia(res)
          return
        }
        if (method === 'POST' && segments.length === 2 && segments[1] === 'media') {
          await uploadMedia(req, res)
          return
        }
        writeJson(res, 404, { error: 'not found' })
      } catch (error) {
        const status = error instanceof WallpaperHttpError ? error.status : 500
        const message = error instanceof Error ? error.message : String(error)
        writeJson(res, status, { error: message })
      }
    },
  }

  /** Read and validate the raw upload body, then replace the stored media atomically. */
  async function uploadMedia(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const contentType = req.headers['content-type']?.split(';', 1)[0]?.trim().toLowerCase() ?? ''
    const format = wallpaperFormatByMime(contentType)
    if (format === undefined) throw new WallpaperHttpError(415, '不支持的文件类型，请选择图片或视频')
    const bytes = await readBody(req, options.maxBytes)
    if (bytes.length === 0) throw new WallpaperHttpError(400, '缺少文件内容')
    await writeMedia(format.extension, bytes)
    const revision = randomUUID()
    writeJson(res, 200, {
      url: `${WALLPAPER_API_PATH}/media?v=${encodeURIComponent(revision)}`,
      kind: format.kind,
    })
  }

  /** Write the accepted bytes under `media.<extension>` and prune older formats. */
  async function writeMedia(extension: string, bytes: Buffer): Promise<void> {
    const target = join(options.root, mediaFileName({ extension }))
    const staging = join(options.root, `.${mediaFileName({ extension })}.${randomUUID()}`)
    await mkdir(options.root, { recursive: true })
    await writeFile(staging, bytes)
    await rename(staging, target)
    await pruneStaleMedia(target)
  }

  /** Serve the one stored media file; a missing file is an ordinary 404. */
  async function serveMedia(res: ServerResponse): Promise<void> {
    for (const format of WALLPAPER_FORMATS) {
      const filePath = join(options.root, mediaFileName(format))
      if (!await isFile(filePath)) continue
      const bytes = await readFile(filePath)
      res.writeHead(200, {
        'content-type': format.mime,
        'content-length': bytes.length,
        'cache-control': 'no-cache',
        'x-content-type-options': 'nosniff',
      })
      res.end(bytes)
      return
    }
    throw new WallpaperHttpError(404, '壁纸不存在')
  }

  /** Remove stored files of every accepted format except the one just written. */
  async function pruneStaleMedia(keep: string): Promise<void> {
    for (const format of WALLPAPER_FORMATS) {
      const filePath = join(options.root, mediaFileName(format))
      if (filePath !== keep) await rm(filePath, { force: true })
    }
  }
}

/** Read a bounded raw request body into one buffer. */
async function readBody(req: IncomingMessage, limit: number): Promise<Buffer> {
  const chunks: Buffer[] = []
  let total = 0
  for await (const chunk of req) {
    const buffer = Buffer.from(chunk)
    total += buffer.length
    if (total > limit) throw new WallpaperHttpError(413, '文件超过大小上限')
    chunks.push(buffer)
  }
  return Buffer.concat(chunks)
}

async function isFile(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isFile()
  } catch {
    return false
  }
}

/**
 * Decide whether a request's Host header is allowed past the fence: loopback
 * authorities always pass, and deployments serving beyond loopback list the
 * exact non-loopback authorities they trust.
 * @param req - the incoming request.
 * @param trustedHosts - configured non-loopback authorities.
 * @returns true when the request may reach the wallpaper routes.
 */
function isTrustedWallpaperRequest(req: IncomingMessage, trustedHosts: readonly string[]): boolean {
  const host = req.headers.host?.trim().toLowerCase()
  if (host === undefined || host === '') return false
  const colon = host.indexOf(':')
  const hostname = host.startsWith('[') ? host.slice(1, host.indexOf(']')) : colon === -1 ? host : host.slice(0, colon)
  if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1') return true
  return trustedHosts.some(entry => entry.toLowerCase() === host || entry.toLowerCase() === hostname)
}

function writeJson(res: ServerResponse, status: number, value: unknown): void {
  const body = JSON.stringify(value)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
  })
  res.end(body)
}

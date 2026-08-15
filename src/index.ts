/**
 * Wallpaper plugin, host half: mounts the /dsh-wallpaper routes on the web
 * server so the browser can store one user-picked image, GIF, or video under
 * `$DSH_HOME/wallpaper` and serve it back as the frame background.
 * @module @deepseek-ai/dsh-client-ui-wallpaper
 */
import { join } from 'node:path'
import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import { resolveDshHome } from '@deepseek-ai/dsh-home-paths'
// Type-only: activates the webServer Context merge.
import type {} from '@deepseek-ai/dsh-host-webserver'
import { WALLPAPER_API_PATH, createWallpaperRoutes } from './host/routes.ts'

/** Stable Cordis plugin name. */
export const name = 'ui-wallpaper'

/** Host config: upload bound plus the non-loopback authorities permitted to reach the routes. */
export interface WallpaperConfig {
  /**
   * Maximum accepted upload body in bytes (default 64 MiB). Videos larger
   * than the default need a larger value in the mounting patch layer.
   */
  maxBytes?: number
  /**
   * Authorities this deployment serves beyond loopback (same shape as
   * client-connection's trustedHosts); omit for loopback-only serving.
   */
  trustedHosts?: string[]
}

export const Config: z<WallpaperConfig> = z.object({
  maxBytes: z.natural().default(64 * 1024 * 1024),
  trustedHosts: z.array(String).default([]),
})

/** The webserver service is a hard dependency: without it no route exists. */
export const inject = ['webServer']

/**
 * Resolve the wallpaper storage root and register the /dsh-wallpaper prefix;
 * Config() applies the schema defaults for direct callers.
 * @param ctx - host plugin context.
 * @param config - resolved plugin config (schema defaults applied by the Loader).
 */
export function apply(ctx: Context, config: WallpaperConfig = {}): void {
  const { maxBytes, trustedHosts } = Config(config) as { maxBytes: number; trustedHosts: string[] }
  const routes = createWallpaperRoutes({
    root: join(resolveDshHome(undefined, process.env), 'wallpaper'),
    maxBytes,
    trustedHosts,
  })
  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: WALLPAPER_API_PATH,
    handler: routes.handle,
  }), 'ui-wallpaper: /dsh-wallpaper routes')
}

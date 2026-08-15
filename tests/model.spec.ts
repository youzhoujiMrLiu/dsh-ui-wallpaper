// Shared wallpaper media model: MIME/extension resolution, the accept list,
// and render-mode mapping (including the video-tile fallback).

import { describe, expect, it } from 'vitest'
import {
  WALLPAPER_ACCEPT, WALLPAPER_FORMATS, WALLPAPER_MODES,
  wallpaperFormatByFileName, wallpaperFormatByMime, wallpaperRenderMode,
} from '../src/model/wallpaper.ts'

describe('wallpaper media formats', () => {
  it('lists every accepted mime in the picker accept attribute', () => {
    expect(WALLPAPER_ACCEPT).toBe(WALLPAPER_FORMATS.map(format => format.mime).join(','))
  })

  it('resolves canonical mime types and ignores parameters', () => {
    for (const format of WALLPAPER_FORMATS) {
      expect(wallpaperFormatByMime(format.mime)).toEqual(format)
      expect(wallpaperFormatByMime(`${format.mime}; charset=utf-8`)).toEqual(format)
    }
  })

  it('rejects unknown and empty mime types', () => {
    expect(wallpaperFormatByMime('application/pdf')).toBeUndefined()
    expect(wallpaperFormatByMime('')).toBeUndefined()
    expect(wallpaperFormatByMime(' ; ')).toBeUndefined()
  })

  it('resolves filename extensions case-insensitively', () => {
    expect(wallpaperFormatByFileName('wall.GIF')?.extension).toBe('gif')
    expect(wallpaperFormatByFileName('clip.MP4')?.kind).toBe('video')
  })

  it('rejects files without an accepted extension', () => {
    expect(wallpaperFormatByFileName('notes.txt')).toBeUndefined()
    expect(wallpaperFormatByFileName('no-extension')).toBeUndefined()
    expect(wallpaperFormatByFileName('trailing.')).toBeUndefined()
  })
})

describe('wallpaperRenderMode', () => {
  it('keeps the four layout modes in order', () => {
    expect(WALLPAPER_MODES).toEqual(['tile', 'cover', 'contain', 'stretch'])
  })

  it('maps image modes to css presentations', () => {
    expect(wallpaperRenderMode('tile', 'image')).toBe('tile')
    expect(wallpaperRenderMode('cover', 'image')).toBe('cover')
    expect(wallpaperRenderMode('contain', 'image')).toBe('contain')
    expect(wallpaperRenderMode('stretch', 'image')).toBe('fill')
  })

  it('falls video tile back to cover and maps the other video modes', () => {
    expect(wallpaperRenderMode('tile', 'video')).toBe('cover')
    expect(wallpaperRenderMode('cover', 'video')).toBe('cover')
    expect(wallpaperRenderMode('contain', 'video')).toBe('contain')
    expect(wallpaperRenderMode('stretch', 'video')).toBe('fill')
  })
})

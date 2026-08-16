/** Wallpaper dictionaries: the settings page copy (the frame layer is decorative and unlabeled). */

/** Simplified Chinese dictionary (the key-set source of truth). */
export const zh = {
  'nav': '壁纸',
  'intro': '选择一个本地图片、GIF 或视频作为界面底部背景。文件会保存到本机 DeepSeek Harness 数据目录，重启后仍然生效。',
  'current': '当前壁纸',
  'none': '未设置壁纸',
  'choose': '选择本地文件',
  'uploading': '上传中…',
  'upload.done': '壁纸已更新',
  'disable': '关闭壁纸',
  'restore': '恢复默认',
  'mode.label': '显示方式',
  'mode.tile': '平铺',
  'mode.cover': '填充',
  'mode.contain': '适应',
  'mode.stretch': '拉伸',
  'mode.videoHint': '视频不支持平铺，会以填充方式显示',
  'brightness.label': '亮度',
  'brightness.reset': '重置亮度',
  'speed.label': '播放速度',
  'speed.faster': '加速',
  'speed.slower': '减速',
  'speed.reset': '重置速度',
  'speed.tileHint': '平铺模式下不支持变速播放',
} satisfies Record<string, string>

/** The wallpaper namespace key union. */
export type WallpaperKey = keyof typeof zh

/** English dictionary, checked complete against the zh key set. */
export const en = {
  'nav': 'Wallpaper',
  'intro': 'Pick a local image, GIF, or video as the background behind the interface. The file is stored in the local DeepSeek Harness data directory and survives restarts.',
  'current': 'Current wallpaper',
  'none': 'No wallpaper',
  'choose': 'Choose local file',
  'uploading': 'Uploading…',
  'upload.done': 'Wallpaper updated',
  'disable': 'Disable wallpaper',
  'restore': 'Restore default',
  'mode.label': 'Layout',
  'mode.tile': 'Tile',
  'mode.cover': 'Fill',
  'mode.contain': 'Fit',
  'mode.stretch': 'Stretch',
  'mode.videoHint': 'Video cannot tile; fill is used instead',
  'brightness.label': 'Brightness',
  'brightness.reset': 'Reset brightness',
  'speed.label': 'Playback speed',
  'speed.faster': 'Speed up',
  'speed.slower': 'Slow down',
  'speed.reset': 'Reset speed',
  'speed.tileHint': 'Tiled mode does not support speed control',
} satisfies Record<WallpaperKey, string>

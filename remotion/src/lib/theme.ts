// Shared look for every episode. Change here, every video follows.
export const VERTICAL = {width: 1080, height: 1920, fps: 30} as const;

// Where text is safe on TikTok, Reels AND Shorts at once (1080x1920), from the
// platform safe areas HyperFrames checks against. App UI covers the rest.
//  - y 288..840:  x 120..888
//  - y 840..1248: x 120..780 (TikTok caption + buttons cut in further)
export const SAFE = {top: 288, bottom: 1248, left: 120, right: 888, lowerStart: 840, lowerRight: 780} as const;
/** CSS `right` offsets for the two bands. */
export const INSET = {right: 1080 - SAFE.right, lowerRight: 1080 - SAFE.lowerRight} as const;

export const COLORS = {
  bg: '#0b0f17',
  bgSoft: '#141b2b',
  ink: '#f5f7fb',
  muted: '#8b95a7',
  client: '#ff9f43', // ລູກຄ້າ
  dev: '#4da3ff', // Dev
  green: '#22c55e',
  danger: '#ff5c7a',
  code: '#0f1420',
} as const;

export const FONTS = {
  lao: '"Noto Sans Lao", "Noto Color Emoji", sans-serif',
  mono: '"JetBrains Mono", monospace',
} as const;

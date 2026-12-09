/**
 * Shared Grok mark eyes in a 100 viewBox.
 * Two equal pills, parallel, tilted so each top points up-left.
 * Left sits slightly higher and further left, both tucked under the
 * top of the disc (r 46 at 50,50) with at least 8 units of fill to the rim.
 * Blinks scale back to this rest pose.
 */
export const GROK_VIEW = 100

export const GROK_DISC = { cx: 50, cy: 50, r: 46 } as const

export type GrokEye = {
  x: number
  y: number
  w: number
  h: number
  rx: number
  /** Degrees. SVG clockwise-positive, around the pill center. */
  rotate: number
  cx: number
  cy: number
}

function eye(
  x: number,
  y: number,
  w: number,
  h: number,
  rx: number,
  rotate: number,
): GrokEye {
  return {
    x,
    y,
    w,
    h,
    rx,
    rotate,
    cx: x + w / 2,
    cy: y + h / 2,
  }
}

/** Viewer-left pill. Same size and tilt as the right, tucked higher and further left. */
export const LEFT_EYE = eye(23, 22, 12, 24, 6, -20)

/** Viewer-right pill. Same size and tilt, a little lower and to the right. */
export const RIGHT_EYE = eye(40, 26, 12, 24, 6, -20)

export function grokEyeTransform(eye: GrokEye) {
  return `rotate(${eye.rotate} ${eye.cx} ${eye.cy})`
}

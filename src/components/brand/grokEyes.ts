/**
 * Shared Grok mark eyes in a 100 viewBox.
 * Measured from media/eye-ref.png (236x177): disc center (147.86, 114.54),
 * r 81.99px, mapped with 46/r onto the disc at (50, 50).
 * Tops lean up-right (positive SVG rotate, clockwise). Same tilt, different
 * width: the right pill is wider in the crop. Left sits higher and closer
 * to the rim. Blinks scale back to this rest pose.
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

/** Viewer-left pill. Narrower, higher, closer to the rim. Top leans up-right. */
export const LEFT_EYE = eye(17.47, 16.51, 6.75, 21.93, 3.37, 25.2)

/** Viewer-right pill. Wider, a little lower and inward. Same tilt direction. */
export const RIGHT_EYE = eye(35.44, 20.75, 10.23, 21.29, 5.11, 26.66)

export function grokEyeTransform(eye: GrokEye) {
  return `rotate(${eye.rotate} ${eye.cx} ${eye.cy})`
}

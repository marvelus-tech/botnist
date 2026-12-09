/**
 * Shared Grok mark eyes in a 100 viewBox.
 * Position is the gaze: both pills sit up-left and tilt toward that corner.
 * The decal mask and the ink lockup must import these so the glance cannot drift.
 * Disc is r 46 at 50,50. These pills stay ~9 units inside that edge.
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
  rotate: number,
): GrokEye {
  return {
    x,
    y,
    w,
    h,
    rx: 7,
    rotate,
    cx: x + w / 2,
    cy: y + h / 2,
  }
}

/** Leads the glance. */
export const LEFT_EYE = eye(20, 26, 14, 28, -14)

/** Trails the left eye, same up-left gaze. */
export const RIGHT_EYE = eye(40, 30, 14, 26, -10)

export function grokEyeTransform(eye: GrokEye) {
  return `rotate(${eye.rotate} ${eye.cx} ${eye.cy})`
}

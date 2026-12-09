/**
 * Shared Grok mark eyes in a 100 viewBox.
 * Gaze is up and toward the viewer's left. The eye on that side is foreshortened:
 * smaller, narrower, higher, and rotated harder. The viewer-right eye is larger
 * and more open because it still faces us. Blinks scale back to this rest pose.
 * Disc is r 46 at 50,50. The foreshortened cap stays inside the rim
 * (about 5 units); the open eye sits well inside.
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

/** Viewer-left eye. Leads the glance; foreshortened. */
export const LEFT_EYE = eye(16, 20, 11, 20, 5.5, -28)

/** Viewer-right eye. Larger, more open, milder tilt. */
export const RIGHT_EYE = eye(38, 28, 16, 30, 8, -12)

export function grokEyeTransform(eye: GrokEye) {
  return `rotate(${eye.rotate} ${eye.cx} ${eye.cy})`
}

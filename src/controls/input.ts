/**
 * Shared input state written by touch controls and read by the camera.
 * Keyboard and mouse are read directly by CameraRig; touch goes through here.
 */
export const touchInput = {
  fwd: 0, // -1..1, forward/back from the left joystick
  strafe: 0, // -1..1, left/right from the left joystick
  lookX: 0, // accumulated drag on the right side, in pixels
  lookY: 0,
};

export function isTouchDevice() {
  return typeof window !== 'undefined' && (navigator.maxTouchPoints > 0 || 'ontouchstart' in window);
}

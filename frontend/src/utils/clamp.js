/**---------------------------------------------------------------
 * clamp()
 * Keep a number between the supplied lower and upper bounds.
 *---------------------------------------------------------------*/
export function clamp(val, min, max) {
  return val < min ? min : val > max ? max : val;
}

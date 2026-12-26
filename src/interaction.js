// Signed forward projection rejects objects behind the viewer.
export function inReach(distance, projection, range, tolerance) {
  return (
    projection >= 0 &&
    distance <= range &&
    Math.max(0, distance * distance - projection * projection) <= tolerance * tolerance
  )
}

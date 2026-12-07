// Icons are drawn separately for each size rather than scaled, so a size
// without its own drawing uses the closest one, preferring the larger of
// two equally close sizes.
export function nearestIconSize(available, wanted) {
  let best
  for (const size of available) {
    if (best === undefined) {
      best = size
      continue
    }
    const distance = Math.abs(size - wanted)
    const bestDistance = Math.abs(best - wanted)
    if (distance < bestDistance || (distance === bestDistance && size > best)) best = size
  }
  return best
}

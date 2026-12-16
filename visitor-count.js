// The author's estimate on 2026-12-16 already included the first measured player.
export const initialEstimate=226
const measuredAtEstimate=1
export function estimatedPlayers(played){
 return initialEstimate+Math.max(0,played-measuredAtEstimate)
}

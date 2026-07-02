// sort players in diff ways
import type { players } from "../types"

export type Method = "scores" | "rebounds" | "assists" | "FGP" | "FTP" | "name"

export function sortPlayers({players, method}: {players: players[], method: Method}){
  return [...players].sort((a, b) => {
    const a_avg = a.season_avg[0]
    const b_avg = b.season_avg[0]
    if (method === "name") return a.last_name.localeCompare(b.last_name)
    if (method === "scores") return b_avg.pts - a_avg.pts
    if (method === "rebounds") return b_avg.reb - a_avg.reb
    if (method === "assists") return b_avg.ast - a_avg.ast
    if (method === "FGP") return (b_avg.fg_pct ?? 0) - (a_avg.fg_pct ?? 0)
    if (method === "FTP") return (b_avg.ft_pct ?? 0) - (a_avg.ft_pct ?? 0)
    return 0
  })
}


import { useEffect, useState } from "react"
import supabase from "../lib/supabase"
import type { players } from "../types"

interface player_filter {
    season?: number    
    team_abbr?: string // "LAL"
}

export function usePlayers(filter?: player_filter) {
    const [players, set_players] = useState<players[]>([])
    const [loading, set_loading] = useState(true)
    const [error, set_error] = useState<string | null>(null)

    useEffect(() => {
        async function fetch_players() {
            set_loading(true)

            
            const season = filter?.season ?? 2025 // default to current season
            let query = supabase.from('players').select('*, season_avg!inner(*)').eq('season_avg.season', season) // use inner so return players with season_avg

            // only show players from that team in team page
            if (filter?.team_abbr) {
                query = query.eq('team_abbr', filter.team_abbr)
            }

            const { data, error: fetch_err } = await query

            if (fetch_err) {
                set_error(fetch_err.message)
                set_loading(false)
                return
            }

            set_error(null)

            if (data) {
                set_players(data)
            } else {
                set_players([])
            }

            set_loading(false)
        }

        fetch_players()
    }, [filter?.season, filter?.team_abbr])

    return { players, loading, error }
}


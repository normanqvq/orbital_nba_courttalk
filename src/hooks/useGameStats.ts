import { useEffect, useState } from "react"
import supabase from "../lib/supabase"
import type { game_stats, games } from "../types"

export function useGameStats(game_id: string) {

    const [stats, set_stats] = useState<game_stats[]>([])
    const [game, set_game] = useState<games | null>(null)
    const [loading, set_loading] = useState(true)
    const [error, set_error] = useState<string | null>(null)

    useEffect(() => {
        async function fetch_stats() {

            set_loading(true)

            // get game info && api_game_id
            const { data: game_data, error: game_err } = await supabase.from('games').select('*').eq('id', game_id).single()

            if (game_err){
                set_error(game_err.message)
                set_loading(false)
                return
            }

            set_error(null)

            if (!game_data || game_data.api_game_id === null) {
                set_error('Game not found or no API id')
                set_loading(false)
                return
            }

            set_game(game_data)

            // get box scores using api_game_id
            const { data: stats_data, error: stats_err } = await supabase.from('game_stats').select('*').eq('api_game_id', game_data.api_game_id)

            if (stats_err){
                set_error(stats_err.message)
                set_loading(false)
                return
            }

            set_error(null)

            if (stats_data){
                set_stats(stats_data)
            } else {
                set_stats([])
            }

            set_loading(false)
        }

        fetch_stats()
    }, [game_id])

    
    function get_stats(){
        const home_res : game_stats[] = []
        const away_res : game_stats[] = []

        if (!game){
            return { home_res, away_res } // return same structure
        }

        for (let i = 0; i < stats.length; i++){
            if (stats[i].team_name === game.home_team){
                home_res.push(stats[i])
            }

            if (stats[i].team_name === game.away_team){
                away_res.push(stats[i])
            }
        }
        return {home_res, away_res}
    }

    return { stats, game, loading, error, get_stats }
}

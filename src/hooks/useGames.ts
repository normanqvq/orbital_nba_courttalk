//useGames() → { games, loading, error, fetchGames }
import { useEffect, useState } from "react"
import supabase from "../lib/supabase"
import type { games } from "../types"

interface game_filter{
    status?: string //use ?:, can only submit one
    team?: string
}


export function useGames(filter?: game_filter){
    const [game, set_game] = useState<games[]>([])
    const [loading, set_loading] = useState(true)
    const [error, set_error] = useState<string | null>(null)

    useEffect(() => {
        async function fetch_games(){
            set_loading(true)

            let query = supabase.from('games').select('*').order('scheduled_at',{ ascending: false })
            if(filter?.status){
                query = query.eq('status', filter.status)
            }
            if(filter?.team){
                query = query.or(`home_team.eq.${filter.team},away_team.eq.${filter.team}`)
            }
            const {data, error: fetch_err} = await query
            if(fetch_err){
                set_error(fetch_err.message)
                set_loading(false)
                return
            }

            if (data){
                set_game(data)
            } else {
                set_game([])
            }

            set_loading(false) //after finish fetching, go false
        }
        fetch_games()
    },[ filter?.status, filter?.team ])
    return {games: game, loading, error}

}
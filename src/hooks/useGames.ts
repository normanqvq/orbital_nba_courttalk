import { useEffect, useState } from "react"
import supabase from "../lib/supabase"
import type { games } from "../types"

interface game_filter{
    status?: string //use ?:, selectable, js needa status or team or null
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

            // Not used yet: this is prepared for feature of searching games by status.
            if(filter?.status){
                query = query.eq('status', filter.status)
            }

            // Not used yet: this is used for personal recommend in M3/Searching games by team name.
            if(filter?.team){
                query = query.or(`home_team.eq.${filter.team},away_team.eq.${filter.team}`)
            } 

            const {data, error: fetch_err} = await query
            if(fetch_err){
                set_error(fetch_err.message)
                set_loading(false)
                return
            }

            set_error(null) //clean up old error

            if(data){
                set_game(data)
            } else {
                set_game([])
            }

            set_loading(false) //after finish fetching, go false
        }
        fetch_games()

        const channel = supabase.channel('realtime_games').on('postgres_changes', {event: '*', schema:'public', table:'games'},
            () => {fetch_games()}
        ).subscribe()

        return () => {
            supabase.removeChannel(channel)
        }

    },[ filter?.status, filter?.team ]) //use 2 primitive for changing when realtime data change
    return {games: game, loading, error}

}

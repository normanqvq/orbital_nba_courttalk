import { useEffect, useState } from "react"
import supabase from "../lib/supabase"
import type { teams } from "../types"

interface teams_filter {
    conference?: string
    season?: number
}

export function useTeam(filter?: teams_filter){
    const [teams, set_teams] = useState<teams[]>([])
    const [loading, set_loading] = useState(true)
    const [error, set_error] = useState<string | null>(null)

    useEffect(() => {
        async function fetch_teams() {
            set_loading(true)

            

            let query = supabase.from('teams').select('*').order('conference_rank', { ascending: true })

            if (filter?.conference) {
                query = query.eq('conference', filter.conference)
            }

            if (filter?.season) {
                query = query.eq('season', filter.season)
            }

            const { data, error: fetch_err } = await query

            if (fetch_err) {
                set_error(fetch_err.message)
                set_loading(false)
                return
            }

            set_error(null)

            if (data) {
                set_teams(data)
            } else {
                set_teams([])
            }

            set_loading(false)
        }
        fetch_teams()
    },[filter?.conference, filter?.season])


    return { teams, loading, error }

}
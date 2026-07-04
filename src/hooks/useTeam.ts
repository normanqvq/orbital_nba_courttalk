import { useEffect, useState } from "react"
import supabase from "../lib/supabase"
import type { teams } from "../types"

interface teams_filter {
    conference?: string
    season?: number
}

export function useTeam(filter?: teams_filter){
    const [teams, set_teams] = use<teams[]>([])
    const [loading, set_loading] = useState(true)
    const [error, set_error] = useState<string | null>(null)

    useEffect(() => {
        async function fetch_teams() {
            set_loading(true)
        }
    },[])
}
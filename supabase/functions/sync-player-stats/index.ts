/* Declaration: We Used NBA API in www.balldontlie.io */

import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

interface balldontlie_players {
    id: number
    first_name: string
    last_name: string
    position: string
    jersey_number: string
    team: {
        full_name: string
        abbreviation: string
    }
}

interface balldontlie_season_avg {
    player_id: number
    season: number
    pts: number
    reb: number
    ast: number
    fg_pct: number | null  // null if no attempts
    ft_pct: number | null
    fg3_pct: number | null
    stl: number
    blk: number
    games_played: number
    min: string  // e.g. "35.5"
}

const supabase_url = Deno.env.get("SUPABASE_URL")! // Get enviro var in Deno style, add ! for ensuring
const supabase_key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
const balldontlie_key = Deno.env.get("BALLDONTLIE_API_KEY")!

const supabase = createClient(supabase_url, supabase_key)


serve(async () => {
    const all_players: balldontlie_players[] = []
    let page = 1

    if (!balldontlie_key){
        console.error("MISSING KEY!")
        return new Response("Missing API Key", {status: 500})
    }



    while (true) {
        const url = `https://api.balldontlie.io/v1/players?per_page=100&page=${page}`
        const res = await fetch(url, {
            headers: {
                Authorization: balldontlie_key
            }
        })
        if (!res.ok){
            console.error("balldontlie API Error:", res.status)
            return new Response("balldontlie API Error", {status: 500})
        }

        const json = await res.json()

        if (json.data.length === 0) break  // no more players

        all_players.push(...json.data)
        page++
    }

    return new Response("OK")
})


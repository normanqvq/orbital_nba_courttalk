/* Declaration: We Used NBA API in www.balldontlie.io */
import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const supabase_url = Deno.env.get("SUPABASE_URL")! // Get enviro var in Deno style, add ! for ensuring
const supabase_key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
const balldontlie_key = Deno.env.get("BALLDONTLIE_API_KEY")!

const supabase = createClient(supabase_url, supabase_key)

// API returns
interface balldontlie_team_data {
    wins: number
    losses: number
    conference_rank: number
    team: {
        abbreviation: string
        full_name: string
        conference: string
    }
}

serve(async(req) => {

    const url = new URL(req.url)
    const season_param = url.searchParams.get("season")

    if (!season_param) {
        return new Response("Need season", { status: 400 })
    }
    const season = parseInt(season_param) //change to int

    if (!balldontlie_key){
        console.error("MISSING KEY!")
        return new Response("Missing API Key", {status: 500})
    }


    const res = await fetch(`https://api.balldontlie.io/v1/standings?season=${season}`, {
        headers: { Authorization: balldontlie_key }
    })

    const json = await res.json()

    if (!json.data || json.data.length === 0){
        return new Response("No data")
    }

    const rows = json.data.map((s: balldontlie_team_data) => {
        return {
            team_abbr: s.team.abbreviation,
            team_name: s.team.full_name,
            conference: s.team.conference,
            wins: s.wins,
            losses: s.losses,
            conference_rank: s.conference_rank,
            season: season
        }
    })


    const { error } = await supabase.from("teams").upsert(rows, { onConflict: "team_abbr, season" })

    if (error) {
        console.error("upsert error:", error.message)
        return new Response("Fetching Error", { status: 500 })
    }


    return new Response("OK")
})

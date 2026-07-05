/* Declaration: We Used NBA API in www.balldontlie.io */
import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

interface balldontlie_api_datatype {
    id: number
    status: string
    period: number
    postponed: boolean
    datetime: string
    home_team: { full_name: string }
    visitor_team: { full_name: string }
    home_team_score: number
    visitor_team_score: number
}


const supabase_url = Deno.env.get("SUPABASE_URL")! // Get enviro var in Deno style, add ! for ensuring
const supabase_key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
const balldontlie_key = Deno.env.get("BALLDONTLIE_API_KEY")!

const supabase = createClient(supabase_url, supabase_key)

function map_status(nba_game: balldontlie_api_datatype) : string{
    if (nba_game.status === "Final") {
        return "finished"
    } 

    if (nba_game.postponed) {
        return "scheduled"
    } // maybe delayed

    if (nba_game.period > 0) {
        return "live"
    }

    if (nba_game.status === "1st Qtr" || nba_game.status === "2nd Qtr" || nba_game.status === "3rd Qtr" || nba_game.status === "4th Qtr"){
        return "live"
    }

    const start = new Date(nba_game.datetime) // use new Date() to copy down datetime data in API
    const now = new Date()

    if (start > now) {
        return "scheduled"
    }
    return "live"
    // all status are status in balldontlie API
}


function compute_time() {
        const dates: string[] = []
        const today = new Date()

        for (let i = -2; i < 4; i++){
            const target_day = new Date(today)
            target_day.setUTCDate(today.getUTCDate() + i) //get 0th 1st 2nd 3rd days
            const target_day_str = target_day.toISOString()

            let date_str = ""

            for (let j = 0; j < 10; j++){
                date_str = date_str + target_day_str[j]
            } // first 10 chars is required date，eg 2026-05-18

            dates.push(date_str)
        }
        return dates

    }


serve(async (req) => {
    if (!balldontlie_key){
        console.error("MISSING KEY!")
        return new Response("Missing API Key", {status: 500})
    }

    const req_url = new URL(req.url)
    const start_param = req_url.searchParams.get("start")
    const end_param = req_url.searchParams.get("end")

    if ((start_param && !end_param) || (!start_param && end_param)){
        return new Response("Need both dates", {status: 400})
    }

    let start_date: string
    let end_date: string

    if (start_param && end_param){
        start_date = start_param
        end_date = end_param
    } else {
        const dates = compute_time()
        start_date = dates[0]
        end_date = dates[5]
    }

    const all_games: balldontlie_api_datatype[] = []
    let cursor: string | null = null

    // get all pages
    while (true){
        let games_url = `https://api.balldontlie.io/v1/games?start_date=${start_date}&end_date=${end_date}&per_page=100`
        if (cursor){
            games_url += `&cursor=${cursor}`
        }

        const res = await fetch(games_url, {
            headers: {
                Authorization: balldontlie_key
            }
        })

        if (!res.ok){
            console.error("balldontlie API Error:", res.status)
            return new Response("API Error", {status: 500})
        }

        const a = await res.json()
        if (a.data.length === 0) break

        all_games.push(...a.data)

        if (a.meta && a.meta.next_cursor){
            cursor = a.meta.next_cursor
        } else {
            break
        }
    }

    if (all_games.length === 0){
        return new Response("No Games")
    }

    const rows = all_games.map((game: balldontlie_api_datatype) => {
        return {
            api_game_id: game.id,
            home_team: game.home_team.full_name,
            away_team: game.visitor_team.full_name,
            home_score: game.home_team_score,
            away_score: game.visitor_team_score,
            status: map_status(game),
            scheduled_at: game.datetime
        }
    })

    const {error} = await supabase.from("games").upsert(rows, {onConflict : "api_game_id"})
    // Only have to know err or not 
    if (error) {
        console.error("upsert error:", error.message)
        return new Response("Error: ", {status: 500})
    }
    
    return new Response("OK")
    
})

/* Declaration: We Used NBA API in www.balldontlie.io */

//use: ?step=players  OR  ?step=avg&season=2025, fetch for several times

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

// avg api puts player id inside player, stats inside stats
interface balldontlie_season_avg {
    player: { id: number }
    season: number
    stats: {
        pts: number
        reb: number
        ast: number
        fg_pct: number | null  // null if no attempts
        ft_pct: number | null
        fg3_pct: number | null
        stl: number
        blk: number
        gp: number  // games played
        min: number | string | null  // e.g. "35.5"
    }
}

const supabase_url = Deno.env.get("SUPABASE_URL")! 
const supabase_key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
const balldontlie_key = Deno.env.get("BALLDONTLIE_API_KEY")!

const supabase = createClient(supabase_url, supabase_key)


serve(async (req) => {
    if (!balldontlie_key) {
        console.error("MISSING KEY!")
        return new Response("Missing API Key", {status: 500})
    }

    const url = new URL(req.url)
    const step = url.searchParams.get("step")
    const season_param = url.searchParams.get("season")

    if (!step) {
        return new Response("Need step", {status: 400})
    }

    // players first, season_avg has FK
    if (step === "players") {
        const all_players: balldontlie_players[] = []
        let cursor: string | null = null

        while (true) {
            let url = `https://api.balldontlie.io/v1/players?per_page=100`
            if (cursor) {
                url += `&cursor=${cursor}` //get nxt page
            }

            const res = await fetch(url, {
                headers: { Authorization: balldontlie_key }
            })

            if (!res.ok) {
                console.error("balldontlie players API Error:", res.status)
                return new Response("Player API Error", {status: 500})
            }

            const json = await res.json()
            if (json.data.length === 0) break  // no more players

            all_players.push(...json.data)

            // data = curr page, meta gives nxt cursor
            if (json.meta && json.meta.next_cursor) {
                cursor = json.meta.next_cursor
            } else {
                break  // no next_cursor means last page
            }
        }

        // write player data into db
        const player_rows = all_players.map((p: balldontlie_players) => ({
            api_player_id: p.id,
            first_name: p.first_name,
            last_name: p.last_name,
            position: p.position,
            team_abbr: p.team.abbreviation,
            team_name: p.team.full_name,
            jersey_number: p.jersey_number
        }))

        const { error: players_err } = await supabase.from("players").upsert(player_rows, { onConflict: "api_player_id" })

        if (players_err) {
            console.error("players upsert error:", players_err.message)
            return new Response("Player Error", {status: 500})
        }

        return new Response("OK")
    }

    if (step === "avg") {
        if (!season_param) {
            return new Response("Need season", {status: 400})
        }

        const season = parseInt(season_param)
        let err_cnt = 0
        let avg_cursor: string | null = null

        // dont send player_ids one by one, too many requests
        while (true) {
            let avg_url = `https://api.balldontlie.io/v1/season_averages/general?season=${season}&season_type=regular&type=base&per_page=100`
            if (avg_cursor) {
                avg_url += `&cursor=${avg_cursor}` // get nxt avg page
            }

            const avg_res = await fetch(avg_url, {
                headers: { Authorization: balldontlie_key }
            })

            if (!avg_res.ok) {
                console.error(`season_avg API error season=${season}:`, avg_res.status)
                return new Response("Season Avg Error", {status: 500})
            }

            const avg_json = await avg_res.json()
            if (avg_json.data.length === 0) break  // no more avg data

            const avg_rows = avg_json.data.map((s: balldontlie_season_avg) => ({
                api_player_id: s.player.id,
                season: s.season,
                pts: s.stats.pts,
                reb: s.stats.reb,
                ast: s.stats.ast,
                stl: s.stats.stl,
                blk: s.stats.blk,
                fg_pct: s.stats.fg_pct,
                ft_pct: s.stats.ft_pct,
                fg3_pct: s.stats.fg3_pct,
                games_played: s.stats.gp,
                min: String(s.stats.min ?? "")
            }))

            if (avg_rows.length === 0) continue  // no data for this page

            const { error: avg_err } = await supabase.from("season_avg").upsert(avg_rows, { onConflict: "api_player_id,season" })

            if (avg_err) {
                console.error("season_avg upsert error:", avg_err.message)
                err_cnt++
            }

            if (avg_json.meta && avg_json.meta.next_cursor) {
                avg_cursor = avg_json.meta.next_cursor
            } else {
                break  // no next_cursor means last page
            }
        }

        if (err_cnt > 0) {
            return new Response("Error", {status: 500})
        }

        return new Response("OK")
    }

    return new Response("Wrong step", {status: 400})
})

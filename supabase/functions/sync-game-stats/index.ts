/* Declaration: We Used NBA API in www.balldontlie.io */
import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const supabase_url = Deno.env.get("SUPABASE_URL")! // Get enviro var in Deno style, add ! for ensuring
const supabase_key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
const balldontlie_key = Deno.env.get("BALLDONTLIE_API_KEY")!

const supabase = createClient(supabase_url, supabase_key)


serve(async (req) => {
    if (!balldontlie_key){
        console.error("MISSING KEY!")
        return new Response("Missing API Key", {status: 500})
    }

    const url = new URL(req.url)
    const game_id = url.searchParams.get("game_id")
    const after = url.searchParams.get("after") // e.g. 2025-12-05
    const before = url.searchParams.get("before") // e.g. 2026-01-01

    // no game_id means get all games from db
    let game_ids: number[] = []

    if (game_id) {
        game_ids = [Number(game_id)]
    } else {
        let query = supabase
            .from("games")
            .select("api_game_id")
            .not("api_game_id", "is", null)

        if (after) {
            query = query.gte("scheduled_at", after) // contains after
        }
        if (before) {
            query = query.lt("scheduled_at", before) // X contain before
        }

        const { data: games_data, error: games_err } = await query

        if (games_err){
            console.error("games fetch error:", games_err.message)
            return new Response("Game Error", {status: 500})
        }

        // put all api ids into list first
        for (let i = 0; i < games_data.length; i++) {
            game_ids.push(games_data[i].api_game_id)
        }
    }

    let err_cnt = 0

    // fetch box score one game by one game
    for (let g = 0; g < game_ids.length; g++) {
        const gid = game_ids[g]

        // period 0 means whole game stats
        const stats_url = `https://api.balldontlie.io/v1/stats?game_ids[]=${gid}&period=0&per_page=100`

        const res = await fetch(stats_url, {
            headers: { Authorization: balldontlie_key }
        })

        if (!res.ok){
            console.error(`box score API error for game ${gid}:`, res.status)
            err_cnt++
            continue
        }

        const json = await res.json()

        if (!json.data || json.data.length === 0){
            continue
        }

        // api can give null but db numbers need 0
        const rows = []
        for (let i = 0; i < json.data.length; i++) {
            const s = json.data[i]
            rows.push({
                api_game_id: gid,
                player_id: s.player.id,
                player_name: s.player.first_name + " " + s.player.last_name,
                position: s.player.position || null,
                jersey_num: s.player.jersey_number || null,
                team_name: s.team.full_name,
                team_abbr: s.team.abbreviation,
                min: s.min ?? null,
                pts: s.pts ?? 0,
                reb: s.reb ?? 0,
                ast: s.ast ?? 0,
                stl: s.stl ?? 0,
                blk: s.blk ?? 0,
                turnover: s.turnover ?? 0,
                pf: s.pf ?? 0,
                plus_minus: s.plus_minus ?? 0,
                fgm: s.fgm ?? 0,
                fga: s.fga ?? 0,
                fg_pct: s.fg_pct,
                fg3m: s.fg3m ?? 0,
                fg3a: s.fg3a ?? 0,
                fg3_pct: s.fg3_pct,
                ftm: s.ftm ?? 0,
                fta: s.fta ?? 0,
                ft_pct: s.ft_pct,
                oreb: s.oreb ?? 0,
                dreb: s.dreb ?? 0,
            })
        }

        const { error: upsert_err } = await supabase.from("game_stats").upsert(rows, {onConflict : "api_game_id,player_id"})

        if (upsert_err){
            console.error("game_stats upsert error:", upsert_err.message)
            err_cnt++
        }
    }

    if (err_cnt > 0){
        return new Response("Error", {status: 500})
    }

    return new Response("OK")
})

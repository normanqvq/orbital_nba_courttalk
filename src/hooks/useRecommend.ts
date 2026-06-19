import { useEffect, useState } from "react";
import supabase from "../lib/supabase";
import type { articles, posts } from "../types"

export function useRecommend(){
    const [reco_posts, set_reco_posts] = useState<posts[]>([])
    const [reco_arts, set_reco_arts] = useState<articles[]>([])
    
    const [loading, set_loading] = useState(true)
    const [error, set_error] = useState<string | null>(null)

    useEffect(() => {
        async function fetch_reco(){
            set_loading(true)

            const { data: { user } } = await supabase.auth.getUser()

            const fav_teams : string[] = []

            if (user) {
                // explicit recommend: use fav teams from profile first
                const { data: reco_me } = await supabase.from('profiles').select('favorite_team1, favorite_team2').eq('id', user.id).single()

                if (reco_me) {
                    if (reco_me.favorite_team1) {
                        fav_teams.push(reco_me.favorite_team1)
                    }

                    if (reco_me.favorite_team2) {
                        fav_teams.push(reco_me.favorite_team2)
                    }
                }

                // implicit recommend: also check teams from my comment history
                const { data: art_coms } = await supabase.from('comments').select('target_id').eq('user_id', user.id).eq('target_type', 'article')
                const { data: post_coms } = await supabase.from('comments').select('target_id').eq('user_id', user.id).eq('target_type', 'post')

                const art_ids: string[] = []
                const post_ids: string[] = []

                if (art_coms) {
                    for (const c of art_coms) {
                        art_ids.push(c.target_id)
                    }
                }

                if (post_coms) {
                    for (const d of post_coms) {
                        post_ids.push(d.target_id)
                    }
                }

                // Search related team tags like LAL and GSW for recommend (in comments)
                let arts_tag: { team_tags: string[] | null }[] = []
                let posts_tag: { team_tags: string[] | null }[] = []

                if (art_ids.length > 0) {
                    const { data } = await supabase.from('articles').select('team_tags').in('id', art_ids)
                    if (data) {
                        arts_tag = data
                    }
                }

                if (post_ids.length > 0) {
                    const { data } = await supabase.from('posts').select('team_tags').in('id', post_ids)
                    if (data) {
                        posts_tag = data
                    }
                }

                // freq of appearance of each team
                const f_team: Record<string, number> = {}

                for (const art of arts_tag) {
                    if (art.team_tags) {
                        for (const team of art.team_tags) {
                            f_team[team] = (f_team[team] || 0) + 1
                        }
                    }
                }

                for (const p of posts_tag) {
                    if (p.team_tags) {
                        for (const team of p.team_tags) {
                            f_team[team] = (f_team[team] || 0) + 1
                        }
                    }
                }

                // get top 3 freq teams, no repeated fav teams
                for (let i = 0; i < 3; i++) {
                    let best_team = ""
                    let best_cnt = 0

                    for (const team in f_team) {
                        if (f_team[team] > best_cnt && !fav_teams.includes(team)) {
                            best_team = team
                            best_cnt = f_team[team]
                        }
                    }

                    if (best_team !== "") {
                        fav_teams.push(best_team)
                    }
                }
            }

            // use explicit + implicit teams together
            let art_query = supabase.from('articles').select('*').eq('is_deleted', false).order('created_time', { ascending: false }).limit(10)
            let posts_query = supabase.from('posts').select('*').eq('is_deleted', false).order('created_time', { ascending: false }).limit(10)

            if (fav_teams.length > 0) {
                art_query = art_query.overlaps('team_tags', fav_teams)
                posts_query = posts_query.overlaps('team_tags', fav_teams)
            }

            const art_res = await art_query
            if (art_res.error) {
                set_error(art_res.error.message)
                set_loading(false)
                return
            }

            const posts_res = await posts_query
            if (posts_res.error) {
                set_error(posts_res.error.message)
                set_loading(false)
                return
            }

            set_error(null)
            set_reco_arts(art_res.data ?? [])
            set_reco_posts(posts_res.data ?? [])
            set_loading(false)




        }
        fetch_reco()
    },[])
    return { reco_arts, reco_posts, loading, error }
}

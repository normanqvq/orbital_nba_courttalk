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
                const { data: reco_me } = await supabase.from('profiles').select('favorite_team1, favorite_team2').eq('id', user.id).single()
                
                if (reco_me) {
                    if (reco_me.favorite_team1) {
                        fav_teams.push(reco_me.favorite_team1)
                    }

                    if (reco_me.favorite_team2) {
                        fav_teams.push(reco_me.favorite_team2)
                    }

                }
            }

            
            // Principle I: just show top 10 posts/articles for users who didn't select favor_teams
            // Principle II: if fav_teams, add filter

            let art_query = supabase.from('articles').select('*').order('created_time', { ascending: false }).limit(10)
            let posts_query = supabase.from('posts').select('*').order('created_time', { ascending: false }).limit(10)

            if (fav_teams.length > 0) {
                art_query = art_query.overlaps('team_tags', fav_teams)
                posts_query = posts_query.overlaps('team_tags', fav_teams)
            }

            const [art_res, posts_res] = await Promise.all([art_query, posts_query])

            if (art_res.error) {
                set_error(art_res.error.message)
                set_loading(false)
                return
            }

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

//Challenging: Add personal recommendation by finding their favored articles/posts(implicit)
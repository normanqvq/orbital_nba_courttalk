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

            // check articles

        }
    },[])
}
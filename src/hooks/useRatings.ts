import { useEffect, useState } from "react"
import supabase from "../lib/supabase"
import type { player_ratings } from "../types"


export function useRatings(game_id: string){
    const [ratings, set_ratings] = useState<player_ratings[]>([]) //array[]
    const [loading, set_loading] = useState(true)
    const [error, set_error] = useState<string | null>(null)

    useEffect (() => {
        async function fetch_ratings(){
            set_loading(true)

            const {data, error: fet_rat_err} = await supabase.from('player_ratings').select('*').eq('game_id', game_id)
            

            if (fet_rat_err){
                set_error(fet_rat_err.message)
                set_loading(false)
                return
            }

            set_error(null)
            
            if(data){
                set_ratings(data)

            } else {
                set_ratings([])
            }

            set_loading(false)
            
        }
        fetch_ratings()

    }, [game_id])

    async function submit_rating(player_id: string, score: number){
        if(score < 0 || score > 10){
            set_error('Score must be between 0 and 10!')
            return {success: false}
        }

        const {data: user_data} = await supabase.auth.getUser()

        //getUser() --> { user: { id, email, ... } }
        //TAKECARE: user_data.user.id --> id in {id, email...} in {user:} 
        //if not login --> user_data.user === null

        if(user_data.user === null){
            set_error('Please login before submitting rating!')
            return {success: false}
        }

        const {data, error: sub_rat_err} = await supabase.from('player_ratings')
            .upsert({
                user_id: user_data.user.id,
                game_id: game_id,
                player_id: player_id,
                score: score
            }, {
                onConflict: 'user_id,game_id,player_id'
            }).select('*').single()

        if(sub_rat_err){
            set_error(sub_rat_err.message)
            return {success: false}
        }

        set_error(null)

        if (data) {
            const new_rt = []
            let replaced = false

            for (let i = 0; i < ratings.length; i++) {
                
                if (ratings[i].user_id === data.user_id && ratings[i].player_id === data.player_id) {
                    new_rt.push(data)
                    replaced = true
                } else {
                    new_rt.push(ratings[i])
                }
            }

            if (!replaced) {
                new_rt.push(data)
            }

            set_ratings(new_rt)
            
        }
        return {success: true}

    }

    
    // number of people who gave ratings
    function get_count(player_id: string){
        const seen: string[] = [] //like C++: vector <string> seen;
        for(let i = 0; i < ratings.length; i++){
            if(ratings[i].player_id === player_id && !seen.includes(ratings[i].user_id)){
                seen.push(ratings[i].user_id)
            }
        }
        return seen.length
    }

    // Duplicated ratings, only compute latest one
    function get_avg_latest(player_id: string){
        const player_rats: player_ratings[] = [] //each element is a full player_ratings object, contains id, user_id...
        for(let i = 0; i < ratings.length; i++){
            if(ratings[i].player_id === player_id){
                player_rats.push(ratings[i])
            }
        }

        
        player_rats.sort((a, b) => {
            if (b.created_at > a.created_at) return 1  // sequence : b a
            if (b.created_at < a.created_at) return -1 // sequence : a b
            return 0
        })

        const seen: string[] = []
        let total = 0
        let count = 0
        for(let i = 0; i < player_rats.length; i++){
            if(seen.includes(player_rats[i].user_id)){
                continue
            }

            seen.push(player_rats[i].user_id)
            total = total + player_rats[i].score
            count = count + 1
        }
        if(count === 0) return 0
        return total / count
    }

    function show_my_rating(player_id: string, user_id: string){
        const my_rats: player_ratings[] = []
        for(let i = 0; i < ratings.length; i++){
            if(ratings[i].player_id === player_id && ratings[i].user_id === user_id){
                // see my rating given to specific player like KD
                my_rats.push(ratings[i])
            }
        }

        if(my_rats.length === 0) return 0

        my_rats.sort((a, b) => {
            if (b.created_at > a.created_at) return 1
            if (a.created_at > b.created_at) return -1
            return 0
        })

        return my_rats[0].score //if didn't score
    }

    return {ratings, loading, error, submit_rating, get_count, get_avg_latest, show_my_rating}
}
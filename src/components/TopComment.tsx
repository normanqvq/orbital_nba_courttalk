import { useEffect, useState } from 'react'
import supabase from '../lib/supabase'
import type { comments, comment_likes } from '../types'

export function TopComment({ player_id }: { player_id: string }){

    const [top, set_top] = useState<comments | null>(null)

    useEffect(() => {
        async function fetch_top(){
            const { data: com_data } = await supabase.from('comments').select('*').eq('target_type', 'player').eq('target_id', player_id)

            if (!com_data || com_data.length === 0) {
                set_top(null)
                return
            }

            const com_ids = []

            for (let i = 0; i < com_data.length; i++) {
                com_ids.push(com_data[i].id)
            }

            const { data: likes_data } = await supabase.from('comment_likes').select('*').in('comment_id', com_ids)

            let likes: comment_likes[] = []

            if (likes_data) {
                likes = likes_data
            }

            let best: comments | null = null
            let best_cnt = -1

            for (let i = 0; i < com_data.length; i++) {
                let cnt = 0
                for (let j = 0; j < likes.length; j++) {
                    if (likes[j].comment_id === com_data[i].id) {
                        cnt++
                    }
                }

                if (cnt > best_cnt) {
                    best = com_data[i]
                    best_cnt = cnt
                }

            }

            set_top(best)
        }
        fetch_top()
        
    }, [player_id])

    if (!top) return null

    return (
        <p className = "text-yellow-300 text-xs font-semibold mt-1 px-2 py-1 bg-indigo-600/70 rounded truncate">Top comment: "{top.body}"</p>
         //use truncate to avoid if comment too long, show ...
    )
}

export default TopComment

import { useEffect, useState } from "react"
import supabase from "../lib/supabase"
import type { posts } from "../types"



export function usePost(postId: string | undefined) {
    const [post, set_post] = useState<posts | null>(null)
    const [loading, set_loading] = useState(true)
    const [error, set_error] = useState<string | null>(null)

    useEffect(() => {
        async function fetch_post() {
            set_loading(true)
            set_error(null)

            try {
                if(!postId) {
                    set_error("Invalid post ID.")
                    set_post(null)
                    return
                }

                const { data, error: fetch_err } = await supabase.from('posts').select('*').eq('id', postId).eq('is_deleted', false).single()

                if (fetch_err) {
                    set_error(fetch_err.message)
                    set_post(null)
                    return
                }
                set_post(data)  
            }


                


            catch {
                set_error("An unexpected error occurred.")
                set_post(null)
            }
            finally {
                set_loading(false)
            }
        }

        fetch_post()

        
        const channel = supabase.channel('realtime_posts').on('postgres_changes', { event: '*', schema: 'public', table: 'posts' },
            () => { fetch_post() }
        ).subscribe()

        return () => {
            supabase.removeChannel(channel)
        }

    }, [postId])

    return { post, loading, error }
}

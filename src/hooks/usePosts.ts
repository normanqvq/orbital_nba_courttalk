import { useEffect, useState } from "react"
import supabase from "../lib/supabase"
import type { posts } from "../types"

interface posts_filter {
    topic?: string
}

export function usePosts(filter?: posts_filter) {
    const [post, set_post] = useState<posts[]>([])
    const [loading, set_loading] = useState(true)
    const [error, set_error] = useState<string | null>(null)

    useEffect(() => {
        async function fetch_posts() {
            set_loading(true)
            set_error(null)

            try {
                let query = supabase.from('posts').select('*').order('created_time', { ascending: false })

                if (filter?.topic) {
                    query = query.contains('topics', [filter.topic])
                }

                const { data, error: fetch_err } = await query

                if (fetch_err) {
                    set_error(fetch_err.message)
                    set_post([])
                    return
                }

                if (data) {
                    set_post(data)
                } else {
                    set_post([])
                }
            } catch (err) {
                if (err instanceof Error) {
                    set_error(err.message)
                } else {
                    set_error('Failed to fetch posts.')
                }
                set_post([])
            } finally {
                set_loading(false)
            }
        }

        fetch_posts()

        const channel = supabase.channel('realtime_posts').on('postgres_changes', { event: '*', schema: 'public', table: 'posts' },
            () => { fetch_posts() }
        ).subscribe()

        return () => {
            supabase.removeChannel(channel)
        }

    }, [filter?.topic])

    return { posts: post, loading, error }
}

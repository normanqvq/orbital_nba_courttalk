import { useEffect, useState } from "react"
import supabase from "../lib/supabase"
import type { posts } from "../types"

interface posts_filter {
    topic?: string
    team_tag?: string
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
                let query = supabase.from('posts').select('*').eq('is_deleted', false).order('created_time', { ascending: false })

                if (filter?.topic) {
                    query = query.contains('topics', [filter.topic])
                }

                if (filter?.team_tag) {
                    query = query.contains('team_tags', [filter.team_tag])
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

    }, [filter?.topic, filter?.team_tag])

    // Add sending post logic --> finished by Jinhan.
    async function send_post(title: string, body: string, image_url: string, topics: string[], team_tags: string[], tags: string[]) {
        const { data: auth_data } = await supabase.auth.getUser()
        if (!auth_data.user) {
            return { success: false }
        }

        const { data: profile } = await supabase.from('profiles').select('username, avatar_url').eq('id', auth_data.user.id).single()

        if (!profile) {
            return { success: false }
        }

        const { error: send_err } = await supabase.from('posts').insert({
            author_id: auth_data.user.id,
            author_name: profile.username,
            author_initials: profile.username[0].toUpperCase(),
            author_type: 'user',
            avatar_url: profile.avatar_url || null,
            avatar_color: '#f97316',
            title, body,
            image_url: image_url || '',
            topics, team_tags, tags,
        })

        if (send_err) {
            console.error('add post failed:', send_err.message)
            return { success: false }
        }

        return { success: true }
    }

    async function del_posts(post_id: string){
        const { error: del_po_err } = await supabase.from('posts').delete().eq('id', post_id)

        if (del_po_err) {
            console.error("del_posts failed:", del_po_err.message)
            return { success: false }
        }

        return { success: true }
    }

    return { posts: post, loading, error, send_post, del_posts }
}

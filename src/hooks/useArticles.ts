import { useEffect, useState } from "react"
import supabase from "../lib/supabase"
import type { articles } from "../types"

interface articles_filter {
    team_tag?: string
    topic?: string
}

export function useArticles(filter?: articles_filter) {
    const [article, set_article] = useState<articles[]>([])
    const [loading, set_loading] = useState(true)
    const [error, set_error] = useState<string | null>(null)

    useEffect(() => {
        async function fetch_art() {
            set_loading(true)
            set_error(null)

            try {
                let query = supabase.from('articles').select('*').eq('is_deleted', false).order('created_time', { ascending: false })

                if (filter?.team_tag) {
                    query = query.contains('team_tags', [filter.team_tag])
                }

                if (filter?.topic) {
                    query = query.contains('topics', [filter.topic])
                }

                const { data: art_data, error: art_err } = await query

                if (art_err) {
                    set_error(art_err.message)
                    set_article([])
                    return
                }

                if (art_data) {
                    set_article(art_data)
                } else {
                    set_article([])
                }
            } catch (err) {
                if (err instanceof Error) {
                    set_error(err.message)
                } else {
                    set_error('Failed to fetch articles.')
                }
                set_article([])
            } finally {
                set_loading(false)
            }
        }

        fetch_art()

        const channel = supabase.channel('realtime_articles').on('postgres_changes', { event: '*', schema: 'public', table: 'articles' },
            () => { fetch_art() }
        ).subscribe()

        return () => {
            supabase.removeChannel(channel)
        }

    }, [filter?.team_tag, filter?.topic])

    // Sending Logic: insert (admin only)
    async function send_article(title: string, body: string, image_url: string, topics: string[], team_tags: string[], tags: string[]) {
        const { data: auth_data } = await supabase.auth.getUser()

        if (!auth_data.user) {
            return { success: false }
        }

        const { data: profile } = await supabase.from('profiles').select('username, avatar_url, is_admin').eq('id', auth_data.user.id).single()

        // only admins can send articles
        if (!profile || !profile.is_admin) {
            return { success: false }
        }

        const { error: send_art_err } = await supabase.from('articles').insert({
            user_id: auth_data.user.id,
            author_name: profile.username,
            author_initials: profile.username[0].toUpperCase(),
            avatar_url: profile.avatar_url || null,
            avatar_color: '#f97316',
            title, body, image_url, topics, team_tags, tags,
        })

        if (send_art_err) {
            console.error('send_article failed:', send_art_err.message)
            return { success: false }
        }

        return { success: true }
    }

    async function del_article(article_id: string) {
        const { error: del_art_err } = await supabase.from('articles').delete().eq('id', article_id)

        if (del_art_err) {
            console.error('del_article failed:', del_art_err.message)
            return { success: false }
        }

        return { success: true }
    }

    return { articles: article, loading, error, send_article, del_article }
}

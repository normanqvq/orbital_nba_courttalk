import { useState, useEffect } from 'react'
import supabase from '../lib/supabase'
import { useReports } from '../hooks/useReports'
import type { reports } from '../types'
import { ChevronRight, ChevronDown, Trash2, XCircle } from 'lucide-react'

type tab_type = 'pending' | 'resolved' | 'dismissed'


interface cont_info {
    body: string
    author: string
}

function AdminModeration() {

    const { reports, loading, error, resolve_report, dismiss_report } = useReports({ admin_mode: true })
    const [tab, set_tab] = useState<tab_type>('pending')
    const [expand, set_expand] = useState<string | null>(null)
    const [content, set_content] = useState< Record<string, cont_info> >({})

    useEffect(() => {

        if (reports.length === 0) return
        
        async function fetch_cont(){
            const post_ids = []
            const comm_ids = []
            const arts_ids = []

            for (let i = 0; i < reports.length; i++) {
                if (reports[i].target_type === 'post') {
                    post_ids.push(reports[i].target_id)
                }

                if (reports[i].target_type === 'comment') {
                    comm_ids.push(reports[i].target_id)
                }

                if (reports[i].target_type === 'article') {
                    arts_ids.push(reports[i].target_id)
                }
            }

            const m: Record<string, cont_info> = {}

            // fetch posts
            if (post_ids.length > 0) {
                const { data } = await supabase.from('posts').select('id, title, author_name').in('id', post_ids)

                for (let i = 0; i < (data ?? []).length; i++) {
                    m[data![i].id] = { body: data![i].title, author: data![i].author_name }
                }

            }

            // fetch comments
            if (comm_ids.length > 0) {
                const { data } = await supabase.from('comments').select('id, body, profiles(username)').in('id', comm_ids)

                for (let i = 0; i < (data ?? []).length; i++) {
                    const prof = data![i].profiles as { username: string }[] | null
                    m[data![i].id] = { body: data![i].body, author: prof?.[0]?.username ?? 'unknown' }
                }
            }

            // fetch articles
            if (arts_ids.length > 0) {
                const { data } = await supabase.from('articles').select('id, title, author_name').in('id', arts_ids)
                for (let i = 0; i < (data ?? []).length; i++) {
                    m[data![i].id] = { body: data![i].title, author: data![i].author_name }
                }
            }

            set_content(m)
        }

        fetch_cont()
    }, [reports])

}
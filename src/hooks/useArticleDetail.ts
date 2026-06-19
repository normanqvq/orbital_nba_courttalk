import { useEffect, useState } from "react"
import supabase from "../lib/supabase"
import type { articles } from "../types"



export function useArticle(article_id: string | undefined) {
    const [article, set_article] = useState<articles | null>(null)
    const [loading, set_loading] = useState(true)
    const [error, set_error] = useState<string | null>(null)

    useEffect(() => {
        async function fetch_arts() {
            set_loading(true)
            set_error(null)

            try {
                if(!article_id) {
                    set_error("Invalid article ID.")
                    set_article(null)
                    return
                }

                const { data, error: fetch_err } = await supabase.from('articles').select('*').eq('id', article_id).eq('is_deleted', false).single()

                if (fetch_err) {
                    set_error(fetch_err.message)
                    set_article(null)
                    return
                }
                set_article(data)  
            }


                


            catch {
                set_error("An unexpected error occurred.")
                set_article(null)
            }
            finally {
                set_loading(false)
            }
        }

        fetch_arts()

        
        const channel = supabase.channel('realtime_articles').on('postgres_changes', { event: '*', schema: 'public', table: 'articles' },
            () => { fetch_arts() }
        ).subscribe()

        return () => {
            supabase.removeChannel(channel)
        }

    }, [article_id])

    return { article, loading, error }
}

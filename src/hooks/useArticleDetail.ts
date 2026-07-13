import { useEffect, useState } from "react"
import supabase from "../lib/supabase"
import type { articles } from "../types"
import { useAuth } from "./useAuth"



export function useArticle(articleId: string | undefined) {
    const [article, set_article] = useState<articles | null>(null)
    const [loading, set_loading] = useState(true)
    const [error, set_error] = useState<string | null>(null)
    const [like_count, set_like_count] = useState<number>(0)
    const [is_liked, setLiked] = useState<boolean>(false)
    const {user}=useAuth()
    
    
     


    useEffect(() => {
        async function fetch_article() {
            set_loading(true)
            set_error(null)

            try {
                if(!articleId) {
                    set_error("Invalid article ID.")
                    set_article(null)
                    return
                }

                const { data, error: fetch_err } = await supabase.from('articles').select('*').eq('id', articleId).eq('is_deleted', false).single()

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

        fetch_article()

        
        const channel = supabase.channel('realtime_articles').on('postgres_changes', { event: '*', schema: 'public', table: 'articles' },
            () => { fetch_article() }
        ).subscribe()

        return () => {
            supabase.removeChannel(channel)
        }

    }, [articleId])

 useEffect(() => {
    async function checkLikes(){
        if(!articleId) return
        const { data,error}=await supabase.from('article_likes').select('*').eq('article_id', articleId).eq('liker_user_id', user?.id).maybeSingle()
        if(error){
          console.error("Error checking likes:", error.message)
        }
        if(user){
            if(data){
                setLiked(true)
            } else {
                setLiked(false)
            }
        }else{
            setLiked(false)
        }
      }
      checkLikes()

	      async function count_likes(){
	        if(!articleId) return
	        const { count, error: count_err } = await supabase.from('article_likes').select('*', { count: 'exact', head: true }).eq('article_id', articleId)
	        if(count_err){
	            console.error("Error counting likes:", count_err.message)
	        } else {
	            const real_like_count = count || 0
	            set_like_count(real_like_count)

	            const { error: update_err } = await supabase
	                .from('articles')
	                .update({ num_of_likes: real_like_count })
	                .eq('id', articleId)

	            if(update_err){
	                console.error("Error updating article like count:", update_err.message)
	            }
	        }
	      }
      
      count_likes()
 }, [articleId,user])

 

  return { article, loading, error, like_count, is_liked, setLiked, set_like_count }
}

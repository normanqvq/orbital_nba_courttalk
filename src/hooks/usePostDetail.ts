import { useEffect, useState } from "react"
import supabase from "../lib/supabase"
import type { posts } from "../types"
import { useAuth } from "./useAuth"



export function usePost(postId: string | undefined) {
    const [post, set_post] = useState<posts | null>(null)
    const [loading, set_loading] = useState(true)
    const [error, set_error] = useState<string | null>(null)
    const [like_count, set_like_count] = useState<number>(0)
    const [is_liked, setLiked] = useState<boolean>(false)
    const {user}=useAuth()
    
    
     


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

 useEffect(() => {
    async function checkLikes(){
        if(!postId) return
        const { data,error}=await supabase.from('post_likes').select('*').eq('post_id', postId).eq('liker_user_id', user?.id).maybeSingle()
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
	        if(!postId) return
	        const { count, error: count_err } = await supabase.from('post_likes').select('*', { count: 'exact', head: true }).eq('post_id', postId)
	        if(count_err){
	            console.error("Error counting likes:", count_err.message)
	        } else {
	            const real_like_count = count || 0
	            set_like_count(real_like_count)

	            const { error: update_err } = await supabase
	                .from('posts')
	                .update({ num_of_likes: real_like_count })
	                .eq('id', postId)

	            if(update_err){
	                console.error("Error updating post like count:", update_err.message)
	            }
	        }
	      }
      count_likes()
 }, [postId,user])

 

  return { post, loading, error, like_count, is_liked, setLiked, set_like_count }
}

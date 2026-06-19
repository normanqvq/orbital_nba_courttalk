import { useEffect, useState } from "react"
import supabase from "../lib/supabase"
import type { comment_likes, comments } from "../types"

interface target_filt{
    target_id: string
    target_type: string
}

export function useComments(filter: target_filt){

    const [comment, set_comment] = useState<comments[]>([])
    const [loading, set_loading] = useState(true)
    const [error, set_error] = useState<string | null>(null)
    const [likes, set_likes] = useState<comment_likes[]>([])

    useEffect(() => {
        async function fetch_comments(){
            set_loading(true)
            const query = supabase.from('comments').select('*, profiles(username, avatar_url)').eq('is_deleted', false).order('created_at',{ascending: true})
            .eq('target_type', filter.target_type)
            .eq('target_id', filter.target_id)

            
            const {data, error: fet_com_err} = await query
            if(fet_com_err){
                set_error(fet_com_err.message)
                set_loading(false)
                return
            }
            
            set_error(null)

            if(data){
                set_comment(data)
            } else {
                set_comment([])
            }

            set_loading(false)

            const comment_ids = []
            for (let i = 0; i < data.length; i++){
                comment_ids.push(data[i].id)
            }
            const {data: likes_data} = await supabase.from('comment_likes').select('*').in('comment_id', comment_ids)

            if(likes_data){
                set_likes(likes_data)
            }
        }
        fetch_comments()

    }, [filter.target_type, filter.target_id])


    async function add_comment(body: string, parent_id?: string) {

        if (body.trim() === '') {
            set_error('Comment cannot be empty.')
            return { success: false }
        } 

        const { data: user_data } = await supabase.auth.getUser()
        if (!user_data.user){
            set_error('Please login before commenting!')
            return { success: false }
        } //not logged in

        const { data, error: add_com_err } = await supabase.from('comments')
            .insert({
                user_id: user_data.user.id,
                target_type: filter.target_type,
                target_id: filter.target_id,
                body,
                parent_id: parent_id || null    //if value --> send value; if no value --> null
            }).select('*, profiles(username, avatar_url)')   // return the inserted row
            .single()   // only 1 row so get object not array

        if(add_com_err){
            set_error(add_com_err.message)
            return { success: false }
        }

        set_error(null)

        if(data){
            set_comment([...comment, data])
        }
        return { success: true }
    }

    async function del_comment(comment_id: string){
        const {error: del_com_err} = await supabase.from('comments').delete().eq('id', comment_id)

        if(del_com_err){
            set_error(del_com_err.message)
            return {success: false}
        }

        // push back other comments except for deleted one + its replies
        const remain_com: comments[] = []
        for(let i = 0; i < comment.length; i++){
            if (comment[i].id === comment_id){
                continue
            }


            if (comment[i].parent_id === comment_id){
                continue
            }


            remain_com.push(comment[i])
        }
        set_comment(remain_com)

        set_error(null) //rmb clear up
        return {success: true}
    }

    async function like_comment(comment_id: string){
        const {data: user_data} = await supabase.auth.getUser()

        if (!user_data.user){
            set_error('Please login to like!')
            return { success: false }
        }

        const {data, error: like_err} = await supabase.from('comment_likes').insert({ user_id: user_data.user.id, comment_id}).select().single()

        if(like_err){
            set_error(like_err.message)
            return { success: false }
        }

        set_error(null)
        if(data){
            set_likes([...likes, data])
        }
        return {success: true}
    }

    async function unlike_comment(comment_id: string){
        const {data: user_data} = await supabase.auth.getUser()

        if (!user_data.user){
            set_error('Please login to unlike!')
            return { success: false }
        }

        const {error: unlike_err} = await supabase.from('comment_likes').delete().eq('comment_id', comment_id).eq('user_id', user_data.user.id)

        if(unlike_err){
            set_error(unlike_err.message)
            return {success: false}
        }

        set_error(null)
        // Delete like
        const remain = []
        for (let i = 0; i < likes.length; i++){
            if (likes[i].comment_id !== comment_id || likes[i].user_id !== user_data.user.id) {
                remain.push(likes[i])
            }
        }
        set_likes(remain)
        return {success: true}
    }
    return { comment, likes, loading, error, add_comment, del_comment, like_comment, unlike_comment }
}
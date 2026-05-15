import { useEffect, useState } from "react"
import supabase from "../lib/supabase"
import type { comments } from "../types"

interface target_filt{
    target_id: string
    target_type: string
}

export function useComments(filter: target_filt){

    const [comment, set_comment] = useState<comments[]>([])
    const [loading, set_loading] = useState(true)
    const [error, set_error] = useState<string | null>(null)

    useEffect(() => {
        async function fetch_comments(){
            set_loading(true)
            const query = supabase.from('comments').select('*, profiles(username)').order('created_at',{ascending: true})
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
        }
        fetch_comments()

    }, [filter.target_type, filter.target_id])


    async function add_comment(body: string) {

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
                body
            }).select()   // return the inserted row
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

        // push back other comments except for deleted one
        const remain_com: comments[] = []
        for(let i = 0; i < comment.length; i++){
            if (comment[i].id !== comment_id){
                remain_com.push(comment[i])
            }
        }
        set_comment(remain_com)

        set_error(null) //rmb clear up
        return {success: true}
    }
    return { comment, loading, error, add_comment, del_comment }
}
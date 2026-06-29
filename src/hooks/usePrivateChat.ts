import { useState, useEffect } from 'react'
import supabase from "../lib/supabase"
import { useAuth } from './useAuth'
import type { private_msg } from '../types'

export function usePrivateChat(other_user_id: string){
    const { user } = useAuth()
    const [msg, set_msg] = useState<private_msg[]>([])
    const [loading, set_loading] = useState(true)
    const [error, set_error] = useState<string | null>(null)

    useEffect(() => {
        if (!user) return

        let first_load = true

        async function fetch_msg(){

            if (first_load) set_loading(true)

            const { data, error: fetch_err } = await supabase
                .from('private_msg')
                .select('*, profiles!private_msg_sender_id_fkey(username, avatar_url)') // Foreign Key name
                .or(`and(sender_id.eq.${user!.id},receiver_id.eq.${other_user_id}),and(sender_id.eq.${other_user_id},receiver_id.eq.${user!.id})`)//and -> fetch both side msg
                .is('deleted_at', null)
                .order('created_at', { ascending: true })

            

            if (fetch_err) {
                set_error(fetch_err.message)
                set_loading(false)
                return
            }

            set_msg(data as private_msg[])
            set_loading(false)
            first_load = false
        }

        fetch_msg()

        // make same channel for both ppl
        const ids = [user.id, other_user_id]
        ids.sort()
        const channel_name = `dm_${ids[0]}_${ids[1]}`

        const channel = supabase.channel(channel_name).on('postgres_changes', {
            event: 'INSERT',
            schema: 'public',
            table: 'private_msg'
        }, () => { fetch_msg() }).on('postgres_changes', {
            event: 'UPDATE',
            schema: 'public',
            table: 'private_msg'
        }, () => { fetch_msg() })

        channel.subscribe()

        return () => { supabase.removeChannel(channel) }

    }, [user, other_user_id])

    async function send_msg(body: string){

        if (!user) return

        const { error: send_err } = await supabase.from('private_msg').insert({
            sender_id: user.id,
            receiver_id: other_user_id,
            body: body
        })

        if (send_err) {
            set_error(send_err.message)
        }
    }

    // can only delete within 5 min
    async function del_for_all(msg_id: string, created_at: string) {
        if (!user) return

        const mins = (Date.now() - new Date(created_at).getTime()) / 60000

        if (mins > 5) return

        const { error: del_err } = await supabase.from('private_msg').update({ deleted_at: new Date().toISOString() }).eq('id', msg_id).eq('sender_id', user.id)

        if (del_err) {
            set_error(del_err.message)
            return
        }

        // take it out from local list
        const new_msg: private_msg[] = []
        for (let i = 0; i < msg.length; i++) {
            if (msg[i].id !== msg_id) {
                new_msg.push(msg[i])
            }
        }
        set_msg(new_msg)
    }

    return { msg, loading, error, send_msg, del_for_all }

}

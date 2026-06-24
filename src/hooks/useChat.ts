import { useState, useEffect } from 'react'
import supabase from "../lib/supabase"
import { useAuth } from './useAuth'
import type { chat_msg } from '../types'


export function useChat(team_abbr: string){
    const { user } = useAuth()
    const [msg, set_msg] = useState<chat_msg[]>([])
    const [online_count, set_online_count] = useState(0) // for calc # of online users
    const [loading, set_loading] = useState(true)
    const [error, set_error] = useState<string | null>(null)


    useEffect (() => {
        async function fetch_msg(){

            const hidden_id: string[] = []
            if (user) {
                const {data: hides} = await supabase.from('chat_msg_hides').select('msg_id').eq('user_id', user.id)

                if (hides) {
                    for (let i = 0; i < hides.length; i++){
                        hidden_id.push(hides[i].msg_id)
                    }
                }
            }

            const {data, error: fetch_err} = await supabase.from('chat_msg').select('*, profiles(username, avatar_url)').eq('team_abbr', team_abbr).is('deleted_at', null).order('created_at', {ascending: true})
            // call username in profiles table

            if (fetch_err) {
                set_error(fetch_err.message)
                set_loading(false)
                return
            }

            const all = data as chat_msg[]
            const can_see: chat_msg[] = []

            for (let i = 0; i < all.length; i++) {
                if (!hidden_id.includes(all[i].id)) {
                    can_see.push(all[i])
                }
            }
            set_msg(can_see)
            set_loading(false)
        }

        fetch_msg()

        const channel = supabase.channel(`chat_${team_abbr}`).on('postgres_changes', {event: 'INSERT', schema:'public', table:'chat_msg', filter: `team_abbr=eq.${team_abbr}`},
            () => {fetch_msg()}
        ).on('presence', {event: 'sync'}, () => {
            const state = channel.presenceState()
            set_online_count(Object.keys(state).length)
        })

        channel.subscribe(async (status) => {
            if (status === 'SUBSCRIBED' && user) {
                await channel.track({user_id: user.id})
            }
        })

        return () => {
            supabase.removeChannel(channel)
        }

    }, [team_abbr, user])

    async function send_msg(body: string) {
        if (!user){
            return
        }

        const { error: send_err } = await supabase.from('chat_msg').insert({
            user_id: user.id,
            team_abbr: team_abbr,
            body: body
        })

        if (send_err) {
            set_error(send_err.message)
            return
        }
    }

    async function del_for_all(msg_id: string, created_at: string){
        if (!user) {
            return
        }

        const mins = (Date.now() - new Date(created_at).getTime()) / 60000

        if (mins > 5) {
            return
        }

        const {error: del_err} = await supabase.from('chat_msg').update({deleted_at: new Date().toISOString()}).eq('id', msg_id).eq('user_id', user.id)

        if (del_err) {
            set_error(del_err.message)
            set_loading(false)
            return
        }

        const new_msg: chat_msg[] = []

        for (let i = 0; i < msg.length; i++) {
            if (msg[i].id !== msg_id) {
                new_msg.push(msg[i])
            }
        }

        set_msg(new_msg)


    }

    async function del_for_me(msg_id: string){
        if (!user) {
            return
        }

        const {error: del_me_err} = await supabase.from('chat_msg_hides').insert({ user_id: user.id, msg_id: msg_id })

        if (del_me_err) {
            set_error(del_me_err.message)
            return
        }

        const new_msg: chat_msg[] = []
        for (let i = 0; i < msg.length; i++) {
            if (msg[i].id !== msg_id) {
                new_msg.push(msg[i])
            }
        }
        set_msg(new_msg)

    }
    return { msg, online_count, loading, error, send_msg, del_for_all, del_for_me }
}
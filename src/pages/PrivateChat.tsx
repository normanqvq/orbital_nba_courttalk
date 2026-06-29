import { useState, useEffect, useRef } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { usePrivateChat } from "../hooks/usePrivateChat"
import { useAuth } from "../hooks/useAuth"
import supabase from "../lib/supabase"
import type { profiles } from "../types"
import bg_img from "../assets/pri_chat_img.png"


export function PrivateChat(){
    const { otherUserId } = useParams()
    const { user, loading } = useAuth()

    const navi = useNavigate()

    const { msg, loading: chat_loading, send_msg, del_for_all } = usePrivateChat(otherUserId!)

    const [other_prof, set_other_prof] = useState<profiles | null>(null)
    const [input, set_input] = useState('')
    const [open_callmenu, set_open_callmenu] = useState<string | null>(null)

    const [can_del_all, set_can_del_all] = useState(false)

    const [allowed, set_allowed] = useState(false)
    const [check, set_check] = useState(true)


    // if not logged in then kick out
    useEffect(() => {
        if (!loading && !user) {
            navi('/login')
        }
    },[user, loading, navi])

    // whether i followed?
    useEffect(() => {
        if (!user || !otherUserId) {
            return
        }

        async function check_follow(){
            const { data: fol_data } = await supabase.from('followers').select('id').eq('user_id', otherUserId).eq('follower_id', user!.id).single()

            if (fol_data) {
                set_allowed(true)
            } else {
                navi(`/userProfile/${otherUserId}`)
            }
            set_check(false)
        }

        check_follow()
    },[user, otherUserId, navi])

    // others profile on header like team channel
    useEffect(() => {
        if (!otherUserId) {
            return
        }

        async function fetch_others(){
            const { data: others_data } = await supabase.from('profiles').select('*').eq('id', otherUserId).single()

            if (others_data) {
                set_other_prof(others_data as profiles)
            }
        }

        fetch_others()
    },[otherUserId])


    async function handle_send(){
        if (input.trim() === '') return
        await send_msg(input)
        set_input('')
    }

    function format_time(iso: string){
        const d = new Date(iso)
        return d.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})
    }

    if (loading || check) {
        return <div className="text-center text-gray-400 mt-20">Loading...</div>
    }

    if (!allowed) {
        return <div className="text-center text-gray-400 mt-20">Redirecting...</div>
    }

    if (chat_loading) {
        return <div className="text-center text-gray-400 mt-20">Loading chat...</div>
    }

    return (
        <div className = "pt-20 min-h-screen relative">

            {/* bg */}
            <div className = "fixed inset-0 z-0">
                <img src = {bg_img} className = "w-full h-full object-cover" />
                <div className = "absolute inset-0 bg-black/20"></div>
            </div>

            <div className = "relative z-10 px-6 py-6">
                
            </div>
        </div>

    )

}

export default PrivateChat

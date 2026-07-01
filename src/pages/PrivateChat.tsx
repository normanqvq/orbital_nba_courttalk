import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { usePrivateChat } from "../hooks/usePrivateChat"
import { useAuth } from "../hooks/useAuth"
import supabase from "../lib/supabase"
import type { profiles } from "../types"
import bg_img from "../assets/pri_chat_img.png"
import { Trash2 } from "lucide-react"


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

    // get my avatar
    const [my_prof, set_my_prof] = useState<profiles | null>(null)
    useEffect(() => {
        if (!user) return
        async function fetch_me(){
            const { data: my_data } = await supabase.from('profiles').select('*').eq('id', user!.id).single()

            if (my_data) {
                set_my_prof(my_data as profiles)
            }
        }

        fetch_me()

        
    },[user])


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

    // show msg list
    const msg_lst = []
    for (let i = 0; i < msg.length; i++) {
        const m = msg[i]
        let me = false // distinguish msg on left(others)/right(myself)
        if (user && m.sender_id === user.id) {
            me = true
        }

        if (me) {
            msg_lst.push(
                <div key = {m.id} className = "flex items-start gap-3 justify-end pl-20 pr-52">
                    <div>
                        {/* my msg */}
                        <div className = "flex items-center gap-2 mb-1">

                            <button onClick = {() => {
                                if (open_callmenu === m.id) {
                                    set_open_callmenu(null)
                                } else {
                                    set_open_callmenu(m.id)
                                }
                                const mins = (Date.now() - new Date(m.created_at).getTime()) / 60000
                                set_can_del_all(mins <= 5)
                            }} className = "text-gray-400 hover:text-white transition text-lg leading-none">⋮</button>

                            <span className = "text-white text-sm font-bold">You</span>
                            <span className = "text-gray-400 text-xs">{format_time(m.created_at)}</span>

                        </div>
                            <div className = "bg-orange-500 rounded-xl px-4 py-2 max-w-xs">
                            <p className = "text-white text-base">{m.body}</p>
                        </div>

                        {/* Only delete for all */}
                        {open_callmenu === m.id && can_del_all && (
                            <div className = "bg-gray-800 rounded-lg p-2 mt-1">
                                <button onClick = {() => del_for_all(m.id, m.created_at)} className = "text-red-400 hover:bg-red-500/20 text-xs text-left w-full px-2 py-1 rounded transition flex items-center gap-1">
                                    <Trash2 size = {12}/> Delete for all
                                </button>
                            </div>
                        )}

                    </div>

                    {/* my avatar, no avatar --> Y */}
                    {my_prof?.avatar_url ? (
                        <img src = {my_prof.avatar_url} className = "w-9 h-9 rounded-full object-cover shrink-0"/>
                    ) : (
                        <div className = "w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                            Y 
                        </div>
                    )}
                </div>
            )
        } else {
            // Others' msg
            msg_lst.push(
                <div key = {m.id} className = "flex items-start gap-3 pr-20 pl-52">

                    
                    {other_prof?.avatar_url ? (
                        <img src = {other_prof.avatar_url} className = "w-9 h-9 rounded-full object-cover shrink-0"/>
                    ) : (
                        <div className = "w-9 h-9 rounded-full bg-gray-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                            {other_prof?.username?.charAt(0).toUpperCase() || '?'}
                        </div>
                    )}

                    <div>

                        <div className = "flex items-center gap-2 mb-1">
                            <span className = "text-white text-sm font-bold">{other_prof?.username || 'User'}</span>
                            <span className = "text-gray-400 text-xs">{format_time(m.created_at)}</span>
                        </div>

                        <div className = "bg-gray-800 rounded-xl px-4 py-2 max-w-xs">
                            <p className = "text-white text-base">{m.body}</p>
                        </div>

                    </div>
                </div>
            )
        }
     }

    return (
        <div className = "pt-20 min-h-screen relative">

            {/* bg */}
            <div className = "fixed inset-0 z-0">
                <img src = {bg_img} className = "w-full h-full object-cover" />
                <div className = "absolute inset-0 bg-black/20"></div>
            </div>

            <div className = "relative z-10 px-6 py-6">
                <div className = "flex items-center gap-3 mb-6 max-w-3xl mx-auto">
                    {other_prof?.avatar_url ? (
                        <img src = {other_prof.avatar_url} className = "w-12 h-12 rounded-full object-cover"/>
                    ) : (
                        <div className = "w-12 h-12 rounded-full bg-gray-600 flex items-center justify-center text-white text-lg font-bold">
                            {other_prof?.username?.charAt(0).toUpperCase() || '?'}
                        </div>
                    )}
                    <div>
                        <h1 className = "text-white text-xl font-bold">{other_prof?.username || 'User'}</h1>
                        <button onClick = {() => navi(`/userProfile/${otherUserId}`)} className = "text-gray-400 text-sm hover:text-orange-400">← Back to profile</button>
                    </div>
                </div>

                <div className = "flex flex-col gap-3 mb-24">
                    {msg_lst}
                </div>

            </div>

            {/* input bar */}
            <div className = "fixed bottom-0 left-0 right-0 z-20 p-4">
                <div className = "max-w-3xl mx-auto flex gap-2">
                    
                    <input
                        value = {input}
                        onKeyDown = {(e) => {
                            if (e.key === 'Enter') handle_send()
                        }}
                        onChange = {(e) => set_input(e.target.value)}
                        placeholder = "Type a message..."
                        className = "flex-1 bg-gray-800 text-white px-4 py-2 rounded-lg border border-gray-600"
                    />

                    <button onClick = {handle_send} className = "bg-orange-500 hover:bg-orange-700 text-white px-4 py-2 rounded-lg">
                        Send
                    </button>

                </div>
            </div>


            

        </div>

    )

}

export default PrivateChat

import { useState, useEffect} from "react";
import { useParams, Link } from "react-router-dom";
import { useChat } from "../hooks/useChat";
import { useAuth } from "../hooks/useAuth";
import { TeamLogos } from "../data/teamLogo";
import supabase from "../lib/supabase";

function ChatRoom(){

    const { teamAbbr } = useParams()
    const { user } = useAuth()
    const { msg, online_count, loading, send_msg, del_for_all, del_for_me } = useChat(teamAbbr!)
    const [username, set_username] = useState('')

    let team_info = TeamLogos[0]
    for (let i = 0; i < TeamLogos.length; i++) {
        if (TeamLogos[i].abbr === teamAbbr) {
            team_info = TeamLogos[i]
            break
        }
    }

    const [input, set_input] = useState('')
    const [open_callmenu, set_open_callmenu] = useState<string | null>(null)
    const [can_del_all, set_can_del_all] = useState(false)

     useEffect(() => {
        if (!user) return
        async function fetch_profile(){
            const { data, error } = await supabase.from('profiles').select('*').eq('id', user!.id).single()

            if (error){
                console.error('fetch profile failed:', error.message)
                return
            }

            if (data){
                set_username(data.username || '')
                

              
            }
        }
        fetch_profile()
    }, [user])

    async function handle_send(){
        if (input.trim() === '') {
            return
        }

        await send_msg(input)
        set_input('')
    }

    function format_time(iso: string){
        const d = new Date(iso)
        return d.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})
    }


    if (loading) {
        return <div className="text-center text-gray-400 mt-20">Loading chat...</div>
    }
    

    const msg_lst = []
    for (let i = 0; i < msg.length; i++) {
        const m = msg[i]
        let myself = false
        if (user && m.user_id === user.id) {
            myself = true 
        }

        
        if (myself) {
            msg_lst.push(
                <div key = {m.id} className = "flex items-start gap-3 justify-end pl-20 pr-52">
                    <div>
                        
                        <div className = "flex items-center gap-2 mb-1">
                            <button onClick = {() => {

                                // toggle ⋮
                                if (open_callmenu === m.id) {
                                    set_open_callmenu(null)
                                } else {
                                    set_open_callmenu(m.id)
                                }


                                const mins = (Date.now() - new Date(m.created_at).getTime()) / 60000
                                set_can_del_all(mins <= 5)
                            }} className = "text-gray-400 hover:text-white transition text-lg leading-none">⋮</button>

                            <span className = "text-white text-sm font-bold">{username}</span>
                            <span className = "text-gray-400 text-xs">{format_time(m.created_at)}</span>
                        </div>

                        {/* my msg */}
                        <div className = "bg-orange-500 rounded-xl px-4 py-2 max-w-xs">
                            <p className = "text-white text-base">{m.body}</p>
                        </div>

                        {/* delete for myself/all */}
                        {open_callmenu === m.id && (
                            <div className = "bg-gray-800 rounded-lg p-2 mt-1 flex flex-col gap-2">
                                {can_del_all && (
                                    <button onClick = {() => del_for_all(m.id, m.created_at)} className = "text-red-400 hover:bg-red-500/20 text-xs text-left w-full px-2 py-1 rounded transition">🚮 Delete for all users</button>
                                )}
                                <button onClick = {() => del_for_me(m.id)} className = "text-gray-300 hover:bg-gray-600 text-xs text-left w-full px-2 py-1 rounded transition"> 🚮 Delete for myself</button>
                            </div>
                        )}
                    </div>
                    
                    <Link to={'/userProfile/' + m.user_id}
                    className = "w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {username.charAt(0).toUpperCase()}
                    </Link>
                </div>
            )

        } else {
            msg_lst.push(
                <div key = {m.id} className = "flex items-start gap-3 pr-20 pl-52">

                    {/* Avatar can be clicked */}
                    <Link to = {`/userProfile/${m.user_id}`}>
                        {m.profiles!.avatar_url ? (
                            <img src = {m.profiles!.avatar_url} className = "w-9 h-9 rounded-full object-cover shrink-0 cursor-pointer hover:ring-2 hover:ring-orange-400 transition"/>

                        ) : (
                            <div className = "w-9 h-9 rounded-full bg-gray-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                                {m.profiles!.username.charAt(0).toUpperCase()}
                            </div>
                        )}
                    </Link>

                    
                    

                    <div>
                        {/* username + time */}
                        <div className = "flex items-center gap-2 mb-1">
                            <span className = "text-white text-sm font-bold">{m.profiles!.username}</span>
                            <span className = "text-gray-400 text-xs">{format_time(m.created_at)}</span>
                        </div>

                        {/* others' msg */}
                        <div className = "bg-gray-800 rounded-xl px-4 py-2 max-w-xs">
                            <p className = "text-white text-base">{m.body}</p>
                        </div>

                    </div>
                </div>
            )
        }
        
    }

    let bottom_input
    if (user) {
        bottom_input = (
            <div className = "fixed bottom-0 left-0 right-0 z-20 p-4">
                <div className = "max-w-3xl mx-auto flex gap-2">
                    <input
                        value = {input}


                        onKeyDown = {(e) => {
                            if (e.key === 'Enter') {
                                handle_send()
                            }
                        }}

                        onChange = {(e) => set_input(e.target.value)}
                        placeholder = "Type a message here..."
                        className = "flex-1 bg-gray-800 text-white px-4 py-2 rounded-lg border border-gray-600"
                    />

                    <button onClick = {handle_send} className="bg-orange-500 hover:bg-orange-700 text-white px-4 py-2 rounded-lg">
                        Send
                    </button>
                </div>
            </div>
        )
    } else {
        bottom_input = (
            <div className = "fixed bottom-0 left-110 right-110 z-20 p-4">
                <p className = "text-gray-400 text-center"> Please login to share ideas... </p>
            </div>
        )
    }

    return (
        <div className = "pt-20 min-h-screen relative">

            {/* background: each team court photo */}
            <div className = "fixed inset-0 z-0">
                <img src = {team_info.arena_bg} className = "w-full h-full object-cover" />
                <div className = "absolute inset-0 bg-black/70"></div>
            </div>

            
            <div className = "relative z-10 px-6 py-6">

                {/* header */}
                <div className = "flex items-center gap-3 mb-6 max-w-3xl mx-auto">
                    <img src = {team_info.image} className = "w-12 h-12" />
                    <div>
                        <h1 className = "text-white text-xl font-bold">{team_info.team}</h1>
                        <p className = "text-green-400 text-sm">{online_count} online</p>
                    </div>
                </div>

                
                <div className = "flex flex-col gap-3 mb-24">
                    {msg_lst}
                </div>

                {bottom_input}


            </div>
        </div>
    )

}

export default ChatRoom

// Next Version: Add real avatar
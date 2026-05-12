import { useState, useEffect, type SyntheticEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import supabase from '../lib/supabase'
import { teams } from '../lib/constants'
import logo from '../assets/courttalk-icon.svg'

function Profile(){
    const { user, logout } = useAuth()
    const navi = useNavigate()

    const [username, set_username] = useState('')
    const [favor_team1, set_favor_team1] = useState('')
    const [favor_team2, set_favor_team2] = useState('')
    const [loading, set_loading] = useState(false)
    const [msg, set_msg] = useState<string | null>(null) //success or error message

    // if not logged in (user is null), back to login page
    useEffect(() => {
        if (!user) navi('/login')
    }, [user, navi])

    //when loading pages, show favor_team
    useEffect(() => {
        if (!user) return
        async function fetch_profile(){
            const { data } = await supabase.from('profiles').select('*').eq('id', user!.id).single()
            //get data from supabase
            if (data){
                set_username(data.username || '')
                set_favor_team1(data.favorite_team1 || '')
                set_favor_team2(data.favorite_team2 || '') //if null, give empty string
            }
        }
        fetch_profile()
    }, [user])

    if (!user) return null

    // save favorite teams
    async function handle_save(e: SyntheticEvent){
        e.preventDefault()
        set_loading(true)
        set_msg(null)

        const { error } = await supabase.from('profiles').update({ favorite_team1: favor_team1 || null, favorite_team2: favor_team2 || null }).eq('id', user!.id)

        set_loading(false)
        if (error){
            set_msg('Failed to save: ' + error.message)
        } else {
            set_msg('Saved!')
        }
    }

    // abbr: LAL GSW key to teams object key
    // can only select teams from team_options
    const team_options = Object.entries(teams).map(([abbr, team]) => (
        <option key = {abbr} value = {abbr}>{team.name}</option>
    ))

    return(
        <div className = "min-h-screen flex items-center justify-center px-4">
            <div className = "w-full max-w-md bg-gray-900 border border-gray-700 rounded-2xl shadow-lg overflow-hidden">
                <div className = "h-1 bg-gradient-to-r from-orange-500 to-orange-400"></div>

                <div className = "p-8">
                    <div className = "flex items-center gap-2 mb-6">
                        <img src = {logo} alt = "CourtTalk" className = "w-9 h-9" />
                        <span className = "text-white text-lg font-semibold">
                            Court<span className = "text-orange-400">Talk</span>
                        </span>
                    </div>

                    <p className = "text-orange-400 text-xs font-semibold tracking-widest uppercase mb-1">Your Profile</p>
                    <h1 className = "text-2xl text-white font-bold">{username}</h1>
                    <p className = "text-gray-400 text-sm mt-1">{user.email}</p>

                    <hr className = "border-gray-700 my-6" />

                    <form onSubmit = {handle_save} className = "flex flex-col gap-4">
                        {/* favorite team 1 dropdown */}
                        <div>
                            <label className = "text-gray-300 text-sm mb-1 block">Favorite Team 1</label>
                            <select
                                className = "w-full bg-gray-800 border border-gray-600 text-white p-3 rounded-lg focus:border-orange-500 focus:outline-none"
                                value = {favor_team1}
                                onChange = {e => set_favor_team1(e.target.value)}
                            >
                                <option value = "">-- Select --</option>
                                {team_options}
                            </select>
                        </div>

                        {/* favorite team 2 dropdown */}
                        <div>
                            <label className = "text-gray-300 text-sm mb-1 block">Favorite Team 2</label>
                            <select
                                className = "w-full bg-gray-800 border border-gray-600 text-white p-3 rounded-lg focus:border-orange-500 focus:outline-none"
                                value = {favor_team2}
                                onChange = {e => set_favor_team2(e.target.value)}
                            >
                                <option value = "">-- Select --</option>
                                {team_options}
                            </select>
                        </div>

                        {msg && (
                            <p className = {msg.startsWith('Failed') ? "text-red-400 text-sm" : "text-green-400 text-sm"}>
                                {msg}
                            </p>
                        )}

                        <button
                            type = "submit"
                            className = "w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-full disabled:opacity-50 mt-2"
                            disabled = {loading}
                        >
                            {loading ? 'Saving...' : 'Save changes'}
                        </button>
                    </form>

                    <hr className = "border-gray-700 my-6" />

                    <button
                        className = "w-full text-gray-400 hover:text-red-400 text-sm py-2"
                        onClick = {logout}
                    >
                        Log out
                    </button>
                </div>

                <p className = "text-gray-500 text-xs text-center pb-4">
                    © 2026 NBA CourtTalk · Built by students, for fans
                </p>
            </div>
        </div>
    )
}

export default Profile

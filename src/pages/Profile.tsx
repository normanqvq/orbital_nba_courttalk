import { useState, useEffect} from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import supabase from '../lib/supabase'
import { teams } from '../lib/constants'
import logo from '../assets/courttalk-icon.svg'

function Profile(){
    const { user, loading, logout } = useAuth()
    const navi = useNavigate()

    const [username, set_username] = useState('')
    const [favor_team1, set_favor_team1] = useState('')
    const [favor_team2, set_favor_team2] = useState('')
    const [msg, set_msg] = useState<string | null>(null) //success or error message

    // if not logged in (user is null), back to login page
    // wait for loading to finish first, otherwise user is null during getSession()
    useEffect(() => {
        if (!loading && !user) navi('/login')
    }, [user, loading, navi])

    //when loading pages, show favor_team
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
                set_favor_team1(data.favorite_team1 || '')
                set_favor_team2(data.favorite_team2 || '') //if null, give empty string
            }   
        }
        fetch_profile()
    }, [user])

    if (loading) return null // still checking session, dont render yet
    if (!user) return null

    // save favorite teams, both of them cannot be same
    async function save_team(col: string, val: string){
        if (col === 'favorite_team1' && val && val === favor_team2){
            set_msg('Two teams cannot be same!')
            return
        }
        if (col === 'favorite_team2' && val && val === favor_team1){
            set_msg('Two teams cannot be same!')
            return
        }
        const { error } = await supabase.from('profiles').update({[col] : val || null}).eq('id', user!.id)

        if (error) {
            console.error('Save failed: ', error.message)
            set_msg('Could not be saved!')
        } else {
            set_msg ('Saved!')
        }
    }

    // abbr: LAL GSW key to teams object key，can only select teams from team_options
    const team_choices = []
    const team_entries = Object.entries(teams)
    for(let i = 0;i < team_entries.length; i++){
        const abbr = team_entries[i][0]
        const team = team_entries[i][1]
        team_choices.push(<option key = {abbr} value = {abbr}>{team.name}</option>)
    }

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

                    <div>
                        <div>
                            <label className = "text-gray-300 text-sm mb-1 block">Favorite Team 1</label>
                            <select
                                className = "w-full bg-gray-800 border border-gray-600 text-white p-3 rounded-lg focus:border-orange-500 focus:outline-none"
                                value = {favor_team1}
                                onChange = {e => {
                                    const new_team = e.target.value
                                    if (new_team !== '' && new_team === favor_team2){
                                        set_msg('Failed! Two teams cannot be same!')
                                        return
                                    } else {
                                        set_favor_team1(e.target.value)
                                        save_team('favorite_team1', e.target.value)
                                    } 
                                    }
                                }
                            >
                                <option value = "">-- Select --</option>
                                {team_choices}
                            </select>
                        </div>

                        {/* favorite team 2 dropdown */}
                        <div>
                            <label className = "text-gray-300 text-sm mb-1 block">Favorite Team 2</label>
                            <select
                                className = "w-full bg-gray-800 border border-gray-600 text-white p-3 rounded-lg focus:border-orange-500 focus:outline-none"
                                value = {favor_team2}
                                onChange = {e => {
                                    const new_team = e.target.value
                                    if (new_team !== '' && new_team === favor_team1){
                                        set_msg('Failed! Two teams cannot be same!')
                                        return
                                    } else {
                                        set_favor_team2(e.target.value)
                                        save_team('favorite_team2', e.target.value)
                                    }
                                }}
                            >
                                <option value = "">-- Select --</option>
                                {team_choices}
                            </select>
                        </div>

                        {msg && (
                            <p className = {msg.startsWith('Failed') ? "text-red-400 text-sm" : "text-green-400 text-sm"}>
                                {msg} {/* use start of info to find whether failed */}
                            </p>
                        )}

                    </div>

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

// NEXT TIME: I need to add avatar in profile, should be finished in Milestone2.
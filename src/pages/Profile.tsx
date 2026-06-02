import { useState, useEffect} from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import supabase from '../lib/supabase'
import { teams } from '../lib/constants'
import type { posts } from '../types'
import logo from '../assets/courttalk-icon.svg'

// rating row with the joined game info from supabase
interface rt_in_game {
    id: string
    user_id: string
    game_id: string
    player_id: string
    score: number
    created_at: string
    games: { id: string; home_team: string; away_team: string; scheduled_at: string }
}

function Profile(){
    const { user, loading, logout } = useAuth()
    const navi = useNavigate()

    // basic profile info
    const [username, set_username] = useState('')
    const [favor_team1, set_favor_team1] = useState('')
    const [favor_team2, set_favor_team2] = useState('')
    const [avatar_url, set_avatar_url] = useState<string | null>(null)
    const [banner_color, set_banner_color] = useState('orange_glow')
    const [banner_url, set_banner_url] = useState<string | null>(null)
    const [is_admin, set_is_admin] = useState(false)
    const [joined_days, set_joined_days] = useState(0)

    // edit modal state
    const [show_modal, set_show_modal] = useState(false)
    const [edit_username, set_edit_username] = useState('')
    const [edit_team1, set_edit_team1] = useState('')
    const [edit_team2, set_edit_team2] = useState('')
    const [edit_banner_color, set_edit_banner_color] = useState('orange_glow')
    const [uploading, set_uploading] = useState(false)

    // tabs + stats
    const [active_tab, set_active_tab] = useState('ratings')
    const [stats, set_stats] = useState({ ratings: 0, posts: 0, articles: 0 })

    // tab data
    const [rt_list, set_rt_list] = useState<rt_in_game[]>([])
    const [name_map, set_name_map] = useState<Record<number, string>>({})
    const [posts_list, set_posts_list] = useState<posts[]>([])

    const [msg, set_msg] = useState<string | null>(null)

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
                set_favor_team2(data.favorite_team2 || '')
                set_avatar_url(data.avatar_url || null)
                set_banner_color(data.banner_color || 'orange_glow')
                set_banner_url(data.banner_url || null)
                set_is_admin(data.is_admin || false)

                // calc how many days since joined
                const ms = Date.now() - new Date(data.created_at).getTime()
                set_joined_days(Math.floor(ms / (1000 * 60 * 60 * 24)))
            }
        }
        fetch_profile()
    }, [user])

    // fetch counts for stats bar
    useEffect(() => {
        if (!user) return

        async function fetch_stats(){
            const { count: rt_count } = await supabase.from('player_ratings').select('*', { count: 'exact', head: true }).eq('user_id', user!.id)
            const { count: po_count } = await supabase.from('posts').select('*', { count: 'exact', head: true }).eq('author_id', user!.id)
            const { count: ar_count } = await supabase.from('articles').select('*', { count: 'exact', head: true }).eq('user_id', user!.id)

            set_stats({ ratings: rt_count || 0, posts: po_count || 0, articles: ar_count || 0 })
        }
        fetch_stats()

    }, [user])

    // Fetch Players name and Given ratings in Game detail page by myself
    useEffect(() => {
        if (!user) return

        async function fetch_rt(){
            const { data: rt_info } = await supabase.from('player_ratings').select('*, games(id, home_team, away_team, scheduled_at)').eq('user_id', user!.id).order('created_at', { ascending: false })

            if (!rt_info || rt_info.length === 0) return

            // get all unique player_ids from my ratings, even I rate for LBJ for 5 match, only 1 search to get his id enough
            const id_set = new Set<number>()
            for (let i = 0; i < rt_info.length; i++){
                id_set.add(parseInt(rt_info[i].player_id))
            }
            const player_ids = [...id_set]

            const { data: player_names } = await supabase.from('game_stats').select('player_id, player_name').in('player_id', player_ids)

            // build a dictionary like py: use player_id search player_name
            const pl_map: Record<number, string> = {}
            if (player_names){
                for (let i = 0; i < player_names.length; i++){
                    pl_map[player_names[i].player_id] = player_names[i].player_name
                }
            }

            // used for rt cards and show player names
            set_rt_list(rt_info as rt_in_game[])
            set_name_map(pl_map)
        }

        fetch_rt()
    },[user])

    // Fetch Posts records by myself
    useEffect(() => {
        if (!user) return

        async function fetch_posts(){
            const { data: my_posts } = await supabase.from('posts').select('*').eq('author_id', user!.id).order('created_time', { ascending: false })

            if (my_posts) {
                set_posts_list(my_posts as posts[])
            }
        }

        fetch_posts()
    },[user])

    if (loading) return null // still checking session, dont render yet
    if (!user) return null

    // Design IDEA: Use path to distinguish avatar & banner, both them stored in avatars bucket in supabase
    // Upload Avatar
    async function upload_avatar(file: File){
        set_uploading(true)

        const path = `${user!.id}/avatar`

        const { data: avatar, error: ava_err } = await supabase.storage.from('avatars').upload(path, file, {upsert: true})

        if (ava_err) {
            console.error(ava_err.message)
            set_msg('Failed to upload avatar!')
            set_uploading(false)
            return
        }

        const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path)
        const public_url = publicUrl + '?t=' + Date.now()

        await supabase.from('profiles').update({ avatar_url: public_url }).eq('id', user!.id)

        set_avatar_url(public_url)
        set_uploading(false)
        set_msg('Avatar updated!')
    }

    // Upload 
    async function upload_banner(file: File){
        set_uploading(true)

        const path = `${user!.id}/banner`

        const { data: banner, error: bann_err } = await supabase.storage.from('avatars').upload(path, file, {upsert: true})

        if (bann_err) {
            console.error(bann_err.message)
            set_msg("Failed to upload banner!")
            set_uploading(false)
            return
        }

        const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path)
        const public_url = publicUrl + '?t=' + Date.now()

        await supabase.from('profiles').update({ banner_url: public_url }).eq('id', user!.id)

        set_banner_url(public_url)
        set_uploading(false)
        set_msg('Banner updated!')
    }



    // Save All Changes
    async function save_changes(){

        if (edit_team1 === edit_team2 && edit_team1 !== "" && edit_team2 !== "") {
            set_msg("Cannot select same team twice!")
            return
        }

        const updates = {
            username: edit_username,
            favorite_team1: edit_team1 || null,
            favorite_team2: edit_team2 || null,
            banner_color: edit_banner_color,
        }

        const { error: update_err } = await supabase.from('profiles').update(updates).eq('id', user!.id)

        if (update_err) {
            console.error("Error:", update_err.message)
            set_msg("Failed to update!")
            return
        }

        // sync local state
        set_username(edit_username)
        set_favor_team1(edit_team1)
        set_favor_team2(edit_team2)
        set_banner_color(edit_banner_color)
        set_show_modal(false)
        set_msg('Saved!')
    }

    //TO DO: Banner_presets
    const banner_presets: Record<string, { label: string, css: string }> = {
        orange_glow:   { label: 'CourtTalk Orange',   css: 'from-orange-950 via-orange-800 to-orange-600' },
        court_purple:  { label: 'Light Violet',       css: 'from-purple-950 via-purple-800 to-purple-600' },
        celtics_green: { label: 'Celtics Green',      css: 'from-green-950 via-green-800 to-green-600' },
        warriors_blue: { label: 'Warriors Blue',      css: 'from-blue-950 via-blue-800 to-blue-600' },
        bulls_red:     { label: 'Bulls Red',          css: 'from-red-950 via-red-800 to-red-600' },
        midnight:      { label: 'Midnight',           css: 'from-gray-950 via-gray-800 to-gray-700' }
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
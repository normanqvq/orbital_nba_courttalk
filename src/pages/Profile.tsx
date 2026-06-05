import { useState, useEffect} from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import supabase from '../lib/supabase'
import { teams } from '../lib/constants'
import type { posts } from '../types'
import EditProfile from '../components/EditProfileModal'


import { Pencil, Calendar, Star, MessageSquare, FileText, Pin, Users, Eye, ThumbsUp, TrendingUp } from 'lucide-react'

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


    // count my ratings/posts/articles for the profile cards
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

        const { error: ava_err } = await supabase.storage.from('avatars').upload(path, file, {upsert: true})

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

        const { error: bann_err } = await supabase.storage.from('avatars').upload(path, file, {upsert: true})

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
        <div className = "min-h-screen bg-gray-950 pb-10">
            <div className = "max-w-3xl mx-auto">

                {/* Can choose banner in default && Upload by self */}
                {banner_url ? (
                    <div className = "h-60 bg-cover bg-center rounded-b-xl"
                        style = {{ backgroundImage: `url(${banner_url})` }} />
                ) : (
                    <div className = {`h-60 bg-linear-to-r ${banner_presets[banner_color].css} rounded-b-xl`} />
                )} {/* Ternary used */}

                
                <div className='px-6 pb-4'>
                    <div className='flex justify-between items-end -mt-12'>

                        {/* Avatar : upload photo || default 1st letter */}
                        <div className = "w-24 h-24 rounded-full border-4 border-gray-950 bg-gray-700 flex items-center justify-center overflow-hidden">
                            {avatar_url ? (
                                <img src = {avatar_url} className = "w-full h-full object-cover" />
                            ) : (
                                <span className = "text-white text-3xl font-bold">
                                    {username ? username[0].toUpperCase() : '?'}
                                </span>
                            )}
                        </div>

                        {/* Edit Button */}
                        <button className='flex items-center gap-2 border border-gray-600 text-white px-4 py-2 rounded-lg text-sm hover:border-orange-500'
                            onClick = {() => {
                                set_edit_username(username)
                                set_edit_team1(favor_team1)
                                set_edit_team2(favor_team2)
                                set_edit_banner_color(banner_color)
                                set_show_modal(true)
                            }}>
                            <Pencil size = {14}/>
                            Edit Profile
                        </button>
                    </div>

                    {/* User Info under Avatar */}
                    <h1 className = "text-2xl text-white font-bold mt-3">{username}</h1>
                    <p className = "text-gray-400 text-sm">{user.email}</p>
                    <div className = "flex items-center gap-3 text-gray-400 text-sm mt-2">

                        <span className='flex items-center gap-1'>
                            <Calendar size = {14}/>
                            Joined for {joined_days} days
                        </span>

                        {favor_team1 && <span>● {teams[favor_team1 as keyof typeof teams]?.name}</span>}
                        {favor_team2 && <span>● {teams[favor_team2 as keyof typeof teams]?.name}</span>}
                    </div>

                </div>

                {/* Stats Row */}
                <div className='grid grid-cols-4 gap-4 px-6 py-4'>

                    <div className='bg-gray-950 border border-yellow-500 rounded-xl p-4'>
                        <p className='text-2xl text-white font-bold'>{stats.ratings}</p>
                        <p className='text-gray-400 text-sm flex items-center gap-1'><Star size = {14}/>Ratings</p>
                    </div>

                    <div className='bg-gray-950 border border-orange-500 rounded-xl p-4'>
                        <p className='text-2xl text-white font-bold'>{stats.posts}</p>
                        <p className='text-gray-400 text-sm flex items-center gap-1'><MessageSquare size = {14}/>Posts</p>
                    </div>

                    <div className='bg-gray-950 border border-purple-500 rounded-xl p-4'>
                        <p className='text-2xl text-white font-bold'>{stats.articles}</p>
                        <p className='text-gray-400 text-sm flex items-center gap-1'><FileText size = {14}/>Articles</p>
                    </div>

                    <div className='bg-gray-950 border border-blue-500 rounded-xl p-4'>
                        <p className='text-2xl text-white font-bold'>0</p>
                        <p className='text-gray-400 text-sm flex items-center gap-1'><Users size = {14}/>Followers</p>
                    </div>

                </div>

                {/* Selection Button: ratings posts articles */}
                <div className = "flex gap-4 px-6 mt-4">

                    <button
                        className = {`flex items-center gap-1 px-4 py-2 rounded-full text-sm ${active_tab === 'ratings' ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white'}`}
                        onClick = {() => set_active_tab('ratings')}>
                        <Star size = {14} />
                        Ratings
                    </button>

                    <button
                        className = {`flex items-center gap-1 px-4 py-2 rounded-full text-sm ${active_tab === 'posts' ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white'}`}
                        onClick = {() => set_active_tab('posts')}>
                        <MessageSquare size = {14} />
                        Posts
                    </button>

                    <button
                        className = {`flex items-center gap-1 px-4 py-2 rounded-full text-sm ${active_tab === 'articles' ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white'}`}
                        onClick = {() => set_active_tab('articles')}>
                        <FileText size = {14} />
                        Articles
                    </button>

                </div>

                
                <div className = "px-6 mt-4">

                    {active_tab === 'ratings' && (
                        <div className = "flex flex-col gap-3">

                            {(() => {
                                const cards = []
                                for (let i = 0; i < rt_list.length; i++){
                                    const rt = rt_list[i]
                                    const player_name = name_map[parseInt(rt.player_id)] || 'Unknown'
                                    const date = rt.games.scheduled_at.slice(0, 10)
                                    const matchup = `${rt.games.home_team} vs ${rt.games.away_team}`

                                    // score badge color
                                    let badge_color = 'bg-red-600'
                                    if (rt.score >= 8) {
                                        badge_color = 'bg-green-600'
                                    } else if (rt.score >= 6) {
                                        badge_color = 'bg-yellow-600'
                                    }

                                    cards.push(
                                        <div key = {rt.id}
                                            className = "flex items-center gap-4 bg-gray-900 border border-gray-700 rounded-xl p-4 cursor-pointer hover:border-orange-500"
                                            onClick = {() => navi(`/scores/${rt.games.id}`)}>

                                            
                                            <div className = {`${badge_color} w-12 h-12 rounded-lg flex items-center justify-center`}>
                                                <span className = "text-white font-bold">{rt.score}</span>
                                            </div>

                                            {/* Player + matchup */}
                                            <div className = "flex-1">
                                                <p className = "text-white font-semibold">{player_name}</p>
                                                <p className = "text-gray-400 text-sm">{matchup}</p>
                                            </div>

                                            
                                            <span className = "text-gray-500 text-sm">{date}</span>
                                        </div>
                                    )
                                }
                                if (cards.length === 0){
                                    cards.push(<p key = "empty" className = "text-gray-500 text-center py-8">No ratings yet.</p>)
                                }

                                return cards
                            })()}
                        </div>
                    )}

                    {active_tab === 'posts' && (
                        <div className = "flex flex-col gap-3">
                            {(() => {
                                const cards = []
                                for (let i = 0; i < posts_list.length; i++){
                                    const post = posts_list[i]

                                    cards.push(
                                        <div key = {post.id}
                                            className = "flex gap-4 bg-gray-900 border border-gray-700 rounded-xl p-4 cursor-pointer hover:border-orange-500"
                                            onClick = {() => navi(`/forum/${post.id}`)}>

                                            
                                            {post.image_url && (
                                                <img src = {post.image_url} className = "w-20 h-20 rounded-lg object-cover" />
                                            )}

                                            {/* Content */}
                                            <div className = "flex-1">

                                                {/* Hot Pinned */}
                                                <div className = "flex gap-2 mb-1">
                                                    <span className = "text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded">post</span>
                                                    {post.is_hot && <span className = "text-xs bg-orange-900 text-orange-400 px-2 py-0.5 rounded"><TrendingUp size = {12}/>Hot</span>}
                                                    {post.is_pinned && <span className = "text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded"><Pin size = {12}/>Pinned</span>}
                                                </div>

                                                <p className = "text-white font-semibold">{post.title}</p>
                                                <p className = "text-gray-400 text-sm line-clamp-2">{post.body}</p>

                                                {/* stats in Bottom */}
                                                <div className = "flex items-center gap-4 text-gray-500 text-xs mt-2">
                                                    <span>{post.author_name}</span>
                                                    <span>{post.created_time.slice(0, 10)}</span>
                                                    <span className='flex items-center gap-1'><MessageSquare size = {12} />{post.num_of_comments}</span>
                                                    <span className='flex items-center gap-1'><Eye size = {12}/> {post.num_of_views}</span>
                                                    <span className='flex items-center gap-1'><ThumbsUp size = {12}/> {post.num_of_likes}</span>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                }
                                if (cards.length === 0){
                                    cards.push(<p key = "empty" className = "text-gray-500 text-center py-8">No posts yet.</p>)
                                }
                                return cards
                            })()}
                        </div>
                    )}

                    {active_tab === 'articles' && (
                        <div>
                            {is_admin ? (
                                // Nxt version: admin can see own article lists.

                                <p className = "text-gray-500 text-center py-8">Articles list coming soon...</p>
                            ) : (
                                <p className = "text-gray-500 text-center py-8">Only Administrators have access to send articles.</p>
                            )}

                        </div>
                    )}


                </div>

                
                <div className = "px-6 mt-6">
                    <button
                        className = "w-full text-gray-400 hover:text-red-400 text-sm py-2"
                        onClick = {logout}>
                        Log out
                    </button>
                </div>

            </div>

            {/* Edit Profile Modal */}
            {show_modal && (
                <EditProfile
                    edit_username = {edit_username}
                    set_edit_username = {set_edit_username}
                    edit_team1 = {edit_team1}
                    set_edit_team1 = {set_edit_team1}
                    edit_team2 = {edit_team2}
                    set_edit_team2 = {set_edit_team2}
                    edit_banner_color = {edit_banner_color}
                    set_edit_banner_color = {set_edit_banner_color}
                    save_changes = {save_changes}
                    upload_avatar = {upload_avatar}
                    upload_banner = {upload_banner}
                    close = {() => set_show_modal(false)}
                    avatar_url = {avatar_url}
                    username = {username}
                    uploading = {uploading}
                    msg = {msg}
                    team_choices = {team_choices}
                    banner_presets = {banner_presets}
                />
            )}

        </div>
    )

}

export default Profile

// Next Version: Add admin profile -- bit different with users'
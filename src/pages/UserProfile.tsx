import { useState, useEffect} from 'react'
import {  useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import supabase from '../lib/supabase'
import { teams } from '../lib/constants'
import type { posts, profiles } from '../types'



import { Calendar, Star, MessageSquare, FileText, Pin, Users, Eye, ThumbsUp, TrendingUp, Send} from 'lucide-react'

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

function UserProfile(){
    const { user, loading, logout } = useAuth()
    const navi = useNavigate()

    const [userProfile, setUserProfile] = useState<profiles | null>(null)
    const [profile_loading, set_profile_loading] = useState(true)
    const [profile_error, set_profile_error] = useState<string | null>(null)

    const { userId } = useParams<{ userId: string }>()
    const [is_following, set_is_following] = useState(false)
    const [follow_loading, set_follow_loading] = useState(false)

    const [show_pm, set_show_pm] = useState(false)

    useEffect(() => {
        if (!loading && user && userId === user.id) {
            navi('/profile', { replace: true })
        }
    }, [loading, user, userId, navi])

    useEffect(() => {
        if (!userId) return

        async function fetchUser() {
            set_profile_loading(true)
            set_profile_error(null)

            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single()

            if (error) {
                setUserProfile(null)
                set_profile_error(error.message || 'Failed to load profile')
            } else {
                setUserProfile(data as profiles)
            }

            set_profile_loading(false)
        }

        fetchUser()
    }, [userId])

          


    // basic profile info
    const [username, set_username] = useState('')
    const [favor_team1, set_favor_team1] = useState('')
    const [favor_team2, set_favor_team2] = useState('')
    const [avatar_url, set_avatar_url] = useState<string | null>(null)
    const [banner_color, set_banner_color] = useState('orange_glow')
    const [banner_url, set_banner_url] = useState<string | null>(null)
    const [is_admin, set_is_admin] = useState(false)
    const [joined_days, set_joined_days] = useState(0)





    // tabs + stats
    const [active_tab, set_active_tab] = useState('ratings')
    const [stats, set_stats] = useState({ ratings: 0, posts: 0, articles: 0, followers: 0 , following: 0})

    const [rt_list, set_rt_list] = useState<rt_in_game[]>([])
    const [name_map, set_name_map] = useState<Record<number, string>>({})
    const [posts_list, set_posts_list] = useState<posts[]>([])



    // if not logged in (user is null), back to login page
    // wait for loading to finish first, otherwise user is null during getSession()
    useEffect(() => {
        if (!loading && !user) navi('/login')
    }, [user, loading, navi])

    //when loading pages, show favor_team
    useEffect(() => {
        if (!userProfile) return
        async function fetch_profile(){
            

            if (userProfile) {
                set_username(userProfile.username || '')
                set_favor_team1(userProfile.favorite_team1 || '')
                set_favor_team2(userProfile.favorite_team2 || '')
                set_avatar_url(userProfile.avatar_url || null)
                set_banner_color(userProfile.banner_color || 'orange_glow')
                set_banner_url(userProfile.banner_url || null)
                set_is_admin(userProfile.is_admin || false)

                // calc how many days since joined
                const ms = Date.now() - new Date(userProfile.created_at).getTime()
                set_joined_days(Math.floor(ms / (1000 * 60 * 60 * 24)))
            }
        }
        fetch_profile()
    }, [userProfile])


    // count my ratings/posts/articles for the profile cards
    useEffect(() => {
        if (!userProfile) return
        const profile_id = userProfile.id

        async function fetch_stats(){
            const { count: rt_count } = await supabase.from('player_ratings').select('*', { count: 'exact', head: true }).eq('user_id', profile_id)
            const { count: po_count } = await supabase.from('posts').select('*', { count: 'exact', head: true }).eq('author_id', profile_id)
            const { count: ar_count } = await supabase.from('articles').select('*', { count: 'exact', head: true }).eq('user_id', profile_id)
            const { count: fol_count } = await supabase.from('followers').select('*', { count: 'exact', head: true }).eq('user_id', profile_id)
            const { count: fol_by_count } = await supabase.from('followers').select('*', { count: 'exact', head: true }).eq('follower_id', profile_id)

            set_stats({ ratings: rt_count || 0, posts: po_count || 0, articles: ar_count || 0, followers: fol_count || 0, following: fol_by_count || 0 })
        }
        fetch_stats()

    }, [userProfile])

    // Fetch Players name and Given ratings in Game detail page by myself
    useEffect(() => {
        if (!userProfile) return
        const profile_id = userProfile.id

        async function fetch_rt(){
            const { data: rt_info } = await supabase.from('player_ratings').select('*, games(id, home_team, away_team, scheduled_at)').eq('user_id', profile_id).order('created_at', { ascending: false })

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
    },[userProfile])

    // Fetch Posts records by myself
    useEffect(() => {
        if (!userProfile) return
        const profile_id = userProfile.id

        async function fetch_posts(){
            const { data: my_posts } = await supabase.from('posts').select('*').eq('author_id', profile_id).order('created_time', { ascending: false })

            if (my_posts) {
                set_posts_list(my_posts as posts[])
            }
        }

        fetch_posts()
    },[userProfile])

    useEffect(() => {
        if(!userProfile || !user) return
        const profile_id = userProfile.id
        const follower_id = user.id

        async function checkFollowStatus() {
            const { data, error } = await supabase
                .from('followers')
                .select('id')
                .eq('user_id', profile_id)
                .eq('follower_id', follower_id)
                .maybeSingle()

            if (!error && data) {
                set_is_following(true)
            } else {
                set_is_following(false)
            }
        }

        checkFollowStatus()
    }, [userProfile, user])

    if (loading) return <div className="min-h-screen bg-gray-950 text-white p-6">Loading...</div>
    if (!userId) return <div className="min-h-screen bg-gray-950 text-red-400 p-6">Missing user id</div>
    if (profile_loading) return <div className="min-h-screen bg-gray-950 text-white p-6">Loading profile...</div>
    if (profile_error) return <div className="min-h-screen bg-gray-950 text-red-400 p-6">{profile_error}</div>
    if (!userProfile) return <div className="min-h-screen bg-gray-950 text-white p-6">User not found</div>

    const isOwnProfile = user?.id === userProfile.id

    
    async function handleFollow() {
        if(!user) {
            navi ('/login')
            return
        }

        if(!userProfile) return

        if(user.id==userProfile.id){
            return
        }
        
        set_follow_loading(true)
        if(is_following){
            const{error}= await supabase
            .from ('followers')
            .delete()
            .eq('user_id',userProfile.id)
            .eq('follower_id',user.id)

            if(!error){
                set_is_following(false)
                set_stats(prev=>({
                    ...prev,
                    followers: Math.max(prev.followers - 1, 0),
                }))
            }
        }else{
            const{error}= await supabase
            .from('followers')
            .insert({
                user_id: userProfile.id,
                follower_id: user.id,
            })

            if(!error){
                set_is_following(true)
                set_stats(prev=>({
                    ...prev,
                    followers:prev.followers + 1,
                }))

            }
            
        }

        set_follow_loading(false)


        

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

    const rt_cards = []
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

        rt_cards.push(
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

    if (rt_cards.length === 0){
        rt_cards.push(<p key = "empty" className = "text-gray-500 text-center py-8">No ratings yet.</p>)
    }

    const post_cards = []
    for (let i = 0; i < posts_list.length; i++){
        const post = posts_list[i]

        post_cards.push(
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

    if (post_cards.length === 0){
        post_cards.push(<p key = "empty" className = "text-gray-500 text-center py-8">No posts yet.</p>)
    }

    return(
        <div className = "min-h-screen bg-gray-950 pb-10">
            <div className = "max-w-3xl mx-auto">

                {/* Can choose banner in default && Upload by self */}
                {banner_url ? (
                    <div className = "h-60 bg-cover bg-center rounded-b-xl"
                        style = {{ backgroundImage: `url(${banner_url})` }} />
                ) : (
                    <div className = {`h-60 bg-linear-to-r ${banner_presets[banner_color]?.css || banner_presets.orange_glow.css} rounded-b-xl`} />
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

                        <div className = "flex gap-10">
                            <div className = "text-gray-100 text-sm flex items-center gap-1 bg-blue-800 px-3 py-1 rounded-full hover:bg-blue-700">
                                <button onClick={() => navi(`/followers/${userProfile.id}`)} className='flex items-center gap-1'>
                                <Users size = {14}/>
                                {stats.followers} Followers
                                </button>
                            </div>

                            <div className = "text-gray-100 text-sm flex items-center gap-1 bg-orange-600 px-3 py-1 rounded-full hover:bg-orange-500">
                                <button onClick={() => navi(`/following/${userProfile.id}`)} className='flex items-center gap-1'>
                                    <Users size = {14}/>
                                    {stats.following} Following
                                
                                </button>
                            </div>

                        </div>

                        
                    </div>

                    {/* User Info under Avatar */}
                    <h1 className = "text-2xl text-white font-bold mt-3">{username}</h1>
                    {!isOwnProfile && (
                        <div className = "flex items-center gap-3 text-gray-800 text-sm mt-2">
                            <div className={"flex items-center gap-1 px-2 py-1  rounded-full w-max "}>
                                <button onClick={handleFollow} disabled={follow_loading} className="flex items-center gap-1 disabled:opacity-60">
                                    {follow_loading ? (
                                        <div className="flex items-center gap-1">
                                            <span className="text-gray-400 text-sm">Following</span>
                                            <span className="animate-spin rounded-full h-3 w-3 border-t-2 border-b-2 border-gray-400"></span>
                                        </div>
                                    ) : (
                                        is_following ? (
                                            
                                            <span className="text-sm text-gray-400 hover:text-white bg-gray-700 px-2 py-1 rounded-full">Following</span>
                                        ) : (
                                            <span className="text-sm text-gray-400 hover:text-white bg-orange-500 px-2 py-1 rounded-full">Follow</span>
                                        )
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                    <p className = "text-gray-400 text-sm">@{username}</p>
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

                    

                    {!isOwnProfile && (
                        <div className='bg-gray-950 border border-green-500 hover:border-green-800 rounded-xl p-4'
                            onClick = {() => {
                                if (is_following) {
                                    navi(`/dm/${userProfile.id}`)
                                } else {
                                    set_show_pm(true)
                                    setTimeout(() => set_show_pm(false), 3000)
                                }
                            }}
                        >
                        
                            <p className='text-2xl text-white font-bold'><Send size={20} /></p>
                            <p className='text-gray-400 text-base font-semibold flex items-center gap-1'>Private Chat</p>
    
                        </div>
                    )}

                    

                  

                </div>

                {show_pm && (
                    <div className="px-6 py-2">
                        <p className="text-red-400 text-sm bg-red-900/30 border border-red-700 rounded-lg px-4 py-2">
                            Please follow this user first before starting a private chat.
                        </p>
                    </div>
                )}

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

                            {rt_cards}
                        </div>
                    )}

                    {active_tab === 'posts' && (
                        <div className = "flex flex-col gap-3">
                            {post_cards}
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

                
                {isOwnProfile && (
                    <div className = "px-6 mt-6">
                        <button
                            className = "w-full text-gray-400 hover:text-red-400 text-sm py-2"
                            onClick = {logout}>
                            Log out
                        </button>
                    </div>
                )}

            </div>

            
            

        </div>
    )

}


export default UserProfile



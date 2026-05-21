import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useGameStats } from '../hooks/useGameStats'
import { useRatings } from '../hooks/useRatings'
import CommentSection from '../components/CommentSection'
import { teams, type teams_ID } from '../lib/constants'

function GameDetail(){

    const [active_team, set_active_team] = useState<'home' | 'away'>('home')
    const [expand_player_comm, set_expand_player_comm] = useState<number | null>(null)  // which player's comments are expanded

    const {gameId} = useParams < { gameId: string } > ()
    const {game, loading, error, get_stats} = useGameStats(gameId!)
    const {get_avg_latest, get_count} = useRatings(gameId!) // !: data mustn't undefined

    // split players by team
    const { home_res, away_res } = get_stats()
    let active_players = home_res

    if (active_team === 'away') {
        active_players = away_res
    }

    // loading & error states
    if (loading){
        return <div className = "text-center text-gray-400 mt-20">Loading game...</div>
    }

    if (error){
        return <div className = "text-center text-red-400 mt-20">{error}</div>
    }

    if (!game){
        return <div className = "text-center text-gray-400 mt-20">Game not found</div>
    }



    function format_date(iso: string){ // change 2026-05-18T19:30:00Z --> May 18, 2026 · 7:30PM (USA Version)
        const d = new Date(iso)
        const date_str = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        const time_str = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
        return date_str + ' · ' + time_str
    }

    function get_abbr(full_name: string){
        for (const key of Object.keys(teams)) {
            if (teams[key as teams_ID].name === full_name) {
                return key
            }
        }
        return full_name
    }

    // status badge color
    function status_color(status: string){
        if (status === 'live'){
            return 'bg-green-500'
        }

        if (status === 'finished'){
            return 'bg-gray-500'
        
        }
        return 'bg-orange-500' // scheduled
    }

    // build box score table rows
    const box_score_rows = []
    for (let i = 0; i < active_players.length; i++) {
        const p = active_players[i]

        let pm_color = 'text-gray-300'
        if (p.plus_minus > 0) pm_color = 'text-green-400'
        if (p.plus_minus < 0) pm_color = 'text-red-400'

        // color of jersey number: gold if winning team, gray if losing

        let badge_color = 'bg-gray-600'  // initially gray, change to gold in cases

        if (game.home_score !== null && game.away_score !== null) {
            if (active_team === 'home' && game.home_score > game.away_score) {
                badge_color = 'bg-yellow-600'
            } else if (active_team === 'away' && game.away_score > game.home_score) {
                badge_color = 'bg-yellow-600'
            }
        }

        box_score_rows.push(
            <tr key = {p.player_id} className = "border-b border-gray-800 hover:bg-gray-800/50">
                <td className = "px-3 py-1 text-white font-medium">
                    <div className = "flex items-center gap-2">
                        <span className = {`inline-flex items-center justify-center w-7 h-7 rounded text-xs font-bold text-white ${badge_color}`}>
                            {p.jersey_num}
                        </span>
                        <span>{p.player_name}</span>
                        <span className = "text-gray-500 text-xs">{p.position}</span>
                    </div>
                </td>
                <td className = "px-2 py-1 text-center text-gray-300">{p.min}</td>
                <td className = "px-2 py-1 text-center text-white font-semibold">{p.pts}</td>
                <td className = "px-2 py-1 text-center text-gray-300">{p.reb}</td>
                <td className = "px-2 py-1 text-center text-gray-300">{p.ast}</td>
                <td className = "px-2 py-1 text-center text-gray-300">{p.stl}</td>
                <td className = "px-2 py-1 text-center text-gray-300">{p.blk}</td>
                <td className = "px-2 py-1 text-center text-gray-300">{p.turnover}</td>
                <td className = "px-2 py-1 text-center text-gray-300">{p.fg_pct !== null ? (p.fg_pct * 100).toFixed(1) + '%' : '-'}</td>
                <td className = "px-2 py-1 text-center text-gray-300">{p.fg3_pct !== null ? (p.fg3_pct * 100).toFixed(1) + '%' : '-'}</td>
                <td className = "px-2 py-1 text-center text-gray-300">{p.ft_pct !== null ? (p.ft_pct * 100).toFixed(1) + '%' : '-'}</td>
                <td className = {`px-2 py-1 text-center font-medium ${pm_color}`}>{p.plus_minus > 0 ? '+' : ''}{p.plus_minus}</td>
            </tr>
        )
    }

    // build player rating cards, include avg rating + # of votes
    const player_rating_cards = []
    for (let i = 0; i < active_players.length; i++) {
        const p = active_players[i]
        const avg = get_avg_latest(String(p.player_id))
        const votes = get_count(String(p.player_id))

        
        let stars = ''
        const star_count = Math.round(avg / 2)
        for (let s = 0; s < 5; s++) {
            if (s < star_count) {
                stars += '★'
            } else {
                stars += '☆'
            }
        }

        player_rating_cards.push(
            <div key = {p.player_id} className = "bg-gray-900 border border-gray-700 rounded-xl p-3">

                <div className = "flex gap-3">
                    
                    <div className = "w-28 h-28 bg-gray-800 rounded-lg flex items-center justify-center text-gray-600 text-2xl shrink-0">
                        {p.player_name.charAt(0)}
                    </div>

                    
                    <div>
                        <p className = "text-white text-base font-bold">{p.player_name}</p>
                        <p className = "text-gray-400 text-xs mt-0.5">
                            {p.min} MIN · {p.pts} PTS · {p.reb} REB · {p.ast} AST · {p.stl} STL · {p.blk} BLK
                        </p>
                        <p className = "text-yellow-500 text-lg mt-0">{stars}</p>
                        <p className = "text-orange-400 text-4xl font-bold">{avg.toFixed(1)}</p>
                        <p className = "text-gray-500 text-xs">{votes} votes</p>
                    </div>
                </div>

                {/* buttons */}
                <div className = "flex gap-3 mt-2">
                    <button className = "px-4 py-2 text-sm border border-orange-500 text-orange-400 hover:bg-orange-500 hover:text-white rounded-full font-medium">
                        Rate Player
                    </button>
                    <button
                        className = "px-4 py-2 text-sm border border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white rounded-full font-medium"
                        onClick = {() => {
                            if (expand_player_comm === p.player_id) {
                                set_expand_player_comm(null)
                            } else {
                                set_expand_player_comm(p.player_id)
                            }
                        }}
                    >
                        {expand_player_comm === p.player_id ? 'Hide Comments' : 'View Comments'}
                    </button>
                </div>

                {expand_player_comm === p.player_id && (
                    <div className = "mt-3 border-t border-gray-700 pt-3">
                        <CommentSection target_type = "player" target_id = {String(p.player_id)} />
                    </div>
                )}
            </div>
        )
    }

    return (
        <div className = "pt-20">

            {/* score header */}
            <div className = "w-full bg-gray-900 border-b border-gray-700 py-8 mb-4">
                <div className = "w-full mx-auto px-3">

                    {/* status + date */}
                    <div className = "flex items-center justify-center gap-3 mb-2">
                        <span className = "text-gray-400 text-sm">{format_date(game.scheduled_at)}</span>
                    </div>

                    {/* awayteam --- score : score --- hometeam */}
                    <div className = "flex items-center justify-center gap-12">

                        <div className = "flex items-center gap-4">
                            <div className = "w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold"
                                style = {{ backgroundColor: teams[get_abbr(game.away_team) as teams_ID]?.primary, color: teams[get_abbr(game.away_team) as teams_ID]?.text }}>
                                {get_abbr(game.away_team)}
                            </div>
                            <div className = "text-right">
                                <p className = "text-white text-lg font-bold">{game.away_team}</p>
                                <p className = "text-gray-400 text-xs">{get_abbr(game.away_team)}</p>
                            </div>
                        </div>


                        <div className = "flex items-center gap-5">
                            <span className = "text-5xl font-bold text-white">{game.away_score ?? '-'}</span>
                            <span className = "text-3xl text-gray-500">:</span>
                            <span className = "text-5xl font-bold text-white">{game.home_score ?? '-'}</span>
                        </div>


                        <div className = "flex items-center gap-4">
                            <div>
                                <p className = "text-white text-lg font-bold">{game.home_team}</p>
                                <p className = "text-gray-400 text-xs">{get_abbr(game.home_team)}</p>
                            </div>
                            <div className = "w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold"
                                style = {{ backgroundColor: teams[get_abbr(game.home_team) as teams_ID]?.primary, color: teams[get_abbr(game.home_team) as teams_ID]?.text }}>
                                {get_abbr(game.home_team)}
                            </div>
                        </div>
                    </div>

                    {/* status badge below scores */}
                    <div className = "flex justify-center mt-2">
                        <span className = {`text-xs text-white font-bold px-3 py-1 rounded-full uppercase ${status_color(game.status)}`}>
                            {game.status}
                        </span>
                    </div>

                </div>
            </div>

            
            {/* left --> box score + game comments ;; right --> player cards */}
            <div className = "max-w-7xl mx-auto px-4 flex gap-6">

                
                <div className = "w-[58%] min-w-0">

                    
                    <div className = "flex gap-2 mb-2">
                        <button
                            className = {`px-4 py-2 rounded-full text-sm font-medium ${active_team === 'home' ? 'bg-orange-500 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
                            onClick = {() => set_active_team('home')} 
                        >
                            {get_abbr(game.home_team)}
                        </button>
                        <button
                            className = {`px-4 py-2 rounded-full text-sm font-medium ${active_team === 'away' ? 'bg-orange-500 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
                            onClick = {() => set_active_team('away')}
                        >
                            {get_abbr(game.away_team)}
                        </button>
                    </div>

                    {/* box score */}
                    <div className = "bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden mb-6">
                        <div className = "px-4 py-3 border-b border-gray-700">
                            <h3 className = "text-white font-semibold">Box Score</h3>
                        </div>

                        <div className = "overflow-x-auto">
                            <table className = "w-full text-xs">
                                <thead>
                                    <tr className = "text-gray-400 border-b border-gray-700">
                                        <th className = "text-left px-3 py-2">Player</th>
                                        <th className = "px-2 py-2">MIN</th>
                                        <th className = "px-2 py-2">PTS</th>
                                        <th className = "px-2 py-2">REB</th>
                                        <th className = "px-2 py-2">AST</th>
                                        <th className = "px-2 py-2">STL</th>
                                        <th className = "px-2 py-2">BLK</th>
                                        <th className = "px-2 py-2">TO</th>
                                        <th className = "px-2 py-2">FG%</th>
                                        <th className = "px-2 py-2">3P%</th>
                                        <th className = "px-2 py-2">FT%</th>
                                        <th className = "px-2 py-2">+/-</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {box_score_rows}
                                </tbody>
                            </table>
                        </div>

                        {active_players.length === 0 && (
                            <p className = "text-gray-500 text-center py-6">No box score data available</p>
                        )}
                    </div>

                    
                    <div className = "bg-gray-900 border border-gray-700 rounded-2xl p-4">
                        <h3 className = "text-shadow-white font-semibold mb-4">Game Comment</h3>
                        <CommentSection target_type = "game" target_id = {gameId!} />
                    </div>

                </div>

                
                <div className = "w-[40%] shrink-0">
                    <div className = "sticky top-20 max-h-[calc(100vh-3rem)] overflow-y-auto bg-gray-900/50 border border-gray-700 rounded-2xl p-4">
                        <h3 className = "text-white font-semibold mb-4">Player Ratings</h3>

                        {active_players.length === 0 && (
                            <p className = "text-gray-500 text-sm">No player data</p>
                        )}

                        <div className = "flex flex-col gap-3">
                            {player_rating_cards}
                        </div>
                    </div>
                </div>

            </div>

        </div>
    )
}

export default GameDetail


// Next Version: Add top comments on surface of player cards
// Next Version: Add rating feature
// Next Nexr Version: Add photo background

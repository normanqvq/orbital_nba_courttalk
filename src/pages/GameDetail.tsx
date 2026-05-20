import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useGameStats } from '../hooks/useGameStats'
import { useRatings } from '../hooks/useRatings'
import CommentSection from '../components/CommentSection'
import { teams } from '../lib/constants'
import type { teams_ID } from '../lib/constants'

function GameDetail(){

    const [active_team, set_active_team] = useState<'home' | 'away'>('home')
    const [show_stats, set_show_stats] = useState(false) // whether box score show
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



    function format_date(iso: string){ // change 2026-05-18T19:30:00Z --> May 18, 2026 · 7:30PM
        const d = new Date(iso)
        const date_str = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        const time_str = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
        return date_str + ' · ' + time_str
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
        box_score_rows.push(
            <tr key = {p.player_id} className = "border-b border-gray-800 hover:bg-gray-800/50">
                <td className = "px-3 py-2 text-white font-medium">
                    {p.player_name}
                    <span className = "text-gray-500 text-xs ml-1">{p.position}</span>
                </td>
                <td className = "px-2 py-2 text-center text-gray-300">{p.min}</td>
                <td className = "px-2 py-2 text-center text-white font-semibold">{p.pts}</td>
                <td className = "px-2 py-2 text-center text-gray-300">{p.reb}</td>
                <td className = "px-2 py-2 text-center text-gray-300">{p.ast}</td>
                <td className = "px-2 py-2 text-center text-gray-300">{p.stl}</td>
                <td className = "px-2 py-2 text-center text-gray-300">{p.blk}</td>
                {show_stats && <>
                    <td className = "px-2 py-2 text-center text-gray-300">{p.turnover}</td>
                    <td className = "px-2 py-2 text-center text-gray-300">{p.fg_pct !== null ? (p.fg_pct * 100).toFixed(1) + '%' : '-'}</td>
                    <td className = "px-2 py-2 text-center text-gray-300">{p.fg3_pct !== null ? (p.fg3_pct * 100).toFixed(1) + '%' : '-'}</td>
                    <td className = "px-2 py-2 text-center text-gray-300">{p.ft_pct !== null ? (p.ft_pct * 100).toFixed(1) + '%' : '-'}</td>
                    <td className = "px-2 py-2 text-center text-gray-300">{p.plus_minus > 0 ? '+' : ''}{p.plus_minus}</td>
                </>}
            </tr>
        )
    }

    // build player rating cards,include avg rating + # of comments
    const player_rating_cards = []
    for (let i = 0; i < active_players.length; i++) {
        const p = active_players[i]
        player_rating_cards.push(
            <div key = {p.player_id} className = "bg-gray-900 border border-gray-700 rounded-xl p-3">
                
                <div className = "flex items-center gap-3 mb-2">
                    <div className = "w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {p.player_name.charAt(0)}
                    </div>
                    <div>
                        <p className = "text-white text-sm font-medium">{p.player_name}</p>
                        <p className = "text-gray-400 text-xs">{p.position} · {p.pts} PTS · {p.reb} REB · {p.ast} AST</p>
                    </div>
                </div>

                
                <div className = "flex items-center justify-between mb-2">
                    <div className = "flex items-center gap-1">
                        <span className = "text-orange-400 text-sm font-bold">
                            {get_avg_latest(String(p.player_id)).toFixed(1)}
                        </span>
                        <span className = "text-gray-400 text-xs">/ 10</span>
                    </div>
                    <span className = "text-gray-500 text-xs">{get_count(String(p.player_id))} votes</span>
                </div>

                
                <div className = "flex gap-2">
                    <button className = "flex-1 text-xs bg-orange-500 hover:bg-orange-600 text-white py-1.5 rounded-lg font-medium">
                        Rate Player
                    </button>
                    <button
                        className = "flex-1 text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 py-1.5 rounded-lg font-medium"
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
        <div>

            {/* score header */}
            <div className = "w-full bg-gray-900 border-b border-gray-700 py-8 mb-6">
                <div className = "max-w-5xl mx-auto px-4">

                    {/* status + date */}
                    <div className = "flex items-center justify-center gap-3 mb-4">
                        <span className = "text-gray-400 text-sm">{format_date(game.scheduled_at)}</span>
                    </div>

                    {/* awayteam --- score : score --- hometeam */}
                    <div className = "flex items-center justify-center gap-12">

                        <div className = "flex items-center gap-4">
                            <div className = "w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center text-2xl font-bold text-orange-400">
                                {game.away_team}
                            </div>
                            <div className = "text-right">
                                <p className = "text-white text-lg font-bold">{teams[game.away_team as teams_ID].name}</p>
                                <p className = "text-gray-400 text-xs">{game.away_team}</p>
                            </div>
                        </div>


                        <div className = "flex items-center gap-5">
                            <span className = "text-5xl font-bold text-white">{game.away_score ?? '-'}</span>
                            <span className = "text-3xl text-gray-500">:</span>
                            <span className = "text-5xl font-bold text-white">{game.home_score ?? '-'}</span>
                        </div>


                        <div className = "flex items-center gap-4">
                            <div>
                                <p className = "text-white text-lg font-bold">{teams[game.home_team as teams_ID].name}</p>
                                <p className = "text-gray-400 text-xs">{game.home_team}</p>
                            </div>
                            <div className = "w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center text-2xl font-bold text-orange-400">
                                {game.home_team}
                            </div>
                        </div>
                    </div>

                    {/* status badge below scores */}
                    <div className = "flex justify-center mt-4">
                        <span className = {`text-xs text-white font-bold px-3 py-1 rounded-full uppercase ${status_color(game.status)}`}>
                            {game.status}
                        </span>
                    </div>

                </div>
            </div>

            {/* left ： box score + comments, right ： player ratings */}
            <div className = "max-w-7xl mx-auto px-4 flex gap-6">

                {/* left --> box score + game comments */}
                <div className = "flex-1 min-w-0">

                    
                    <div className = "flex gap-2 mb-4">
                        <button
                            className = {`px-4 py-2 rounded-full text-sm font-medium ${active_team === 'home' ? 'bg-orange-500 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
                            onClick = {() => set_active_team('home')} 
                        >
                            {game.home_team}
                        </button>
                        <button
                            className = {`px-4 py-2 rounded-full text-sm font-medium ${active_team === 'away' ? 'bg-orange-500 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
                            onClick = {() => set_active_team('away')}
                        >
                            {game.away_team}
                        </button>
                    </div>

                    {/* show stats cores */}
                    <div className = "bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden mb-6">
                        <div className = "flex items-center justify-between px-4 py-3 border-b border-gray-700">
                            <h3 className = "text-white font-semibold">Box Score</h3>
                            <button
                                className = "text-orange-400 text-sm hover:underline"
                                onClick = {() => set_show_stats(!show_stats)}
                            >
                                {show_stats ? 'Hide Stats' : 'View Full Box Score'}
                            </button>
                        </div>

                        <div className = "overflow-x-auto">
                            <table className = "w-full text-sm">
                                <thead>
                                    <tr className = "text-gray-400 border-b border-gray-700">
                                        <th className = "text-left px-3 py-2">Player</th>
                                        <th className = "px-2 py-2">MIN</th>
                                        <th className = "px-2 py-2">PTS</th>
                                        <th className = "px-2 py-2">REB</th>
                                        <th className = "px-2 py-2">AST</th>
                                        <th className = "px-2 py-2">STL</th>
                                        <th className = "px-2 py-2">BLK</th>
                                        {show_stats && <>
                                            <th className = "px-2 py-2">TO</th>
                                            <th className = "px-2 py-2">FG%</th>
                                            <th className = "px-2 py-2">3P%</th>
                                            <th className = "px-2 py-2">FT%</th>
                                            <th className = "px-2 py-2">+/-</th>
                                        </>}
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
                        <h3 className = "text-white font-semibold mb-4">Game Comment</h3>
                        <CommentSection target_type = "game" target_id = {gameId!} />
                    </div>

                </div>

                
                <div className = "w-80 shrink-0">
                    <div className = "sticky top-20 max-h-[80vh] overflow-y-auto">
                        <h3 className = "text-white font-semibold mb-4">Player Ratings</h3> {/* sticky */}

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


// Next Version: Add rating feature
// Next Nexr Version: Add photo background

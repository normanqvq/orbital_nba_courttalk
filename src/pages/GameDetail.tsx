import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useGameStats } from '../hooks/useGameStats'
import { useRatings } from '../hooks/useRatings'
import CommentSection from '../components/CommentSection'
import type { game_stats } from '../types'

function GameDetail(){

    const [active_team, set_active_team] = useState<'home' | 'away'>('home')
    const [show_stats, set_show_stats] = useState(false) // whether box score show
    const [expand_player_comm, set_expand_player_comm] = useState<number | null>(null)  // expand comments on players

    const {gameId} = useParams < { gameId: string } > ()
    const {game, stats, loading, error, get_stats} = useGameStats(gameId!)
    const {ratings, get_avg_latest, get_count} = useRatings(gameId!) // get avg rating, # of comment

    return (
        <div>GameDetail</div>
    )
}

export default GameDetail
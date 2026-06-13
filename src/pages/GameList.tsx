import { Link } from "react-router-dom"
import { useGames } from "../hooks/useGames"
import { TeamLogos } from "../data/teamLogo"
import type { games } from "../types"

export function GameList() {
    const { games, loading, error } = useGames()

    if (loading) {
        return <div>Loading...</div>
    }

    if (error) {
        return <div>Error: {error}</div>
    }

    function format_date(iso: string) {
        const d = new Date(iso)
        const date_str = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        const time_str = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
        return { date: date_str, time: time_str }
    }

    const games_in_dates: Record<string, games[]> = {}
    for (let i = 0; i < games.length; i++) {
        const game = games[i]
        const { date } = format_date(game.scheduled_at)

        if (!games_in_dates[date]) {
            games_in_dates[date] = []
        }
        
        games_in_dates[date].push(game)
    }

    const sorted_dates = Object.keys(games_in_dates).sort(
        (a, b) => new Date(a).getTime() - new Date(b).getTime()
    )

    return (
        <div className="flex flex-col items-center justify-center max-w-[1000px]
         bg-court-panel mx-auto gap-10 rounded-lg p-4 pt-[120px]">
            {sorted_dates.map(date => (
                <div key={date} className="flex flex-col items-left justify-center gap-5 w-full">
                    <p className="text-3xl font-bold text-white">{date}</p>
                    {games_in_dates[date].map(game => (
                        <GameCard key={game.id} game={game} />
                    ))}
                </div>
            ))}
        </div>
    )
}

export function GameCard({ game }: { game: games }) {

    function get_team(full_name: string) {
        for (let i = 0; i < TeamLogos.length; i++) {
            if (TeamLogos[i].team === full_name) {
                return TeamLogos[i]
            }
        }
    }

    const d = new Date(game.scheduled_at)
    const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

    const hometeam_info = get_team(game.home_team)
    const awayteam_info = get_team(game.away_team)

    return (
        <Link to={`/scores/${game.id}`} className="w-full">
            <div className="flex items-center justify-between w-full
            bg-court-panelSoft gap-6 rounded-lg p-4 hover:bg-orange-600 transition">

                <div className="flex flex-col items-center justify-center w-20 shrink-0">
                    <p className="text-sm text-zinc-400">Time</p>
                    <p className="text-md font-bold text-white">{time}</p>
                </div>

                <div className="flex flex-col flex-1 gap-3">

                    <TeamLine city={hometeam_info!.city} image={hometeam_info!.image} name={game.home_team} score={game.home_score!} />

                    <TeamLine city={awayteam_info!.city} image={awayteam_info!.image} name={game.away_team} score={game.away_score!} />

                </div>

                <div className="flex flex-col items-center justify-center w-20 shrink-0">
                    <p className="text-sm text-zinc-400">Status</p>
                    <p className="text-xl font-bold text-white">{game.status}</p>
                </div>

            </div>
        </Link>
    )
}


export type TeamLineProps = {
    city: string
    image: string
    name: string
    score: number 
}

export function TeamLine({ city, image, name, score }: TeamLineProps) {
    return (
        
        <div className="grid grid-cols-[56px_1fr_auto] items-center gap-4">
            <img
                src={image}
                alt={name}
                className="w-14 h-14 object-contain"
            />
            <div className="min-w-0 leading-tight">
                <p className="truncate text-xs text-zinc-400">{city}</p>
                <p className="truncate text-xl text-white font-medium">{name}</p>
            </div>
            <p className="text-2xl font-light text-white">{score}</p>
        </div>
    )
}

export default GameList
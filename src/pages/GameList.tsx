import type { GameStats } from "../data/gameData"
import { mp, sortedDatesArray } from "../data/gameData"
import { Link } from "react-router-dom"

export function GameList() {
    return (
        <div className="flex flex-col items-center justify-center max-w-[1000px]
         bg-court-panel mx-auto gap-10 rounded-lg p-4 pt-[120px]">
            {sortedDatesArray.map(date => (
                <div key={date} className="flex flex-col items-left justify-center gap-5 w-full">
                    <p className="text-3xl font-bold text-white">{date}</p>
                    {mp[date].map(game => (
                        <GameCard key={game.teamHost + game.teamGuest} {...game} />
                    ))}
                </div>
            ))}
        </div>
    )
}

function GameCard(game: GameStats) {
    return (
        <Link to={`/gameList/${game.teamHost}-${game.teamGuest}-${game.date}`} className="w-full">
            <div className="flex items-center justify-between w-full
            bg-court-panelSoft gap-6 rounded-lg p-4 hover:bg-orange-500 transition">

        
                <div className="flex flex-col items-center justify-center w-20 shrink-0">
                    <p className="text-sm text-zinc-400">Time</p>
                    <p className="text-xl font-bold text-white">{game.time}</p>
                </div>

            
                <div className="flex flex-col flex-1 gap-3">
                    <TeamLine city={game.cityHost} image={game.imageHost} name={game.teamHost} score={game.scoreHost} />

        
                    <TeamLine city={game.cityGuest} image={game.imageGuest} name={game.teamGuest} score={game.scoreGuest}
                    />
                </div>
            

                <div className="flex flex-col items-center justify-center w-20 shrink-0">
                    <p className="text-sm text-zinc-400">Status</p>
                    <p className="text-xl font-bold text-white">{game.status}</p>
                </div>

            </div>
        </Link>
    )
}


type TeamLineProps = {
    city: string
    image: string
    name: string
    score: number
}

function TeamLine({ city, image, name, score }: TeamLineProps) {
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
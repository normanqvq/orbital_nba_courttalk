import {ThumbsUp, MessageCircle} from 'lucide-react';
import { useParams } from 'react-router-dom';
import { TeamsData } from '../data/teamStats';
import {useState} from 'react'
import { Link } from 'react-router-dom'
import type {GameStats} from '../data/gameData'
import { AllGamesData } from '../data/gameData';
import type {Post} from '../data/postData'
import { postData } from '../data/postData';

import { usePlayers } from '../hooks/usePlayers'
import type { players } from "../types"



type CategoryId = "players" | "games" | "posts" | "articles"

const Categories=[
    {id: "players", name: "Players"},
    {id: "games", name: "Games"},
    {id: "posts", name: "Posts"},
    {id: "articles", name: "Articles"},
] as const

export type Category = typeof Categories[number]["id"]

function CategoryTabs(
    { category, changeCategory }: { category: CategoryId; changeCategory: (id: CategoryId) => void }) {
        const baseStyle = "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold tracking-wide transition"
        const activeStyle = "bg-orange-400 text-white"
        const inactiveStyle = "text-white/40 hover:bg-white/5 hover:text-white"
    return (
        <div className="flex gap-4 mb-6 h-10">
            {Categories.map((cat) => (
                <button
                    key={cat.id}
                    onClick={() => changeCategory(cat.id)}
                    className={`${baseStyle} ${category === cat.id ? activeStyle : inactiveStyle}   
                    }`}
                >
                    {cat.name}
                </button>
            ))}
        </div>
    )


    
   
}
function PlayerList({ players}: { players: players[]}) {
  return (
      <div className="flex flex-col gap-4 max-h-full overflow-y-auto h-[800px]">
        {players.map((player)=>(
          <PlayerCard key={player.api_player_id} player={player}/>
        ))
        }
      </div>
  )
}

function PlayerCard({ player}: {player: players}){
  const avg = player.season_avg[0]
  const full_name = player.first_name + " " + player.last_name

  if (!avg) return null

  return (
      <div className="flex  gap-20 bg-court-panel rounded-lg p-4 max-h-20 hover:bg-orange-600 transition">

        <div className="flex w-60 font-bold text-white/70">

            <div className="rounded-full w-15 h-15 bg-zinc-600 flex items-center justify-center text-white font-bold">
              {player.first_name[0]}{player.last_name[0]}
            </div>

            <div className="ml-3 text-sm font-bold text-white/70">
              {full_name}
            </div>

        </div>

        <div className="w-8 text-center text-sm font-bold text-white/70">
          {player.team_name}
        </div>

        <div className="w-8 text-center text-sm font-bold text-white/70">
          {player.position ?? "-"}
        </div>

        <div className="w-8 text-center text-sm font-bold text-white/70">
          {avg.pts} PTS
        </div>

        <div className="w-8 text-center text-sm font-bold text-white/70">
          {avg.reb} REB
        </div>

        <div className="w-8 text-center text-sm font-bold text-white/70">
          {avg.ast} AST
        </div>

        <div className="w-8 text-center text-sm font-bold text-white/70">
          {avg.fg_pct !== null ? (avg.fg_pct * 100).toFixed(1) + "%" : "-"}
        </div>

        <div className="w-8 text-center text-sm font-bold text-white/70">
          {avg.ft_pct !== null ? (avg.ft_pct * 100).toFixed(1) + "%" : "-"}
        </div>
      </div>
  )
}
function GameList({ games }: { games: GameStats[] }) {
  
  return (
      <div className="flex flex-col gap-4 max-h-full overflow-y-auto h-[800px]">
        {games.map((game)=>(
          <GameCard key={game.id} game={game}/>
        ))
        }
        
      </div>
  )
}
function GameCard({ game }: { game: GameStats }) {

    

    
    

    return (
        <Link to={`/scores/${game.id}`} className="w-full">
            <div className="flex items-center justify-between w-full
            bg-court-panel gap-6 rounded-lg p-4 hover:bg-orange-600 transition">

                <div className="flex flex-col items-center justify-center w-20 shrink-0">
                    <p className="text-sm text-zinc-400">Time</p>
                    <p className="text-xl font-bold text-white">{game.time}</p>
                    <p className="text-sm text-zinc-400">{game.date}</p>
                </div>

                <div className="flex flex-col flex-1 gap-3">

                    <TeamLine city={game.cityHost} image={game.imageHost} name={game.teamHost} score={game.scoreHost} />

                    <TeamLine city={game.cityGuest} image={game.imageGuest} name={game.teamGuest} score={game.scoreGuest} />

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

function PostList({ posts }: { posts: Post[] }) {
    return (
        <div className="flex flex-col gap-4 max-h-full overflow-y-auto h-[800px]">
            {posts.map((post) => (
                <PostCard key={post.id} post={post} />
            ))}
        </div>
    )
}

function PostCard({ post }: { post: Post }) {
    return (
        <Link to={`/forum/${post.id}`} className="w-full">
            <div className="flex flex-col gap-2 bg-court-panel rounded-lg p-4 hover:bg-orange-600 transition">
                <h3 className="text-lg font-bold text-white">{post.title}</h3>
                <p className="text-sm text-zinc-400 line-clamp-2">{post.excerpt}</p>
                <div className="flex items-center gap-6 mt-2">
                    <div className="flex items-center gap-1 text-sm text-zinc-400">
                        <ThumbsUp className="w-4 h-4" />
                        {post.likes}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-zinc-400">
                        <MessageCircle className="w-4 h-4" />
                        {post.comments}
                    </div>
                </div>
            </div>
        </Link>
    )
}





export default function TeamHomePage(){
    const { teamAbbr } = useParams()
    const [category, setCategory] = useState<CategoryId>("players")
    const { players } = usePlayers({ team_abbr: teamAbbr })

    const teamData = TeamsData.find(team => team.abbr === teamAbbr)
    if (!teamData) {
        return <div className="min-h-screen flex items-center justify-center">
            <p className="text-2xl text-white">Team not found</p>
        </div>
    }

    const teamName = teamData.name
   


    return(
        <div className="min-h-screen p-8 gap-4 flex flex-col">
            <div className="flex items-center gap-6  w-full h-100" style={{ backgroundColor: teamData.backgroundColor }}>
                <img src={teamData.image} alt={teamName} className="w-50 h-50 object-contain" />
                <div>
                    <h1 className="text-3xl font-bold text-white">{teamName}</h1>
                    <p className="text-sm text-zinc-400">{teamData.conference} Conference</p>
                </div>

                <div className=" rounded-lg p-6 ">
                <h2 className="text-xl font-semibold text-white mb-4">Team Stats</h2>
                <p className="text-sm text-zinc-400">Ranking: {teamData.ranking}</p>
                <p className="text-sm text-zinc-400">Wins: {teamData.wins}</p>
                <p className="text-sm text-zinc-400">Losses: {teamData.losses}</p>
                <p className="text-sm text-zinc-400">Recent Performance: {teamData.recent}</p>
                </div>

                <div className=" rounded-lg p-6 ">
                <Link to={`/chat/${teamData.abbr}`}>
                    <button className="bg-orange-400 text-white px-4 py-2 rounded-lg hover:bg-orange-500 transition">
                        Join Team Chat
                    </button>
                </Link>
                <p className="text-sm text-zinc-400 mt-2">Chat with fellow fans about {teamName}!</p>
                </div>
            </div>

            

            <div className="bg-court-panelSoft rounded-lg p-6 w-full h-full">
                <CategoryTabs category={category} changeCategory={setCategory} />
                
                


            
            </div>

            <div className="bg-court-panelSoft rounded-lg p-6  w-full h-full">
            
                
                {category === "players" && <PlayerList players={players} />}

                {category === "games" && <GameList games={AllGamesData} />}

                {category === "posts" && <PostList posts={postData} />}
            </div>
        </div>
    
    )
}
import {ThumbsUp, MessageCircle} from 'lucide-react';
import { useParams } from 'react-router-dom';
import { TeamsData } from '../data/teamStats';
import { TeamLogos } from '../data/teamLogo';
import {useState} from 'react'
import { Link } from 'react-router-dom'
import { usePlayers } from '../hooks/usePlayers'
import { useGames } from '../hooks/useGames'
import { usePosts } from '../hooks/usePosts'
import { useArticles } from '../hooks/useArticles'
import { useTeam } from '../hooks/useTeam'
import type { players, games, posts, articles } from "../types"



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
        <div className="flex gap-20 px-4 text-xs font-bold text-white/40 uppercase tracking-widest">
          <div className="w-60">Player</div>
          <div className="w-8 text-center">Team</div>
          <div className="w-8 text-center">Pos</div>
          <div className="w-8 text-center">PTS</div>
          <div className="w-8 text-center">REB</div>
          <div className="w-8 text-center">AST</div>
          <div className="w-8 text-center">FG%</div>
          <div className="w-8 text-center">FT%</div>
        </div>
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
function GameList({ games }: { games: games[] }) {
  
  return (
      <div className="flex flex-col gap-4 max-h-full overflow-y-auto h-[800px]">
        {games.map((game)=>(
          <GameCard key={game.id} game={game}/>
        ))
        }
        
      </div>
  )
}
function GameCard({ game }: { game: games }) {
    // team logo using full name
    const home_logo = TeamLogos.find(t => t.team === game.home_team)
    const away_logo = TeamLogos.find(t => t.team === game.away_team)

    let home_city = game.home_team
    let home_img = ""
    let away_city = game.away_team
    let away_img = ""

    if (home_logo){
        home_city = home_logo.city
        home_img = home_logo.image
    }

    if (away_logo){
        away_city = away_logo.city
        away_img = away_logo.image
    }

    // change db time into date and time text
    const dt = new Date(game.scheduled_at)
    const date_str = dt.toLocaleDateString()
    const time_str = dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

    

    
    

    return (
        <Link to={`/scores/${game.id}`} className="w-full">
            <div className="flex items-center justify-between w-full
            bg-court-panel gap-6 rounded-lg p-4 hover:bg-orange-600 transition">

                <div className="flex flex-col items-center justify-center w-20 shrink-0">
                    <p className="text-sm text-zinc-400">Time</p>
                    <p className="text-xl font-bold text-white">{time_str}</p>
                    <p className="text-sm text-zinc-400">{date_str}</p>
                </div>

                <div className="flex flex-col flex-1 gap-3">
                    <TeamLine city={home_city} image={home_img} name={game.home_team} score={game.home_score} />
                    <TeamLine city={away_city} image={away_img} name={game.away_team} score={game.away_score} />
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
    score: number | null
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
            <p className="text-2xl font-light text-white">{score ?? "-"}</p>
        </div>
    )
}

function PostList({ posts }: { posts: posts[] }) {
    return (
        <div className="flex flex-col gap-4 max-h-full overflow-y-auto h-[800px]">
            {posts.map((post) => (
                <PostCard key={post.id} post={post} />
            ))}
        </div>
    )
}

function PostCard({ post }: { post: posts }) {
    return (
        <Link to={`/forum/${post.id}`} className="w-full">
            <div className="flex flex-col gap-2 bg-court-panel rounded-lg p-4 hover:bg-orange-600 transition">
                <h3 className="text-lg font-bold text-white">{post.title}</h3>
                <p className="text-sm text-zinc-400 line-clamp-2">{post.body}</p>
                <div className="flex items-center gap-6 mt-2">
                    <div className="flex items-center gap-1 text-sm text-zinc-400">
                        <ThumbsUp className="w-4 h-4" />
                        {post.num_of_likes}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-zinc-400">
                        <MessageCircle className="w-4 h-4" />
                        {post.num_of_comments}
                    </div>
                </div>
            </div>
        </Link>
    )
}

function ArticleList({ articles }: { articles: articles[] }) {
    return (
        <div className="flex flex-col gap-4 max-h-full overflow-y-auto h-[800px]">
            {articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
            ))}
        </div>
    )
}

function ArticleCard({ article }: { article: articles }) {
    return (
        <Link to={`/articles/${article.id}`} className="w-full">
            <div className="flex flex-col gap-2 bg-court-panel rounded-lg p-4 hover:bg-orange-600 transition">
                <h3 className="text-lg font-bold text-white">{article.title}</h3>
                <p className="text-sm text-zinc-400 line-clamp-2">{article.body}</p>
                <div className="flex items-center gap-6 mt-2">
                    <div className="flex items-center gap-1 text-sm text-zinc-400">
                        <ThumbsUp className="w-4 h-4" />
                        {article.num_of_likes}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-zinc-400">
                        <MessageCircle className="w-4 h-4" />
                        {article.num_of_comments}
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
    const { games } = useGames({ team: teamData?.name })
    const { teams: team_seasons } = useTeam({ team_abbr: teamAbbr })
    const { posts } = usePosts({ team_tag: teamAbbr })
    const { articles } = useArticles({ team_tag: teamAbbr })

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
                {team_seasons.sort((a, b) => a.season - b.season).map((s) => (
                    <p key={s.season} className="text-sm text-zinc-400">
                        Season {s.season}-{(s.season + 1).toString().slice(2)}: {s.wins}W {s.losses}L (Rank #{s.conference_rank})
                    </p>
                ))}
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

                {category === "games" && <GameList games={games} />}

                {category === "posts" && <PostList posts={posts} />}

                {category === "articles" && <ArticleList articles={articles} />}
            </div>
        </div>
    
    )
}
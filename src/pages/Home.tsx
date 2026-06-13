import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useGames } from "../hooks/useGames"
import { TeamLogos } from "../data/teamLogo"
import type { games } from "../types"
import {ChevronLeft, ChevronRight} from "lucide-react"

import { usePosts } from "../hooks/usePosts"
import { useAuth } from '../hooks/useAuth'






function Home() {
   
  return (
    <main className="min-h-295 bg-court-black pt-[100px]">
      
      <section className="mx-auto w-full flex   justify-center gap-10">
      <div className="w-[1000px] max-h-[600px]">
        <Hero />

      </div>
      <div className=" gap-4 flex-col items-center justify-start hidden lg:flex">
        <TrendingPanel />
        <HomeTeamPage />
      </div>
      </section>
      <section className="w-full bg-court-panel mt-10 py-5">
        <div className="mx-auto max-w-[1532px] flex items-center justify-between px-6">
          <h2 className="text-3xl font-bold text-white">Games</h2>
          <Link to="/GameList" className="text-white hover:text-orange-400 hover:bg-white/5 font-bold inline-flex items-center gap-2">
            View All
          </Link>
        </div>
        <GameScroll />
      </section>
        
    </main>
  )
}

function Hero() {
  const { posts, loading, error } = usePosts()
  const [postIdx, setPostIdx] = useState(0)

  if (loading) {
    return <main className="min-h-screen bg-black pt-[120px] px-6 text-white">Loading...</main>
  }
  
  if (error) {
    return <main className="min-h-screen bg-black pt-[120px] px-6 text-red-400">Error: {error}</main>
  }

  const sorted_posts = [...posts].sort((a, b) => 
    new Date(b.created_time).getTime() - new Date(a.created_time).getTime())

  const shown_posts = sorted_posts.slice(0, 3)

  if (shown_posts.length === 0) {
    return <main className="min-h-screen bg-black pt-[120px] px-6 text-white">No posts yet.</main>
  }

  const current_post = shown_posts[postIdx]
  
  

  return (
    
    <section className="relative overflow-hidden rounded-b-[48px] bg-linear-to-r
     from-court-panelSoft via-court-panel to-court-panelSoft lg:rounded-[48px]">
      <div className="grid h-[400px] grid-cols-1 lg:grid-cols-[36%_64%]">
        
          
        <div className="relative z-10 flex flex-col justify-center px-7 py-10 sm:px-10 lg:px-7">
          <div className="mb-4 flex items-center gap-3 text-md text-orange-400">
            Hot Topic

          </div>

          <h1 className="max-w-[550px] font-display text-xl font-bold leading-[1.1] text-white">
            {current_post.title}
          </h1>
          <p className="mt-6 max-w-[460px] text-md leading-tight text-zinc-400">
            {current_post.body.length > 150 ? current_post.body.slice(0, 150) + '...' : current_post.body}
          </p>
          <Link to={`/forum/${current_post.id}`} 
             className="rounded-[10px] mt-10 w-fit bg-court-blue px-3 py-4 text-xl font-bold inline-flex items-center gap-2
              text-white transition hover:bg-blue-800" type="button">
              Join Discussion
            
          </Link>
        </div>

        <div className="relative max-h-[200px] overflow-hidden rounded-t-[42px] lg:min-h-full lg:rounded-l-[20px] lg:rounded-r-[42px]">
          <img src={current_post.image_url} alt={current_post.title} className="h-full w-full object-cover" />
        </div>
       </div>

      <button
        type="button"
        onClick={() => setPostIdx((postIdx + 1) % shown_posts.length)}
        disabled={shown_posts.length <= 1}
        className="right-4 top-1/2 absolute z-20 -translate-y-1/2 rounded-full bg-court-blue/20 p-3 text-white transition hover:bg-blue-800">
        <ChevronRight className="h-5 w-5" />
        
      </button>
      <button
        type="button"
        onClick={() => setPostIdx((postIdx - 1 + shown_posts.length) % shown_posts.length)}
        disabled={shown_posts.length <= 1}
        className="left-4 top-1/2 absolute z-20 -translate-y-1/2 rounded-full bg-court-blue/20 p-3 text-white transition hover:bg-blue-800">
        <ChevronLeft className="h-5 w-5" />
      </button>
    </section>
  )
}



 
export function GameScroll() {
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
        (a, b) => new Date(b).getTime() - new Date(a).getTime()
    )

    return (
        <div className="grid grid-flow-col auto-cols gap-10 overflow-x-auto px-6 py-4">
            {sorted_dates.map(date => (
                games_in_dates[date].length > 0 && (
                    <div key={date} className="flex flex-col items-left gap-5 w-full">
                        <p className="text-3xl font-bold text-white">{date}</p>
                        
                        <section className="flex gap-5 w-full">
                        {games_in_dates[date].map(game => (
                            <GameCard key={game.id} game={game} />
                        ))}
                        </section>
                    </div>
                )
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

export function TeamLine({  image, name, score }: TeamLineProps) {
    return (
        
        <div className="grid grid-cols-[56px_1fr_auto] items-center gap-4">
            <img
                src={image}
                alt={name}
                className="w-14 h-14 object-contain"
            />
            
            <p className="text-2xl font-light text-white">{score}</p>
        </div>
    )
}
function TrendingPanel() {
  return (
    <div className="bg-court-panelSoft rounded-lg p-4 w-[350px]">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white/70">
        <span className="h-2 w-2 rounded-full bg-orange-400 animate-pulse" />
        Trending Topics
      </h3>
      <div className="flex flex-col gap-2.5">
        {trendingTopics.map(({ tag, count }) => (
          <div key={tag} className="flex items-center justify-between">
            <span className="text-sm font-semibold text-orange-400 hover:text-orange-300 cursor-pointer transition-colors">
              {tag}
            </span>
            <span className="text-xs text-white/40">{count.toLocaleString()} posts</span>
          </div>
        ))}
      </div>
    </div>
  )
}
const trendingTopics = [
  { tag: "#PlayoffRace",   count: 100},
  { tag: "#NBAFinals", count: 100},
  { tag: "#MVP2026",       count: 100},
  { tag: "#KD is goat",  count: 1000},
]

function HomeTeamPage() {
  const { user, loading, error } = useAuth()

    if (loading) {
        return <div>Loading...</div>
    }

    if (error) {
        return <div>Error: {error}</div>
    }
    if (!user) {
        return (
            <div className="bg-court-panelSoft rounded-lg p-4 flex flex-col items-center gap-4 w-[350px]">
                <p className="text-sm font-bold text-white/70">Join the community to follow your favorite teams!</p>
                <Link to="/login" className="rounded-[10px] w-fit bg-court-blue px-3 py-4 text-xl font-bold inline-flex items-center gap-2
              text-white transition hover:bg-blue-800" type="button">
              Log In
            
          </Link>
            </div>
        )
    }

    return (
        <div className="bg-court-panelSoft rounded-lg p-4 flex flex-col items-center gap-4 w-[350px]">
            <p className="text-sm font-bold text-white/70">Welcome back, {user.email}!</p>
            <Link to="/teams" className="rounded-[10px] w-fit bg-court-blue px-3 py-4 text-xl font-bold inline-flex items-center gap-2
              text-white transition hover:bg-blue-800" type="button">
              View Your Home Team

              
            
          </Link>
        </div>
    )

}

export default Home

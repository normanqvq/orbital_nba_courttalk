"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { PenSquare, TrendingUp, Filter, Clock, MessageCircle, Eye, ThumbsUp, Pin } from "lucide-react"
import { Link } from "react-router-dom"


import type { posts } from "../types"
import { usePosts } from "../hooks/usePosts"




type SortOption = "hot" | "new" | "most-liked"

type CategoryId = "home-team" | "all" | "hot-matches" | "hot-events" | "off-court"
const home_team = "PHI" 
const Categories = [
  {
    id: "home-team",
    label: "Home Team Forum",
    subtitle: "Team discussions",
    bg: "url('https://cdn.nba.com/logos/nba/1610612755/primary/L/logo.svg') no-repeat center/contain",
  },

  {
    id: "all",
    label: "All Talks",
    subtitle: "View everything",
    bg: "linear-gradient(135deg,#2563eb,#3b82f6)",
  },

  {
    id: "hot-matches",
    label: "Hot Matches",
    subtitle: "Live game threads",
    bg: "linear-gradient(135deg,#dc2626,#b91c1c)",
  },

  {
    id: "hot-events",
    label: "Hot Events",
    subtitle: "Breaking news",
    bg: "linear-gradient(135deg,#f59e0b,#d97706)",
  },

  {
    id: "off-court",
    label: "Off-Court Talks",
    subtitle: "Latest updates",
    bg: "linear-gradient(135deg,#059669,#047857)",
  },
] as const

const sortMethods: { value: SortOption; label: string }[] = [
  { value: "hot", label: "Hot" },
  { value: "new", label: "New" },
  { value: "most-liked", label: "Most Liked" },
]

const trendingTopics = [
  { tag: "#PlayoffRace",   count: 100},
  { tag: "#NBAFinals", count: 100},
  { tag: "#MVP2026",       count: 100},
  { tag: "#KD is goat",  count: 1000},
]




const baseStyle    = "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium tracking-wide transition"
const activeStyle  = "bg-white/10 text-orange-400 ring-1 ring-white/20"
const inactiveStyle = "text-white/40 hover:bg-white/5 hover:text-white/70"






function CategoryCards({ category, changeCategory }: { category: CategoryId; changeCategory: (id: CategoryId) => void }) {
  return (
    <div className="grid grid-cols-5 gap-4 mb-8">
      
      
      {Categories.map(({ id, label, subtitle, bg }) => {
        const isActive = category === id
        return (
          <button
            key={id}
            type="button"
            onClick={() => changeCategory(id)}
            className="relative overflow-hidden rounded-lg p-5 text-left transition-all duration-200 hover:scale-[1.03] active:scale-[0.98]"
            
            style={
              label === "Home Team Forum"
                ? {
                    backgroundColor: "#fff",
                    backgroundImage: "url('https://cdn.nba.com/logos/nba/1610612755/primary/L/logo.svg')",
                    backgroundRepeat: "no-repeat",
                    backgroundSize: "42%",
                    backgroundPosition: "left 18px center",
                    
                    
                    outline: isActive
                      ? "2px solid rgba(255,255,255,0.5)"
                      : "2px solid transparent",
                    outlineOffset: "2px",
                    }
                : {
                    background: bg,

                    outline: isActive
                      ? "2px solid rgba(255,255,255,0.5)"
                      : "2px solid transparent",

                    outlineOffset: "2px",
                  }
            }
          >

            <div className="relative z-10">
              <p
                className={`mt-3 text-sm font-bold leading-snug ${
                  label === "Home Team Forum"
                    ? "text-black"
                    : "text-white/80"
                }`}
              >
                {label}
              </p>
              <p className={`text-xs mt-0.5 ${label === "Home Team Forum" ? "text-black" : "text-white/70"}`}>
                {subtitle}
              </p>
            </div>
          </button>
        )
      })}
    </div>
  )
}



function PostCard({ post }: { post: posts }) {
  return (
    <Link to={`/forum/${post.id}`}>
      <div className="flex gap-4 bg-court-panelSoft rounded-lg p-4 hover:bg-white/5 transition-colors">

        <div
          className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-black text-white"
          style={{ background: post.avatar_color }}
        >
          {post.author_initials}
        </div>

        
        <img
          src={post.image_url}
          alt={post.title}
          className="h-20 w-20 rounded-lg object-cover shrink-0"
        />

        <div className="min-w-0 flex-1">

          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <span className={`${baseStyle} py-0.5 px-2 text-[10px] rounded-full text-white/60 ${activeStyle}`}>
              {"post"}
            </span>
            
          
            {post.is_hot && (
              <span className={`${baseStyle} py-0.5 px-2 text-[10px] rounded-full text-orange-400 ${activeStyle}`}>
                <TrendingUp className="h-2.5 w-2.5" /> Hot Discussion
              </span>
            )}
            {post.is_pinned && (
              <span className={`${baseStyle} py-0.5 px-2 text-[10px] rounded-full text-white/60 ${activeStyle}`}>
                <Pin className="h-2.5 w-2.5" /> Pinned
              </span>
            )}
          </div>

          <h3 className="mb-1 text-sm font-bold text-white/70 leading-snug line-clamp-1">
            {post.title}
          </h3>

          <p className="mb-3 text-xs text-white/40 leading-relaxed line-clamp-2">
            {post.body}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-white/40">
            <span className="font-semibold text-white/70">{post.author_name}</span>
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {post.created_time}</span>
            <span className="flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5" /> {post.num_of_comments}</span>
            <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {post.num_of_views}</span>
            <span className="flex items-center gap-1"><ThumbsUp className="h-3.5 w-3.5" /> {post.num_of_likes}</span>
          </div>

        </div>
      </div>
    </Link>
  )
}

function PostList({ posts , category, sort }: { posts: posts[]; category: CategoryId ; sort: SortOption }) {
  const visiblePosts = posts.filter(post => {
    if (category === "all") return true
    if(category === "home-team"){
      return post.team_tags?.includes(home_team) ?? false
    }
    return post.topics?.includes(category) ?? false
  })

  const sortedPosts = [...visiblePosts].sort((a, b) => {

    if (sort === "hot") {
      if(a.is_hot === b.is_hot){
        return (b.num_of_likes + b.num_of_comments) - (a.num_of_likes + a.num_of_comments)
      }
      return (b.is_hot ? 1 : 0) - (a.is_hot ? 1 : 0)
    } else if (sort === "new") {
      return new Date(b.created_time).getTime() - new Date(a.created_time).getTime()
    } else if (sort === "most-liked") {
      return b.num_of_likes - a.num_of_likes
    }
    return 0
  })
  return (

    <div className="flex flex-col gap-1 h-[800px] overflow-y-auto">
      
      {sortedPosts.map(post => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  )
}



function TrendingPanel() {
  return (
    <div className="bg-court-panelSoft rounded-lg p-4">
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



function ForumPage() {

  const { posts, loading, error } = usePosts()
  const navi = useNavigate()
  const [category, setCategory] = useState<CategoryId>("all")
  const [sort, setSort] = useState<SortOption>("hot")

  const [contentFilter, setContentFilter] = useState<"post" | "article" | "both">("both")
  
  if (loading) {
    return <main className="min-h-screen bg-black pt-[120px] px-6 text-white">Loading...</main>
  }
  
  if (error) {
    return <main className="min-h-screen bg-black pt-[120px] px-6 text-red-400">Error: {error}</main>
  }




  function format_date(iso: string) {
        const d = new Date(iso)
        const date_str = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        const time_str = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
        return { date: date_str, time: time_str }
    }

    const posts_in_dates: Record<string, posts[]> = {}
    for (let i = 0; i < posts.length; i++) {
        const post = posts[i]
        const { date } = format_date(post.created_time)

        if (!posts_in_dates[date]) {
            posts_in_dates[date] = []
        }
        
        posts_in_dates[date].push(post)
    }

  return (
    <main className="min-h-[295px] bg-black pt-[100px]">
      <section className="mx-auto max-w-[1532px]">
        <section className="relative rounded-b-[10px] bg-gradient-to-r from-court-panelSoft via-court-panel to-court-panelSoft lg:rounded-[10px]">
          <div className="min-h-screen p-6 lg:p-8">


            <div className="mb-8 flex items-start justify-between">
              <div>
                <h1 className="text-4xl font-bold font-serif text-white tracking-tight">Court Talk</h1>
                <p className="mt-1 text-sm text-white/40">Join the conversation with fellow basketball fans</p>
              </div>
              <button
                type="button"
                onClick={() => navi("/forum/new")}
                className={`${baseStyle} bg-orange-500 text-white hover:bg-orange-400 active:scale-95`}
              >
                <PenSquare className="h-4 w-4" />
                Create New Post
              </button>
            </div>


            <CategoryCards category={category} changeCategory={setCategory} />

            <div className="mb-6 h-px bg-white/10" />

            


            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_280px]">

              <div>


                <div className="mb-3 flex items-center gap-2">
                        <div className="flex items-center gap-1.5 text-xs text-white/40">
                          <Filter className="h-3.5 w-3.5" />
                          Sort by:
                        </div>
                        {sortMethods.map(({ value, label }) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setSort(value)}
                            className={`${baseStyle} ${sort === value ? activeStyle : inactiveStyle}`}
                          >
                            {label}
                          </button>
                        ))}

                        <select
                          value={contentFilter}
                          onChange={(e) => setContentFilter(e.target.value as "post" | "article" | "both")}
                          className="rounded-lg bg-white/10 px-3 py-2 text-sm text-white border border-white/10 outline-none"
  
                        >
                          <option value="both">All Content</option>
                          <option value="post">Posts Only</option>
                          <option value="article">Articles Only</option>

                        </select>
                  <span className="ml-auto text-xs text-white/40">{posts.length} posts</span>
                </div>

                <PostList posts={posts} category={category} sort={sort} />
              </div>

        
              <div className="flex flex-col gap-3">
              
                <TrendingPanel />
              </div>

            </div>
          </div>
        </section>
      </section>
    </main>
  )
}

export default ForumPage

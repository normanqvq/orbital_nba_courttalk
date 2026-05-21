import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import logo from '../assets/courttalk-icon.svg'
import {
  Bell,
  Trophy,
  House,
  MessageSquare,
  Search,
  Tv,
  UsersRound,
} from 'lucide-react'

const nav_items = [
  { label: 'Home', to: '/', Icon: House },
  { label: 'GameList', to: '/gameList', Icon: Tv },
  { label: 'Teams', to: '/teams', Icon: Trophy },
  { label: 'Players', to: '/players', Icon: UsersRound },
  { label: 'Forum', to: '/forum', Icon: MessageSquare },
]

function Navbar() {
  const { user } = useAuth()
  const location = useLocation()

  // highlight current page in orange
  const nav_links = []
  for (let i = 0; i < nav_items.length; i++) {
    const item = nav_items[i]
    const Icon = item.Icon
    const is_active = location.pathname === item.to

    // push items into top bar
    nav_links.push(
      <Link
        className = {is_active
          ? "group flex shrink-0 items-center gap-1.5 text-[15px] text-orange-400 rounded-lg bg-orange-900/30 px-3 py-2 border-b-2 border-orange-400 transition"
          : "group flex shrink-0 items-center gap-1.5 text-[15px] text-zinc-500 rounded-lg px-3 py-2 border-b-2 border-transparent transition hover:text-white"
        }
        key = {item.label}
        to = {item.to}
      >
        <Icon className = {is_active
          ? "h-6 w-6 text-orange-400 transition"
          : "h-6 w-6 text-zinc-300 transition group-hover:text-white"
        } strokeWidth = {2} />
        <span className = "hidden sm:inline">{item.label}</span>
      </Link>
    )
  }

  return (
    <header className = "fixed inset-x-0 top-0 z-50 bg-black/95 backdrop-blur">
      <nav className = "scrollbar-none mx-auto flex h-[100px] max-w-[1540px] items-center gap-5 overflow-x-auto px-4 sm:px-8 lg:px-12">

        <Link to = "/" className = "flex shrink-0 items-center gap-2">
          <img src = {logo} alt = "CourtTalk" className = "w-8 h-8" />
          <span className = "text-white text-lg font-bold hidden sm:inline">
            NBA <span className = "text-orange-400">CourtTalk</span>
          </span>
        </Link>

        {/* nav links in center */}
        <div className = "flex flex-1 items-center justify-center gap-5 md:gap-8">
          {nav_links}
        </div>

        
        <div className = "flex h-8 w-[170px] shrink-0 items-center gap-2 rounded-full bg-zinc-500/80 px-3 text-sm text-zinc-200 sm:w-[260px]">
          <Search className = "h-5 w-5 shrink-0" strokeWidth = {2} />
          <input
            className = "min-w-0 flex-1 bg-transparent text-white placeholder:text-zinc-200 outline-none"
            placeholder = "Search players, teams..."
            type = "search"
          />
        </div>

        <button
          className = "shrink-0 rounded-full p-2 text-zinc-200 transition hover:bg-white/10"
          type = "button"
        >
          <Bell className = "h-11 w-11" strokeWidth = {2} />
        </button>

        {/* orange button: Log In when not logged in, Profile when logged in */}
        {user ? (
          <Link
            className = "shrink-0 rounded-[30px] bg-court-orange px-6 py-2.5 text-base font-medium text-white transition hover:bg-orange-600 hover:ring-4 hover:ring-orange-400/50 focus:outline-none focus:ring-4 focus:ring-orange-300/30"
            to = "/profile"
          >
            Profile
          </Link>
        ) : (
          <Link
            className = "shrink-0 rounded-[30px] bg-court-orange px-6 py-2.5 text-base font-medium text-white transition hover:bg-orange-600 hover:ring-4 hover:ring-orange-400/50 focus:outline-none focus:ring-4 focus:ring-orange-300/30"
            to = "/login"
          >
            Log In
          </Link>
        )}
      </nav>
    </header>
  )
}

export default Navbar

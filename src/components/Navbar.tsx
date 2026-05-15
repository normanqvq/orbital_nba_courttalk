import { Link } from 'react-router-dom'
import {
  Bell,
  Trophy,
  House,
  MessageSquare,
  Search,
  Tv,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'

const navItems = [
  { label: 'Home', to: '/', icon: House },
  { label: 'Scores', to: '/#scores', icon: Tv },
  { label: 'Teams', to: '/#teams', icon: Trophy },
  { label: 'Players', to: '/#players', icon: UsersRound },
  { label: 'Forum', to: '/#forum', icon: MessageSquare },
] satisfies { label: string; to: string; icon: LucideIcon }[]

function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-black/95 backdrop-blur">
      <nav className="scrollbar-none mx-auto flex h-[98px] max-w-[1532px] items-center gap-5 overflow-x-auto px-4 sm:px-8 lg:px-12">
        <div className="flex flex-1 items-center justify-center gap-5 md:gap-8">
          {navItems.map(({ label, to, icon: Icon }) => (
            <Link
              className="group flex shrink-0 items-center gap-1.5 text-[15px] text-zinc-500 transition hover:text-white"
              key={label}
              to={to}
            >
              <Icon className="h-6 w-6 text-zinc-300 transition group-hover:text-white" strokeWidth={1.9} />
              <span className="hidden sm:inline">{label}</span>
            </Link>
          ))}
        </div>

        <div className="flex h-8 w-[170px] shrink-0 items-center gap-2 rounded-full bg-zinc-500/80 px-3 text-sm text-zinc-200 sm:w-[260px]">
          <Search className="h-5 w-5 shrink-0" strokeWidth={1.9} />
          <input
            className="min-w-0 flex-1 bg-transparent text-white placeholder:text-zinc-200 outline-none"
            placeholder="Search"
            type="search"
          />
        </div>

        <button
          className="shrink-0 rounded-full p-2 text-zinc-200 transition hover:bg-white/10"
          type="button"
        >
          <Bell className="h-11 w-11" strokeWidth={1.9} />
        </button>

        <Link
          className="shrink-0 rounded-[30px] bg-court-orange px-6 py-3 text-xl font-medium text-white transition hover:bg-orange-400 focus:outline-none focus:ring-4 focus:ring-orange-300/30 sm:px-8 sm:text-3xl"
          to="/login"
        >
          Log In
        </Link>
      </nav>
    </header>
  )
}

export default Navbar

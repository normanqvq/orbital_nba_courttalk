"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { Link } from 'react-router-dom'




import { useTeam } from '../hooks/useTeam'
import { TeamLogos } from '../data/teamLogo'
import type { teams } from '../types'


const METHODS = [

  {value: "Eastern", label: "East Conference"   },
  {value: "Western", label: "Western Conference"   },


] as const

const seasons = [2025, 2024, 2023, 2022, 2021] as const

type Method = typeof METHODS[number]["value"]

const baseStyle = "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold tracking-wide transition"
const activeStyle = "bg-white/10 text-orange-400 ring-1 ring-white/20"
const inactiveStyle = "text-white/40 hover:bg-white/5 hover:text-white/70"

function TeamsPage() {
  const [method, setMethod] = useState<Method>("Eastern")
  const [season, setSeason] = useState(2025)

  let conf = "East"
  if (method === "Western") {
    conf = "West"
  }

  const { teams } = useTeam({ conference: conf, season: season })

  return (
    <main className="min-h-[295px] bg-court-black pt-[100px]">
      <section className="mx-auto max-w-[1532px]">
        <section className="relative rounded-b-[10px] bg-gradient-to-r from-court-panelSoft via-court-panel to-court-panelSoft lg:rounded-[10px]">
          <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[20%_80%]">

            {/* lhs sidebar */}
            <div className="min-h-screen border-r border-orange-400 bg-black/10 lg:min-h-full">
              <div className="p-1">
                <SelectionMethodBar method={method} changeState={setMethod} />
                <div className="border-t border-white/10" />
                <p className="px-3 py-2.5 text-sm font-semibold tracking-wide text-white/40">Seasons</p>
                <SeasonSelect season={season} changeSeason={setSeason} />
              </div>
            </div>

            {/* right hand side content */}
            <div className="flex flex-col min-h-screen bg-black/10 lg:min-h-full">

              
              <div className="relative top-0 w-full border-b border-gray-700 bg-black/10 px-4 py-3">
                <SearchBar />
              </div>

              
              <div className=" p-4">
                <TeamList teams={teams} />
              </div>

          </div>

          </div>
        </section>
      </section>
    </main>
  )
}

function SelectionMethodBar({ method, changeState }: { method: Method, changeState: (n: Method) => void }) {
  return (
    <nav className="flex flex-col gap-3">
      {METHODS.map(({ value, label }) => {
        const isActive: boolean = method === value
        return (
          <button
            key={value}
            className={`${baseStyle} ${isActive ? activeStyle : inactiveStyle}`}
            onClick={() => changeState(value)}
            type="button"
          >
            {label}
          </button>
        )
      })}
    </nav>
  )
}

function SearchBar() {
  return (
    <div className="flex h-8 w-[260px] items-center gap-2 rounded-full bg-zinc-500/80 px-3 text-sm text-zinc-200">
      <Search className="h-5 w-5 shrink-0" strokeWidth={2} />
      <input
        className="min-w-0 flex-1 bg-transparent text-white placeholder:text-zinc-200 outline-none"
        placeholder="Search teams"
        type="search"
      />
    </div>
  )
}



      






function SeasonSelect({ season, changeSeason }: { season: number, changeSeason: (s: number) => void }) {
  const options = []
  for (let i = 0; i < seasons.length; i++) {
    const s = seasons[i]
    const is_active = season === s
    options.push(
      <button
        key={s}
        className={`${baseStyle} ${is_active ? activeStyle : inactiveStyle}`}
        onClick={() => changeSeason(s)}
        type="button"
      >
        {s}-{s + 1}
      </button>
    )
  }
  return (
    <nav className="flex flex-col gap-3">
      {options}
    </nav>
  )
}

function TeamList({ teams }: { teams: teams[] }) {
  return (
      <div className="flex flex-col gap-1 max-h-full overflow-y-auto h-[800px]">
        {teams.map((team) => (
          <TeamCard key={team.team_abbr} team={team} />
        ))}
      </div>
    

  )

}





function TeamCard({team}: {team: teams}) {
  const logo = TeamLogos.find(t => t.abbr === team.team_abbr)

  return (
    <Link to={`/team/${team.team_abbr}`} >
    <div className="flex  gap-30 bg-court-panelSoft rounded-lg p-4 max-h-20 hover:bg-orange-600 hover:text-black transition">

        <div className="flex w-60 font-bold text-white/70">

            <div className="w-8 text-center text-sm font-bold text-white/70">
              {team.conference_rank}
            </div>

            <img className="rounded-full w-15 h-15 object-cover" src={logo?.image ?? ""} />

            <div className="w-8 text-center text-sm font-bold text-white/70">
              {team.team_name}
            </div>

        </div>

        <div className="w-20 text-center text-sm font-bold text-white/70">
          {team.wins}
          {team.wins === 1 ? " win" : " wins"}
        </div>

        <div className="w-20 text-center text-sm font-bold text-white/70">
          {team.losses}
          {team.losses === 1 ? " loss" : " losses"}
        </div>

      </div>
    </Link>

  )
}
export default TeamsPage

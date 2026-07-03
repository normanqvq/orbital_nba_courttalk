"use client"

import { useState } from "react"
import { Search } from "lucide-react"

import { usePlayers } from "../hooks/usePlayers"
import { sortPlayers } from "../lib/sortPlayers"
import type { Method } from "../lib/sortPlayers"
import type { players } from "../types"

const METHODS = [
  { value: "scores",   label: "Scores"      },
  { value: "rebounds", label: "Rebounds"    },
  { value: "assists",  label: "Assists"     },
  { value: "FGP",       label: "Field Goals Percentage" },
  { value: "FTP",       label: "Free Throws Percentage" },
  { value: "name",     label: "Name"        },

] as const

const baseStyle = "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold tracking-wide transition"
const activeStyle = "bg-white/10 text-orange-400 ring-1 ring-white/20"
const inactiveStyle = "text-white/40 hover:bg-white/5 hover:text-white/70"

const seasonss = [2025, 2024, 2023, 2022, 2021] as const

function Players() {
  const [method, setMethod] = useState<Method>("scores")
  const [season, setSeason] = useState(2025)
  const { players, loading, error } = usePlayers({ season })

  return (
    <main className="min-h-[295px] bg-court-black pt-[100px]">
      <section className="mx-auto max-w-[1532px]">
        <section className="relative rounded-b-[10px] bg-gradient-to-r from-court-panelSoft via-court-panel to-court-panelSoft lg:rounded-[10px]">
          <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[20%_80%]">

            {/* lhs sidebar */}
            <div className="min-h-screen border-r border-orange-400 bg-black/10 lg:min-h-full">
              <div className="flex flex-col gap-3 p-1">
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
                {loading && <p className="text-gray-400">Loading players...</p>}
                {error && <p className="text-red-400">{error}</p>}
                {!loading && !error && <PlayerList players={players} method={method} />}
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
        placeholder="Search players"
        type="search"
      />
    </div>
  )
}

function SeasonSelect({ season, changeSeason }: { season: number, changeSeason: (s: number) => void }) {
  const options = []
  for (let i = 0; i < seasonss.length; i++) {
    const s = seasonss[i]
    const isActive: boolean = season === s
    options.push(
      <button
        key={s}
        className={`${baseStyle} ${isActive ? activeStyle : inactiveStyle}`}
        onClick={() => changeSeason(s)}
        type="button"
      >
        {s}-{s + 1} {/* 2025-2026 */}
      </button>
    )
  }

  return (
    <nav className="flex flex-col gap-3">
      {options}
    </nav>
  )
}






function PlayerList({ players, method }: { players: players[], method: Method }) {
  const sortedPlayerList = sortPlayers({players, method})
  return (
      <div className="flex flex-col gap-1 max-h-full overflow-y-auto h-[800px]">
        {sortedPlayerList.map((player, index) => (
          <PlayerCard key={player.api_player_id} player={player} rank={index + 1}/>
        ))}
      </div>
  )
}





function PlayerCard({ player, rank }: {player: players, rank: number}){
  const avg = player.season_avg[0]
  const full_name = player.first_name + " " + player.last_name

  if (!avg) return null

  return (
      <div className="flex  gap-20 bg-court-panelSoft rounded-lg p-4 max-h-20">

        <div className="flex w-60 font-bold text-white/70">

            <div className="w-8 text-center text-sm font-bold text-white/70">
              {rank}
            </div>

            <div className="rounded-full w-15 h-15 bg-zinc-600 flex items-center justify-center text-white font-bold">
              {player.first_name[0]}{player.last_name[0]}

              {/* Limitation: cannot fetch players avatar by using balldontlie API, it doesnt have */}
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
          {show_pct(avg.fg_pct)}
        </div>

        <div className="w-8 text-center text-sm font-bold text-white/70">
          {show_pct(avg.ft_pct)}
        </div>
      </div>
  )
}

function show_pct(pct: number | null) {
  if (pct === null) return "-"

  return (pct * 100).toFixed(1) + "%"
}

export default Players

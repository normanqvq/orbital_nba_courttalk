"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { Link, useLocation } from 'react-router-dom'

import {PlayersData} from "../data/playerData"
import type {PlayerStats} from "../data/playerData"

const METHODS = [
  { value: "scores",   label: "Scores"      },
  { value: "rebounds", label: "Rebounds"    },
  { value: "assists",  label: "Assists"     },
  { value: "FGP",       label: "Field Goals Percentage" },
  { value: "FTP",       label: "Free Throws Percentage" },
  { value: "name",     label: "Name"        },

] as const

type Method = typeof METHODS[number]["value"]

const baseStyle = "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold tracking-wide transition"
const activeStyle = "bg-white/10 text-orange-400 ring-1 ring-white/20"
const inactiveStyle = "text-white/40 hover:bg-white/5 hover:text-white/70"

function Players() {
  const [method, setMethod] = useState<Method>("scores")

  return (
    <main className="min-h-[295px] bg-court-black pt-[100px]">
      <section className="mx-auto max-w-[1532px]">
        <section className="relative rounded-b-[10px] bg-gradient-to-r from-court-panelSoft via-court-panel to-court-panelSoft lg:rounded-[10px]">
          <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[20%_80%]">

            {/* 左侧 sidebar */}
            <div className="min-h-screen border-r border-orange-400 bg-black/10 lg:min-h-full">
              <div className="p-1">
                <SelectionMethodBar method={method} changeState={setMethod} />
              </div>
            </div>

            {/* 右侧内容区 */}
            <div className="flex flex-col min-h-screen bg-black/10 lg:min-h-full">

              {/* 搜索栏置顶 */}
              <div className="relative top-0 w-full border-b border-gray-700 bg-black/10 px-4 py-3">
                <SearchBar />
              </div>

              {/* 内容区 */}
              <div className=" p-4">
                <PlayerList players={PlayersData} method={method} />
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

function sortPlayers({players, method}: {players: PlayerStats[], method: Method}){
  return [...players].sort((a, b) => {
    if (method === "name") return a.name.localeCompare(b.name) 
    if (method === "scores") return b.scores - a.scores
    if (method === "rebounds") return b.rebounds - a.rebounds
    if (method === "assists") return b.assists - a.assists
    if (method === "FGP") return b.FGP - a.FGP
    if (method === "FTP") return b.FTP - a.FTP
    return 0
  })

      
}





function PlayerList({ players, method }: { players: PlayerStats[], method: Method }) {
  const sortedPlayerList=sortPlayers({players, method})
  return (
      
   
      <div className="flex flex-col gap-1 max-h-full overflow-y-auto h-[800px]">
        {sortedPlayerList.map((player, index)=>(
          <PlayerCard key={player.name} player={player} rank={index+1}/>
        ))
        }
        
      </div>
    

  )

}





function PlayerCard({ player, rank }: {player: PlayerStats, rank: number}){

  
  return (
    
    <Link to={`players/${player.name}`}>
      <div className="flex  gap-20 bg-court-panelSoft rounded-lg p-4 max-h-20">
        
        <div className="flex w-60 font-bold text-white/70">    
            
            <div className="w-8 text-center text-sm font-bold text-white/70">
              {rank}
            </div>

            <img className="rounded-full w-15 h-15 object-cover"
            
            src={player.image}
            />

            <div className="w-8 text-center text-sm font-bold text-white/70">
              {player.name}
            </div>

        </div>

        <div className="w-8 text-center text-sm font-bold text-white/70">
          {player.team}
        </div>

        <div className="w-8 text-center text-sm font-bold text-white/70">
          {player.position}
        </div>

        <div className="w-8 text-center text-sm font-bold text-white/70">
          {player.scores} PTS
        </div>

        <div className="w-8 text-center text-sm font-bold text-white/70">
          {player.rebounds} REB
        </div>

        <div className="w-8 text-center text-sm font-bold text-white/70">
          {player.assists} AST
        </div>

        <div className="w-8 text-center text-sm font-bold text-white/70">
          {player.FGP}%
        </div>

        <div className="w-8 text-center text-sm font-bold text-white/70">
          {player.FTP}%
        </div>
      </div>

        

    </Link>

  )
}
export default Players
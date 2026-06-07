"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { Link } from 'react-router-dom'

import {TeamsData} from "../data/teamStats"
import type {Team} from "../data/teamStats"
import { TeamLogos } from "../data/teamLogo"

const METHODS = [

  {value: "Eastern", label: "East Conference"   },
  {value: "Western", label: "Western Conference"   },
  

] as const

type Method = typeof METHODS[number]["value"]

const baseStyle = "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold tracking-wide transition"
const activeStyle = "bg-white/10 text-orange-400 ring-1 ring-white/20"
const inactiveStyle = "text-white/40 hover:bg-white/5 hover:text-white/70"

function TeamsPage() {
  const [method, setMethod] = useState<Method>("Eastern")

  return (
    <main className="min-h-[295px] bg-court-black pt-[100px]">
      <section className="mx-auto max-w-[1532px]">
        <section className="relative rounded-b-[10px] bg-gradient-to-r from-court-panelSoft via-court-panel to-court-panelSoft lg:rounded-[10px]">
          <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[20%_80%]">

            {/* lhs sidebar */}
            <div className="min-h-screen border-r border-orange-400 bg-black/10 lg:min-h-full">
              <div className="p-1">
                <SelectionMethodBar method={method} changeState={setMethod} />
              </div>
            </div>

            {/* right hand side content */}
            <div className="flex flex-col min-h-screen bg-black/10 lg:min-h-full">

              
              <div className="relative top-0 w-full border-b border-gray-700 bg-black/10 px-4 py-3">
                <SearchBar />
              </div>

              
              <div className=" p-4">
                <TeamList teams={TeamsData} method={method} />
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



      






function TeamList({ teams, method }: { teams: Team[], method: Method }) {
  const filteredTeamList = teams.filter((team) => team.conference === method)
  const sortedTeamList = filteredTeamList.sort((a, b) => a.ranking - b.ranking)
  return (
      
   
      <div className="flex flex-col gap-1 max-h-full overflow-y-auto h-[800px]">
        {sortedTeamList.map((team)=>(
          <TeamCard key={team.name} team={team} />
        ))
        }
        
      </div>
    

  )

}





function TeamCard({team}: {team: Team}) {
  const teamInfo = TeamsData.find((t) => t.name === team.name)
  const teamPath = teamInfo ? `/team/${teamInfo.abbr}` : "/teams"

  
  return (
    
    <Link to={teamPath} >
    
    <div className="flex  gap-30 bg-court-panelSoft rounded-lg p-4 max-h-20 hover:bg-orange-600 hover:text-black transition">
        
        <div className="flex w-60 font-bold text-white/70">    
            
            <div className="w-8 text-center text-sm font-bold text-white/70">
              {team.ranking}
            </div>

            <img className="rounded-full w-15 h-15 object-cover"
            
            src={team.image}
            />

            <div className="w-8 text-center text-sm font-bold text-white/70">
              {team.name}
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

        <div className="w-60 text-center text-sm font-bold text-white/70">
          {team.recent}
        </div>


        
      </div>

        

    </Link>

  )
}
export default TeamsPage

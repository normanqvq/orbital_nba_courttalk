import { TeamLogos } from './teamLogo'

export type GameStats={
    id: number
    date: string
    time: string
    teamHost: string
    teamGuest: string
    cityHost: string
    cityGuest: string
    scoreHost: number
    scoreGuest: number
    status: string
    imageHost: string
    imageGuest: string
}

function getLogo(abbr: string): string {
    const found = TeamLogos.find(t => t.abbr === abbr)
    if (found) {
        return found.image
    } else {
        return ""
    }
}

export const AllGamesData: GameStats[]=[
    {
        id: 1,
        date: "2024-10-01",
        time: "7:00 PM",
        teamHost: "Lakers",
        teamGuest: "Warriors",
        cityHost: "Los Angeles",
        cityGuest: "San Francisco",
        scoreHost: 102,
        scoreGuest: 99,
        status: "Final",
        imageHost: getLogo("LAL"),
        imageGuest: getLogo("GSW")
    },
    {
        id: 2,
        date: "2024-10-03",
        time: "8:00 PM",
        teamHost: "Bucks",
        teamGuest: "Nets",
        cityHost: "Milwaukee",
        cityGuest: "Brooklyn",
        scoreHost: 110,
        scoreGuest: 115,
        status: "Final",
        imageHost: getLogo("MIL"),
        imageGuest: getLogo("BKN")
    },
    {
        id: 3,
        date: "2024-10-03",
        time: "9:00 PM",
        teamHost: "Celtics",
        teamGuest: "Heat",
        cityHost: "Boston",
        cityGuest: "Miami",
        scoreHost: 95,
        scoreGuest: 100,
        status: "Final",
        imageHost: getLogo("BOS"),
        imageGuest: getLogo("MIA")
    },{
        id: 4,
        date: "2024-10-03",
        time: "7:30 PM",
        teamHost: "Clippers",
        teamGuest: "Suns",
        cityHost: "Los Angeles",
        cityGuest: "Phoenix",
        scoreHost: 105,
        scoreGuest: 108,
        status: "Final",
        imageHost: getLogo("LAC"),
        imageGuest: getLogo("PHX")
    },{
        id: 5,
        date: "2024-10-05",
        time: "8:30 PM",
        teamHost: "Jazz",
        teamGuest: "Mavericks",
        cityHost: "Salt Lake City",
        cityGuest: "Dallas",
        scoreHost: 98,
        scoreGuest: 101,
        status: "Final",
        imageHost: getLogo("UTA"),
        imageGuest: getLogo("DAL")
    },{
        id: 6,
        date: "2024-10-06",
        time: "9:30 PM",
        teamHost: "Raptors",
        teamGuest: "76ers",
        cityHost: "Toronto",
        cityGuest: "Philadelphia",
        scoreHost: 88,
        scoreGuest: 92,
        status: "Final",
        imageHost: getLogo("TOR"),
        imageGuest: getLogo("PHI")
    },{
        id: 7,
        date: "2026-05-19",
        time: "8:30 PM",
        teamHost: "Thunder",
        teamGuest: "Spurs",
        cityHost: "Oklahoma City",
        cityGuest: "San Antonio",
        scoreHost: 115,
        scoreGuest: 122,
        status: "Final",
        imageHost: getLogo("OKC"),
        imageGuest: getLogo("SAS")
    }
]



export const mp: Record<string, GameStats[]> = {}

function timeToMinutes(time: string) {
  const [timePart, period] = time.split(" ")
  const [hours, minutes] = timePart.split(":").map(Number)

  let hour24 = hours
  if (period === "PM" && hours !== 12) hour24 = hours + 12
  if (period === "AM" && hours === 12) hour24 = 0

  return hour24 * 60 + minutes
}

for (const game of AllGamesData) {
  if (!mp[game.date]) {
    mp[game.date] = []
  }

  mp[game.date].push(game)
}

for (const date in mp) {
  mp[date].sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time))
}

export const sortedDatesArray = Object.keys(mp).sort(
  (a, b) => new Date(a).getTime() - new Date(b).getTime()
)

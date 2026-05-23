export type GameStats={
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

export const AllGamesData: GameStats[]=[
    {
        date: "2024-10-01",
        time: "7:00 PM",
        teamHost: "Lakers",
        teamGuest: "Warriors",
        cityHost: "Los Angeles",
        cityGuest: "San Francisco",
        scoreHost: 102,
        scoreGuest: 99,
        status: "Final",
        imageHost: "https://cdn.nba.com/logos/nba/1610612739/primary/L/logo.svg",
        imageGuest: "https://cdn.nba.com/logos/nba/1610612744/primary/L/logo.svg"
    },
    {
        date: "2024-10-03",
        time: "8:00 PM",
        teamHost: "Bucks",
        teamGuest: "Nets",
        cityHost: "Milwaukee",
        cityGuest: "Brooklyn",
        scoreHost: 110,
        scoreGuest: 115,
        status: "Final",
        imageHost: "https://cdn.nba.com/logos/nba/1610612749/primary/L/logo.svg",
        imageGuest: "https://cdn.nba.com/logos/nba/1610612751/primary/L/logo.svg"
    },
    {
        date: "2024-10-03",
        time: "9:00 PM",
        teamHost: "Celtics",
        teamGuest: "Heat",
        cityHost: "Boston",
        cityGuest: "Miami",
        scoreHost: 95,
        scoreGuest: 100,
        status: "Final",
        imageHost: "https://cdn.nba.com/logos/nba/1610612738/primary/L/logo.svg",
        imageGuest: "https://cdn.nba.com/logos/nba/1610612748/primary/L/logo.svg"
    },{
        date: "2024-10-03",
        time: "7:30 PM",
        teamHost: "Clippers",
        teamGuest: "Suns",
        cityHost: "Los Angeles",
        cityGuest: "Phoenix",
        scoreHost: 105,
        scoreGuest: 108,
        status: "Final",
        imageHost: "https://cdn.nba.com/logos/nba/1610612746/primary/L/logo.svg",
        imageGuest: "https://cdn.nba.com/logos/nba/1610612756/primary/L/logo.svg"
    },{
        date: "2024-10-05",
        time: "8:30 PM",
        teamHost: "Jazz",
        teamGuest: "Mavericks",
        cityHost: "Salt Lake City",
        cityGuest: "Dallas",
        scoreHost: 98,
        scoreGuest: 101,
        status: "Final",
        imageHost: "https://cdn.nba.com/logos/nba/1610612762/primary/L/logo.svg",
        imageGuest: "https://cdn.nba.com/logos/nba/1610612742/primary/L/logo.svg"
    },{
        date: "2024-10-06",
        time: "9:30 PM",
        teamHost: "Raptors",
        teamGuest: "76ers",
        cityHost: "Toronto",
        cityGuest: "Philadelphia",
        scoreHost: 88,
        scoreGuest: 92,
        status: "Final",
        imageHost: "https://cdn.nba.com/logos/nba/1610612761/primary/L/logo.svg",
        imageGuest: "https://cdn.nba.com/logos/nba/1610612755/primary/L/logo.svg"
    },{
        date: "2026-05-19",
        time: "8:30 PM",
        teamHost: "Thunder",
        teamGuest: "Spurs",
        cityHost: "Oklahoma City",
        cityGuest: "San Antonio",
        scoreHost: 115,
        scoreGuest: 122,
        status: "Final",
        imageHost: "https://cdn.nba.com/logos/nba/1610612760/primary/L/logo.svg",
        imageGuest: "https://cdn.nba.com/logos/nba/1610612759/primary/L/logo.svg"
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

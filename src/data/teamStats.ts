export type Team={
    abbr: string
    name: string
    conference: string
    image: string
    ranking: number
    wins: number
    losses: number
    recent: string
    backgroundColor: string   
}

export const TeamsData: Team[] = [
    {   abbr: "LAL",
        name: "Los Angeles Lakers",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612747/primary/L/logo.svg",
        ranking: 1,
        wins: 52,
        losses: 30,
        recent: "2 consecutive wins",
        backgroundColor: "#552583"
     },
    {
        abbr: "GSW",
        name: "Golden State Warriors",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612744/primary/L/logo.svg",
        ranking: 2,
        wins: 50,
        losses: 32,
        recent: "1 consecutive loss",
        backgroundColor: "#1D428A"
    },{
        abbr: "OKC",
        name: "Oklahoma City Thunder",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612760/primary/L/logo.svg",
        ranking: 3,
        wins: 48,
        losses: 34,
        recent: "3 consecutive wins",
        backgroundColor: "#007AC1"
    },{
        abbr: "DEN",
        name: "Denver Nuggets",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612743/primary/L/logo.svg",
        ranking: 4,
        wins: 47,
        losses: 35,
        recent: "2 consecutive losses",
        backgroundColor: "#0E2240"
    },{
        abbr: "PHX",
        name: "Phoenix Suns",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612756/primary/L/logo.svg",
        ranking: 5,
        wins: 45,
        losses: 37,
        recent: "1 consecutive win",
        backgroundColor: "#1D1160"
    },{
        abbr: "SAS",
        name: "San Antonio Spurs",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612759/primary/L/logo.svg",
        ranking: 6,
        wins: 44,
        losses: 38,
        recent: "2 consecutive wins",
        backgroundColor: "#000000"
    },{
        abbr: "HOU",
        name: "Huston Rockets",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612745/primary/L/logo.svg",
        ranking: 7,
        wins: 42,
        losses: 40,
        recent: "1 consecutive loss",
        backgroundColor: "#CE1141"
    },{
        abbr: "MIN",
        name: "Minnesota Timberwolves",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612750/primary/L/logo.svg",
        ranking: 8,
        wins: 40,
        losses: 42,
        recent: "3 consecutive losses",
        backgroundColor: "#0C2340"
    },{
        abbr: "MEM",
        name: "Memphis Grizzlies",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612763/primary/L/logo.svg",
        ranking: 9,
        wins: 38,
        losses: 44,
        recent: "2 consecutive wins",
        backgroundColor: "#5D76A9"
    },{
        abbr: "NOP",
        name: "New Orleans Pelicans",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612740/primary/L/logo.svg",
        ranking: 10,
        wins: 36,
        losses: 46,
        recent: "1 consecutive loss",
        backgroundColor: "#002B5C"
    },{
        abbr: "POR",
        name: "Portland Trail Blazers",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612757/primary/L/logo.svg",
        ranking: 11,
        wins: 34,
        losses: 48,
        recent: "2 consecutive wins",
        backgroundColor: "#E03A3E"
    },{
        abbr: "LAC",
        name: "Los Angeles Clippers",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612746/primary/L/logo.svg",
        ranking: 12,
        wins: 32,
        losses: 50,
        recent: "3 consecutive losses",
        backgroundColor: "#C8102E"
    },{
        abbr: "UTA",
        name: "Utah Jazz",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612762/primary/L/logo.svg",
        ranking: 13,
        wins: 30,
        losses: 52,
        recent: "1 consecutive win",
        backgroundColor: "#002B5C"
    },{
        abbr: "SAC",
        name: "Sacramento Kings",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612758/primary/L/logo.svg",
        ranking: 14,
        wins: 28,
        losses: 54,
        recent: "2 consecutive losses",
        backgroundColor: "#5A2D81"
    },{
        abbr: "DAL",
        name: "Dallas Mavericks",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612742/primary/L/logo.svg",
        ranking: 15,
        wins: 26,
        losses: 56,
        recent: "3 consecutive wins",
        backgroundColor: "#00538C"
    },{
        abbr: "CHI",
        name: "Chicago Bulls",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612741/primary/L/logo.svg",
        ranking: 1,
        wins: 55,
        losses: 27,
        recent: "2 consecutive wins",
        backgroundColor: "#CE1141"
    },{
        abbr: "MIA",
        name: "Miami Heat",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612748/primary/L/logo.svg",
        ranking: 2,
        wins: 53,
        losses: 29,
        recent: "1 consecutive loss",
        backgroundColor: "#98002E"
    },{
        abbr: "BOS",
        name: "Boston Celtics",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612738/primary/L/logo.svg",
        ranking: 3,
        wins: 51,
        losses: 31,
        recent: "3 consecutive wins",
        backgroundColor: "#007A33"
    },{
        abbr: "PHI",
        name: "Philadelphia 76ers",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612755/primary/L/logo.svg",
        ranking: 4,
        wins: 49,
        losses: 33,
        recent: "2 consecutive losses",
        backgroundColor: "#006BB6"
    },{
        abbr: "NYK",
        name: "New York Knicks",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612752/primary/L/logo.svg",
        ranking: 5,
        wins: 47,
        losses: 35,
        recent: "1 consecutive win",
        backgroundColor: "#F58426"
    },{
        abbr: "BKN",
        name: "Brooklyn Nets",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612751/primary/L/logo.svg",
        ranking: 6,
        wins: 45,
        losses: 37,
        recent: "2 consecutive wins",
        backgroundColor: "#000000"
    },{
        abbr: "ATL",
        name: "Atlanta Hawks",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612737/primary/L/logo.svg",
        ranking: 7,
        wins: 43,
        losses: 39,
        recent: "1 consecutive loss",
        backgroundColor: "#E03A3E"
    },{
        abbr: "CHA",
        name: "Charlotte Hornets",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612766/primary/L/logo.svg",
        ranking: 8,
        wins: 41,
        losses: 41,
        recent: "3 consecutive losses",
        backgroundColor: "#00788A"
    },{
        abbr: "ORL",
        name: "Orlando Magic",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612753/primary/L/logo.svg",
        ranking: 9,
        wins: 39,
        losses: 43,
        recent: "2 consecutive wins",
        backgroundColor: "#0077C0"
    },{
        abbr: "WAS",
        name: "Washington Wizards",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612764/primary/L/logo.svg",
        ranking: 10,
        wins: 37,
        losses: 45,
        recent: "1 consecutive loss",
        backgroundColor: "#002B5C"
     },{
        abbr: "CLE",
        name: "Cleveland Cavaliers",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612739/primary/L/logo.svg",
        ranking: 11,
        wins: 35,
        losses: 47,
        recent: "2 consecutive wins",
        backgroundColor: "#6F263D"
     },{
        abbr: "IND",
        name: "Indiana Pacers",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612754/primary/L/logo.svg",
        ranking: 12,
        wins: 33,
        losses: 49,
        recent: "3 consecutive losses",
        backgroundColor: "#002D62"
     },{
        abbr: "DET",
        name: "Detroit Pistons",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612765/primary/L/logo.svg",
        ranking: 13,
        wins: 31,
        losses: 51,
        recent: "2 consecutive wins",
        backgroundColor: "#C8102E"
     },{
        abbr: "TOR",
        name: "Toronto Raptors",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612761/primary/L/logo.svg",
        ranking: 14,
        wins: 28,
        losses: 54,
        recent: "2 consecutive losses",
        backgroundColor: "#006BB6"
    },{
        abbr: "MIL",
        name: "Milwaukee Bucks",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612749/primary/L/logo.svg",
        ranking: 15,
        wins: 25,
        losses: 57,
        recent: "3 consecutive wins",
        backgroundColor: "#00471B"
    }
]

export type Team={
    name: string
    conference: string
    image: string
    ranking: number
    wins: number
    losses: number
    recent: string   
}

export const TeamsData: Team[] = [
    {
        name: "Los Angeles Lakers",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612747/primary/L/logo.svg",
        ranking: 1,
        wins: 52,
        losses: 30,
        recent: "2 consecutive wins"
    },
    {
        name: "Golden State Warriors",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612744/primary/L/logo.svg",
        ranking: 2,
        wins: 50,
        losses: 32,
        recent: "1 consecutive loss"
    },{
        name: "Oklahoma City Thunder",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612760/primary/L/logo.svg",
        ranking: 3,
        wins: 48,
        losses: 34,
        recent: "3 consecutive wins"
    },{
        name: "Denver Nuggets",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612758/primary/L/logo.svg",
        ranking: 4,
        wins: 47,
        losses: 35,
        recent: "2 consecutive losses"
    },{
        name: "Phoenix Suns",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612756/primary/L/logo.svg",
        ranking: 5,
        wins: 45,
        losses: 37,
        recent: "1 consecutive win"
    },{
        name: "San Antonio Spurs",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612759/primary/L/logo.svg",
        ranking: 6,
        wins: 44,
        losses: 38,
        recent: "2 consecutive wins"
    },{
        name: "Houston Rockets",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612757/primary/L/logo.svg",
        ranking: 7,
        wins: 42,
        losses: 40,
        recent: "1 consecutive loss"
    },{
        name: "Minnesota Timberwolves",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612750/primary/L/logo.svg",
        ranking: 8,
        wins: 40,
        losses: 42,
        recent: "3 consecutive losses"
    },{
        name: "Memphis Grizzlies",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612763/primary/L/logo.svg",
        ranking: 9,
        wins: 38,
        losses: 44,
        recent: "2 consecutive wins"
    },{
        name: "New Orleans Pelicans",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612740/primary/L/logo.svg",
        ranking: 10,
        wins: 36,
        losses: 46,
        recent: "1 consecutive loss"
    },{
        name: "Portland Trail Blazers",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612757/primary/L/logo.svg",
        ranking: 11,
        wins: 34,
        losses: 48,
        recent: "2 consecutive wins"
    },{
        name: "Los Angeles Clippers",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612746/primary/L/logo.svg",
        ranking: 12,
        wins: 32,
        losses: 50,
        recent: "3 consecutive losses"
    },{
        name: "Utah Jazz",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612762/primary/L/logo.svg",
        ranking: 13,
        wins: 30,
        losses: 52,
        recent: "1 consecutive win"
    },{
        name: "Sacramento Kings",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612758/primary/L/logo.svg",
        ranking: 14,
        wins: 28,
        losses: 54,
        recent: "2 consecutive losses"
    },{
        name: "Dallas Mavericks",
        conference: "Western",
        image: "https://cdn.nba.com/logos/nba/1610612742/primary/L/logo.svg",
        ranking: 15,
        wins: 26,
        losses: 56,
        recent: "3 consecutive wins"
    },{
        name: "Chicago Bulls",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612741/primary/L/logo.svg",
        ranking: 1,
        wins: 55,
        losses: 27,
        recent: "2 consecutive wins"
    },{
        name: "Miami Heat",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612748/primary/L/logo.svg",
        ranking: 2,
        wins: 53,
        losses: 29,
        recent: "1 consecutive loss"
    },{
        name: "Boston Celtics",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612738/primary/L/logo.svg",
        ranking: 3,
        wins: 51,
        losses: 31,
        recent: "3 consecutive wins"
    },{
        name: "Philadelphia 76ers",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612755/primary/L/logo.svg",
        ranking: 4,
        wins: 49,
        losses: 33,
        recent: "2 consecutive losses"
    },{
        name: "Toronto Raptors",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612752/primary/L/logo.svg",
        ranking: 5,
        wins: 47,
        losses: 35,
        recent: "1 consecutive win"
    },{
        name: "Brooklyn Nets",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612751/primary/L/logo.svg",
        ranking: 6,
        wins: 45,
        losses: 37,
        recent: "2 consecutive wins"
    },{
        name: "Atlanta Hawks",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612737/primary/L/logo.svg",
        ranking: 7,
        wins: 43,
        losses: 39,
        recent: "1 consecutive loss"
    },{
        name: "Charlotte Hornets",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612766/primary/L/logo.svg",
        ranking: 8,
        wins: 41,
        losses: 41,
        recent: "3 consecutive losses"
    },{
        name: "Orlando Magic",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612753/primary/L/logo.svg",
        ranking: 9,
        wins: 39,
        losses: 43,
        recent: "2 consecutive wins"
    },{
        name: "Washington Wizards",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612764/primary/L/logo.svg",
        ranking: 10,
        wins: 37,
        losses: 45,
        recent: "1 consecutive loss"
     },{
        name: "Cleveland Cavaliers",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612739/primary/L/logo.svg",
        ranking: 11,
        wins: 35,
        losses: 47,
        recent: "2 consecutive wins"
     },{
        name: "Indiana Pacers",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612754/primary/L/logo.svg",
        ranking: 12,
        wins: 33,
        losses: 49,
        recent: "3 consecutive losses"
     },{
        name: "Detroit Pistons",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612765/primary/L/logo.svg",
        ranking: 13,
        wins: 31,
        losses: 51,
        recent: "2 consecutive wins"
     },{
        name: "New York Knicks",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612750/primary/L/logo.svg",
        ranking: 14,
        wins: 28,
        losses: 54,
        recent: "2 consecutive losses"
    },{
        name: "Milwaukee Bucks",
        conference: "Eastern",
        image: "https://cdn.nba.com/logos/nba/1610612749/primary/L/logo.svg",
        ranking: 15,
        wins: 25,
        losses: 57,
        recent: "3 consecutive wins"
    }
]

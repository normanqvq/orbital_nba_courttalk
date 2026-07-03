import { describe, expect, test } from "vitest"
import { sortPlayers } from "../lib/sortPlayers"
import type { players } from "../types"


const players: players[] = [
    {
        id: "1",
        api_player_id: 1,
        first_name: "JAYSON",
        last_name: "HE",
        position: "G",
        team_abbr: "GW",
        team_name: "111",
        jersey_number: "1",
        created_at: "",
        season_avg: [
            {
                id: "avg-1",
                api_player_id: 1,
                season: 2025,
                pts: 17,
                reb: 7,
                ast: 5,
                stl: 0,
                blk: 0,
                fg_pct: 0.5,
                ft_pct: 0.98,
                fg3_pct: null,
                games_played: 1,
                min: null,
                created_at: "",
            },
        ],
    },
    {
        id: "2",
        api_player_id: 2,
        first_name: "JASON",
        last_name: "HUANG",
        position: "G",
        team_abbr: "GW",
        team_name: "111",
        jersey_number: "2",
        created_at: "",
        season_avg: [
            {
                id: "avg-2",
                api_player_id: 2,
                season: 2025,
                pts: 30,
                reb: 3,
                ast: 10,
                stl: 0,
                blk: 0,
                fg_pct: 0.63,
                ft_pct: 0.9,
                fg3_pct: null,
                games_played: 1,
                min: null,
                created_at: "",
            },
        ],
    },
    {
        id: "3",
        api_player_id: 3,
        first_name: "WILLIAM",
        last_name: "WANG",
        position: "F",
        team_abbr: "NK",
        team_name: "222",
        jersey_number: "3",
        created_at: "",
        season_avg: [
            {
                id: "avg-3",
                api_player_id: 3,
                season: 2025,
                pts: 25,
                reb: 15,
                ast: 3,
                stl: 0,
                blk: 0,
                fg_pct: 0.7,
                ft_pct: 0.85,
                fg3_pct: null,
                games_played: 1,
                min: null,
                created_at: "",
            },
        ],
    }

]

describe("sortPlayers", () => {
    
    // Different sorting ways:
    test("scores", () => {
        const res = sortPlayers({ players, method: "scores" })

        expect(res[0].last_name).toBe("HUANG")
    })

    test("rebounds", () => {
        const res = sortPlayers({ players, method: "rebounds" })

        expect(res[0].last_name).toBe("WANG")
    })

    test("assists", () => {
        const res = sortPlayers({ players, method: "assists" })

        expect(res[0].last_name).toBe("HUANG")
    })

    test("FGP", () => {
        const res = sortPlayers({ players, method: "FGP" })

        expect(res[0].last_name).toBe("WANG")
    })

    test("FTP", () => {
        const res = sortPlayers({ players, method: "FTP" })

        expect(res[0].last_name).toBe("HE")
    })

    test("name", () => {
        
        
        const res = sortPlayers({ players, method: "name" })

        expect(res[0].last_name).toBe("HE")
    })
})

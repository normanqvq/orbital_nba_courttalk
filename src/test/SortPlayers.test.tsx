import { describe, expect, test } from "vitest"
import { sortPlayers } from "../pages/Players"
import type { PlayerStats } from "../data/playerData"


const players: PlayerStats[] = [
    {
        name: "JAYSON HE",
        team: "GW",
        position: "G",
        image: "",
        scores: 17,
        rebounds: 7,
        assists: 5,
        FGP: 50,
        FTP: 98,
    },
    {
        name: "JASON HUANG",
        team: "GW",
        position: "G",
        image: "",
        scores: 30,
        rebounds: 3,
        assists: 10,
        FGP: 63,
        FTP: 90,
    },
    {
        name: "WILLIAM WANG",
        team: "NK",
        position: "F",
        image: "",
        scores: 25,
        rebounds: 15,
        assists: 3,
        FGP: 70,
        FTP: 85,
    }

]

describe("sortPlayers", () => {
    
    // Different sorting ways:
    test("scores", () => {
        const res = sortPlayers({ players, method: "scores" })

        expect(res[0].name).toBe("JASON HUANG")
    })

    test("rebounds", () => {
        const res = sortPlayers({ players, method: "rebounds" })

        expect(res[0].name).toBe("WILLIAM WANG")
    })

    test("assists", () => {
        const res = sortPlayers({ players, method: "assists" })

        expect(res[0].name).toBe("JASON HUANG")
    })

    test("FGP", () => {
        const res = sortPlayers({ players, method: "FGP" })

        expect(res[0].name).toBe("WILLIAM WANG")
    })

    test("FTP", () => {
        const res = sortPlayers({ players, method: "FTP" })

        expect(res[0].name).toBe("JAYSON HE")
    })

    test("name", () => {
        
        // JS name sort: jason < jayson as 3rd letter s < y --> jason in front of jayson
        const res = sortPlayers({ players, method: "name" })

        expect(res[0].name).toBe("JASON HUANG")
    })
})

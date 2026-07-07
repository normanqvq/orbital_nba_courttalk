import { renderHook, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, test, vi } from "vitest"

import { useGameStats } from "../hooks/useGameStats"


const mock_single = vi.hoisted(() => vi.fn())
const mock_eq = vi.hoisted(() => vi.fn())

vi.mock("../lib/supabase", () => ({
    default: {
        from: () => ({
            select: () => ({ eq: mock_eq })
        })
    }
}))

const game = {
    id: "game1",
    api_game_id: 123,
    home_team: "Lakers",
    away_team: "Celtics"
}

describe("useGameStats", () => {
    beforeEach(() => {
        // clear prev fake calls
        mock_single.mockReset()
        mock_eq.mockReset()
    })

    test("home/away split no problem", async () => {

        // true but fake data
        const players = [
            { player_name: "Lebron", team_name: "Lakers" },
            { player_name: "Tatum", team_name: "Celtics" }
        ]

        // first eq get game, nxt eq get stats
        mock_eq.mockReturnValueOnce({ single: mock_single })
        mock_eq.mockResolvedValueOnce({ data: players, error: null })
        mock_single.mockResolvedValue({ data: game, error: null })

        const hook = renderHook(() => useGameStats("game1"))

        await waitFor(() => {
            expect(hook.result.current.loading).toBe(false)
        })

        // split into 2 lst
        const res = hook.result.current.get_stats()

        expect(res.home_res[0].player_name).toBe("Lebron")
        expect(res.away_res[0].player_name).toBe("Tatum")
    })

    test("wrong game id should get err", async () => {
        mock_eq.mockReturnValueOnce({ single: mock_single })
        mock_single.mockResolvedValue({
            data: null,
            error: { message: "Game not found" }
        })

        const hook = renderHook(() => useGameStats("wrong-id"))

        await waitFor(() => {
            expect(hook.result.current.loading).toBe(false)
        })

        // should get db err msg
        expect(hook.result.current.error).toBe("Game not found")
    })

    // has game but not has api id 
    test("no api id should get err", async () => {
        mock_eq.mockReturnValueOnce({ single: mock_single })

        const no_api_game = {
            id: "game1",
            api_game_id: null,
            home_team: "Lakers",
            away_team: "Celtics"
        }

        mock_single.mockResolvedValue({
            data: no_api_game,
            error: null
        })

        const hook = renderHook(() => useGameStats("game1"))

        await waitFor(() => {
            expect(hook.result.current.loading).toBe(false)
        })

        // no api id, X find stats, give err
        expect(hook.result.current.error).toBe("Game not found or no API id")
        expect(hook.result.current.stats.length).toBe(0)
    })
})

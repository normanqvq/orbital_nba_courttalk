import { renderHook, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, test, vi } from "vitest"

import { useRatings } from "../hooks/useRatings"
import type { player_ratings } from "../types"


const mock_eq = vi.hoisted(() => vi.fn())

// fake supabase ratings, no real db call
vi.mock("../lib/supabase", () => ({
    default: {
        from: () => ({
            select: () => ({
                eq: mock_eq
            })
        })
    }
}))

const fake_ratings: player_ratings[] = [
    {
        id: "rating1",
        user_id: "user1",
        game_id: "game1",
        player_id: "player1",
        score: 2,
        created_at: "2026-07-01T10:00:00Z"
    },
    {
        id: "rating2",
        user_id: "user1",
        game_id: "game1",
        player_id: "player1",
        score: 8,
        created_at: "2026-07-02T10:00:00Z"
    },
    {
        id: "rating3",
        user_id: "user2",
        game_id: "game1",
        player_id: "player1",
        score: 6,
        created_at: "2026-07-01T12:00:00Z"
    }
]

describe("Ratings", () => {
    beforeEach(() => {
        mock_eq.mockReset()
        mock_eq.mockResolvedValue({
            data: fake_ratings,
            error: null
        })
    })

    // check ratings fetched from supabase
    test("loads ratings", async () => {
        const hook = renderHook(() => useRatings("game1"))

        await waitFor(() => {
            expect(hook.result.current.loading).toBe(false)
            //hook.result stores loading，hook.result.current: returned data, wait for loading --> false
        })

        expect(hook.result.current.ratings).toHaveLength(3)
    })


    test("cal avg using latest rating", async () => {
        const hook = renderHook(() => useRatings("game1"))

        await waitFor(() => {
            expect(hook.result.current.loading).toBe(false)
        })

        // user1 latest 8, user2 6, avg = 7
        expect(hook.result.current.get_avg_latest("player1")).toBe(7)
    })

    // rated twice but still only count once
    test("does not count same user twice", async () => {
        const hook = renderHook(() => useRatings("game1"))

        await waitFor(() => {
            expect(hook.result.current.loading).toBe(false)
        })

        //only 2 users
        expect(hook.result.current.get_count("player1")).toBe(2)
    })

    // find own latest score
    test("shows my latest rating", async () => {
        const hook = renderHook(() => useRatings("game1"))

        await waitFor(() => {
            expect(hook.result.current.loading).toBe(false)
        })

        expect(hook.result.current.show_my_rating("player1", "user1")).toBe(8)
    })

    // player2 have no rating
    test("returns 0 when player has no rating", async () => {
        const hook = renderHook(() => useRatings("game1"))

        await waitFor(() => {
            expect(hook.result.current.loading).toBe(false)
        })

        expect(hook.result.current.get_avg_latest("player2")).toBe(0)
        expect(hook.result.current.get_count("player2")).toBe(0)
        expect(hook.result.current.show_my_rating("player2", "user1")).toBe(0)
    })
})

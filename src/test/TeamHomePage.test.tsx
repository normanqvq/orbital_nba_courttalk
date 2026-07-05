import { beforeEach, describe, expect, test, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router-dom"

import { useTeam } from "../hooks/useTeam"

import TeamHomePage from "../pages/TeamHomePage"
import type { teams } from "../types"


vi.mock("../hooks/usePlayers", () => ({
    usePlayers: () => ({ players: [] })
}))

vi.mock("../hooks/useGames", () => ({
    useGames: () => ({ games: [] })
}))

vi.mock("../hooks/usePosts", () => ({
    usePosts: () => ({ posts: [] })
}))

vi.mock("../hooks/useArticles", () => ({
    useArticles: () => ({ articles: [] })
}))

vi.mock("../hooks/useTeam")
const mock_use_team = vi.mocked(useTeam)


// fake season data
const team_seasons: teams[] = [
    {
        id: "lal-2025",
        team_abbr: "LAL",
        team_name: "Los Angeles Lakers",
        conference: "West",
        wins: 50,
        losses: 32,
        conference_rank: 3,
        season: 2025,
        created_at: ""
    },
    {
        id: "lal-2024",
        team_abbr: "LAL",
        team_name: "Los Angeles Lakers",
        conference: "West",
        wins: 48,
        losses: 34,
        conference_rank: 4,
        season: 2024,
        created_at: ""
    }
]

function show_team(path: string) {
    render(
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route path="/team/:teamAbbr" element={<TeamHomePage />} />
            </Routes>
        </MemoryRouter>
    )
}

describe("Team home page", () => {
    beforeEach(() => {
        mock_use_team.mockClear()
        mock_use_team.mockReturnValue({
            teams: team_seasons.slice(), // copy one new array, same as python [:]
            loading: false,
            error: null
        })
    })

    //season records in home page?
    test("shows team season records", () => {
        show_team("/team/LAL")

        expect(screen.getByText("Los Angeles Lakers")).toBeInTheDocument()

        expect(screen.getByText("Season 2024-25: 48W 34L (Rank #4)")).toBeInTheDocument()
        expect(screen.getByText("Season 2025-26: 50W 32L (Rank #3)")).toBeInTheDocument()
    })

    // send abbr
    test("sends team abbr to useTeam", () => {
        show_team("/team/LAL")

        expect(mock_use_team).toHaveBeenCalledWith({
            team_abbr: "LAL"
        })
    })

    // check invalid
    test("invalid team shows not found", () => {
        show_team("/team/ABC")

        expect(screen.getByText("Team not found")).toBeInTheDocument()
    })
})
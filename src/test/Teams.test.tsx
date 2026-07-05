import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { beforeEach, describe, expect, test, vi } from "vitest"

import { useTeam } from "../hooks/useTeam"
import Teams from "../pages/Teams"
import type { teams } from "../types"

vi.mock("../hooks/useTeam")
const mock_use_team = vi.mocked(useTeam)

const east_team: teams = {
    id: "east-team",
    team_abbr: "BOS",
    team_name: "Boston Celtics",
    conference: "East",
    wins: 61,
    losses: 21,
    conference_rank: 1,
    season: 2025,
    created_at: ""
}

const west_team: teams = {
    id: "west-team",
    team_abbr: "LAL",
    team_name: "Los Angeles Lakers",
    conference: "West",
    wins: 50,
    losses: 32,
    conference_rank: 3,
    season: 2025,
    created_at: ""
}

function show_teams(){
    render(
        <MemoryRouter>
            <Teams/>
        </MemoryRouter>
    )
}



describe("Teams page", () => {
    beforeEach(() => {
        mock_use_team.mockClear()

        // use fake teams because real db data can change
        mock_use_team.mockImplementation((filter) => {
            let team_data = [east_team]
            if (filter?.conference === "West") {
                team_data = [west_team]
            }

            return {
                teams: team_data,
                loading: false,
                error: null
            }
        })
    })

    // show teams
    test("shows east teams", () => {
        show_teams()

        expect(screen.getByText("Boston Celtics")).toBeInTheDocument()
    })

    // test switch
    test("can switch to west", () => {
        show_teams()

        fireEvent.click(screen.getByRole("button", { name: "Western Conference" }))

        expect(screen.getByText("Los Angeles Lakers")).toBeInTheDocument()
    })

    // test season button sends correct season to hook
    test("can switch season", () => {
        show_teams()

        fireEvent.click(screen.getByRole("button", { name: "2024-2025" }))

        expect(mock_use_team).toHaveBeenLastCalledWith({
            conference: "East",
            season: 2024
        })
    })

    test("default year is 2025", () => {
        show_teams()

        expect(mock_use_team).toHaveBeenCalledWith({
            conference: "East",
            season: 2025
        })
    })

    test("can change west season", () => {
        show_teams()

        fireEvent.click(screen.getByRole("button", {
            name: "Western Conference"
        }))

        fireEvent.click(screen.getByRole("button", {
            name: "2024-2025"
        }))

        expect(mock_use_team).toHaveBeenLastCalledWith({
            conference: "West",
            season: 2024
        })
    })

    test("check team card data", () => {
        show_teams()

        const team_link = screen.getByRole("link", {
            name: /Boston Celtics/
        })

        expect(team_link).toHaveAttribute("href", "/team/BOS")
        expect(team_link).toHaveTextContent("1")
        expect(team_link).toHaveTextContent("61 wins")
        expect(team_link).toHaveTextContent("21 losses")
    })
})

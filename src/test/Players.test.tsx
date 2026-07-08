import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { beforeEach, describe, expect, test, vi } from "vitest"

import { usePlayers } from "../hooks/usePlayers"
import Players from "../pages/Players"
import type { players } from "../types"

vi.mock("../hooks/usePlayers")
const mock_use_players = vi.mocked(usePlayers)

// real db data can change, use fake players 
const mock_players: players[] = [
    {
        id: "1",
        api_player_id: 1,
        first_name: "Kevin",
        last_name: "Durant",
        position: "F",
        team_abbr: "HOU",
        team_name: "Rockets",
        jersey_number: "35",
        created_at: "",
        season_avg: [
            {
                id: "avg-1",
                api_player_id: 1,
                season: 2025,
                pts: 35,
                reb: 7,
                ast: 5,
                stl: 0,
                blk: 0,
                fg_pct: 0.52,
                ft_pct: 0.88,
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
        first_name: "Dennis",
        last_name: "Rodman",
        position: "F",
        team_abbr: "CHI",
        team_name: "Bulls",
        jersey_number: "91",
        created_at: "",
        season_avg: [
            {
                id: "avg-2",
                api_player_id: 2,
                season: 2025,
                pts: 5,
                reb: 18,
                ast: 2,
                stl: 0,
                blk: 0,
                fg_pct: 0.48,
                ft_pct: 0.58,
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
        first_name: "Luka",
        last_name: "Doncic",
        position: "G",
        team_abbr: "LAL",
        team_name: "Lakers",
        jersey_number: "77",
        created_at: "",
        season_avg: [
            {
                id: "avg-3",
                api_player_id: 3,
                season: 2025,
                pts: 30,
                reb: 8,
                ast: 11,
                stl: 0,
                blk: 0,
                fg_pct: 0.49,
                ft_pct: 0.79,
                fg3_pct: null,
                games_played: 1,
                min: null,
                created_at: "",
            },
        ],
    },
    {
        id: "4",
        api_player_id: 4,
        first_name: "Nikola",
        last_name: "Jokic",
        position: "C",
        team_abbr: "DEN",
        team_name: "Nuggets",
        jersey_number: "15",
        created_at: "",
        season_avg: [
            {
                id: "avg-4",
                api_player_id: 4,
                season: 2025,
                pts: 28,
                reb: 12,
                ast: 9,
                stl: 0,
                blk: 0,
                fg_pct: 0.63,
                ft_pct: 0.82,
                fg3_pct: null,
                games_played: 1,
                min: null,
                created_at: "",
            },
        ],
    },
    {
        id: "5",
        api_player_id: 5,
        first_name: "Damian",
        last_name: "Lillard",
        position: "G",
        team_abbr: "POR",
        team_name: "Blazers",
        jersey_number: "0",
        created_at: "",
        season_avg: [
            {
                id: "avg-5",
                api_player_id: 5,
                season: 2025,
                pts: 27,
                reb: 4,
                ast: 7,
                stl: 0,
                blk: 0,
                fg_pct: 0.45,
                ft_pct: 0.93,
                fg3_pct: null,
                games_played: 1,
                min: null,
                created_at: "",
            },
        ],
    },
]

function show_players(){
    render(
        <MemoryRouter>
            <Players/>
        </MemoryRouter>
    )
    
}

// get the rank shown beside one player
function player_rank(player_name: string){
    const name_element = screen.getByText(player_name)
    const player_info = name_element.parentElement

    if (!player_info) return null

    return player_info.firstElementChild
}

describe("Players page", () => {
    beforeEach(() => {
        // fake hook data
        mock_use_players.mockReturnValue({
            players: mock_players,
            loading: false,
            error: null,
        })
    })

    // Different sorting ways:
    test("scores", () => {
        //default ranking by score, 1st is KD
        show_players()

        expect(player_rank("Kevin Durant")).toHaveTextContent("1")
    })

    test("rebounds", () => {
        show_players()

        fireEvent.click(screen.getByRole("button", { name: "Rebounds" }))

        expect(player_rank("Dennis Rodman")).toHaveTextContent("1")
    })

    test("assists", () => {
        show_players()

        fireEvent.click(screen.getByRole("button", { name: "Assists" }))

        expect(player_rank("Luka Doncic")).toHaveTextContent("1")
    })

    test("FGP", () => {
        show_players()

        fireEvent.click(screen.getByRole("button", { name: "Field Goals Percentage" }))

        expect(player_rank("Nikola Jokic")).toHaveTextContent("1")
    })

    test("FTP", () => {
        show_players()

        fireEvent.click(screen.getByRole("button", { name: "Free Throws Percentage" }))

        expect(player_rank("Damian Lillard")).toHaveTextContent("1")
    })

    test("name", () => {
        show_players()

        fireEvent.click(screen.getByRole("button", { name: "Name" }))

        expect(player_rank("Luka Doncic")).toHaveTextContent("1")
    })

    test("change season", () => {
        show_players()

        // 2024 button should send 2024
        fireEvent.click(screen.getByRole("button", { name: "2024-2025" }))

        expect(mock_use_players).toHaveBeenLastCalledWith({ season: 2024 })
    })
})

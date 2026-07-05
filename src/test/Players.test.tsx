import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { beforeEach, describe, expect, test, vi } from "vitest"

import { usePlayers } from "../hooks/usePlayers"
import Players from "../pages/Players"
import type { players } from "../types"

vi.mock("../hooks/usePlayers")
const mock_use_players = vi.mocked(usePlayers)

function make_player(
    api_player_id: number,
    first_name: string,
    last_name: string,
    pts: number,
    reb: number,
    ast: number,
    fg_pct: number,
    ft_pct: number,
): players {
    return {
        id: String(api_player_id),
        api_player_id,
        first_name,
        last_name,
        position: "G",
        team_abbr: "TST",
        team_name: "Test Team",
        jersey_number: String(api_player_id),
        created_at: "",
        season_avg: [
            {
                id: "avg-" + api_player_id,
                api_player_id,
                season: 2025,
                pts,
                reb,
                ast,
                stl: 0,
                blk: 0,
                fg_pct,
                ft_pct,
                fg3_pct: null,
                games_played: 1,
                min: null,
                created_at: "",
            },
        ],
    }
}

// real db data can change, use fake players so tests stay same
const mock_players = [
    make_player(1, "Kevin", "Durant", 35, 7, 5, 0.52, 0.88),
    make_player(2, "Dennis", "Rodman", 5, 18, 2, 0.48, 0.58),
    make_player(3, "Luka", "Doncic", 30, 8, 11, 0.49, 0.79),
    make_player(4, "Nikola", "Jokic", 28, 12, 9, 0.63, 0.82),
    make_player(5, "Damian", "Lillard", 27, 4, 7, 0.45, 0.93),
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
        mock_use_players.mockReturnValue({
            players: mock_players,
            loading: false,
            error: null,
        })
    })

    test("show players data", () => {
        //default ranking by score, 1st is KD
        show_players()

        expect(player_rank("Kevin Durant")).toHaveTextContent("1")
    })

    test("Rebounds no problem", () => {
        show_players()

        fireEvent.click(screen.getByRole("button", { name: "Rebounds" }))

        expect(player_rank("Dennis Rodman")).toHaveTextContent("1")
    })

    test("Assists no problem", () => {
        show_players()

        fireEvent.click(screen.getByRole("button", { name: "Assists" }))

        expect(player_rank("Luka Doncic")).toHaveTextContent("1")
    })

    test("FGP no problem", () => {
        show_players()

        fireEvent.click(screen.getByRole("button", { name: "Field Goals Percentage" }))

        expect(player_rank("Nikola Jokic")).toHaveTextContent("1")
    })

    test("FTP no problem", () => {
        show_players()

        fireEvent.click(screen.getByRole("button", { name: "Free Throws Percentage" }))

        expect(player_rank("Damian Lillard")).toHaveTextContent("1")
    })

    test("Names no problem", () => {
        show_players()

        fireEvent.click(screen.getByRole("button", { name: "Name" }))

        expect(player_rank("Luka Doncic")).toHaveTextContent("1")
    })

    test("change season", () => {
        show_players()

        fireEvent.click(screen.getByRole("button", { name: "2024-2025" }))

        expect(mock_use_players).toHaveBeenLastCalledWith({ season: 2024 })
    })
})

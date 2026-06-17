import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, test } from "vitest"

import Players from "../pages/Players"

function show_players(){
    render(
        <MemoryRouter>
            <Players/>
        </MemoryRouter>
    )
    
}

// get first guy in each ranking way.
function first_man(){
    const lst = screen.getAllByRole("link")
    return lst[0]
}

describe("Players page", () => {
    test("show players data", () => {
        //default ranking by score, 1st is KD
        show_players()

        expect(screen.getByText("Kevin Durant")).toBeInTheDocument()
    })

    test("Rebounds no problem", () => {
        show_players()

        fireEvent.click(screen.getByRole("button", { name: "Rebounds" }))

        expect(first_man()).toHaveAttribute("href", "/players/Dennis Rodman")
    })

    test("Assists no problem", () => {
        show_players()

        fireEvent.click(screen.getByRole("button", { name: "Assists" }))

        expect(first_man()).toHaveAttribute("href", "/players/Luka Doncic")
    })

    test("FGP no problem", () => {
        show_players()

        fireEvent.click(screen.getByRole("button", { name: "Field Goals Percentage" }))

        expect(first_man()).toHaveAttribute("href", "/players/Nikola Jokic")
    })

    test("FTP no problem", () => {
        show_players()

        fireEvent.click(screen.getByRole("button", { name: "Free Throws Percentage" }))

        expect(first_man()).toHaveAttribute("href", "/players/Damian Lillard")
    })

    test("Names no problem", () => {
        show_players()

        fireEvent.click(screen.getByRole("button", { name: "Name" }))

        expect(first_man()).toHaveAttribute("href", "/players/Damian Lillard")
    })
})

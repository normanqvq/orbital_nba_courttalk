import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, test } from "vitest"

import Teams from "../pages/Teams"

function show_teams(){
    render(
        <MemoryRouter>
            <Teams/>
        </MemoryRouter>
    )
}



describe("Teams page", () => {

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
})
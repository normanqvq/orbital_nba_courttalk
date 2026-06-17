import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { beforeEach, describe, expect, test, vi } from "vitest"
import Login from "../pages/Login"


// vi.mock runs early, so put mock_login here first
const mock_login = vi.hoisted(() => 
    vi.fn()
)

vi.mock("../hooks/useAuth", () => ({
    useAuth: () => ({
        login: mock_login,
        error: null,
    }),
}))

function show_login(){
    render(
        <MemoryRouter>
            <Login/>
        </MemoryRouter>
    )
}

function login(email: string, pw: string){
    show_login()

    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
        target: { value: email },
    })

    fireEvent.change(screen.getByPlaceholderText("Your password"), {
        target: { value: pw },
    })

    fireEvent.click(screen.getByRole("button", { name: "Log in" }))
}

describe("Login page", () => {

    // clear old calls before each test
    beforeEach(() => {
        mock_login.mockReset()
        mock_login.mockResolvedValue({ success: false })
    })

    test("show pw button works", () => {
        show_login()

        const pw = screen.getByPlaceholderText("Your password")
        expect(pw).toHaveAttribute("type", "password")

        // state changes click button: password(...) -> text(123)
        fireEvent.click(screen.getByRole("button", { name: "Show" }))
        expect(pw).toHaveAttribute("type", "text")

    })

    // check email and pw passed into login
    test("click login sends correct info", () => {
        login("test@test.com", "123456")

        expect(mock_login).toHaveBeenCalledWith("test@test.com", "123456")
    })

})

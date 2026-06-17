import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, test, vi } from "vitest"
import Signup from "../pages/Signup"


vi.mock("../hooks/useAuth", () => ({
    useAuth: () => ({
        signup: vi.fn(),
        error: null,
    }),
}))

function show_signup() {
    render(
        <MemoryRouter>
            <Signup />
        </MemoryRouter>
    )
}

function signup(pw: string, pw2: string) {
    show_signup()

    
    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
        target: { value: "test@test.com" },
    })

    fireEvent.change(screen.getByPlaceholderText("e.g. hoopsfan23"), {
        target: { value: "norman" },
    })

    fireEvent.change(screen.getByPlaceholderText("Min. 6 characters"), {
        target: { value: pw },
    })

    fireEvent.change(screen.getByPlaceholderText("Repeat your password"), {
        target: { value: pw2 },
    })

    fireEvent.click(screen.getByRole("button", { name: "Sign up" }))
}

describe("Signup page", () => {
    test("short pw shows error", () => {
        signup("123", "123")

        expect(screen.getByText("Password must be at least 6 characters.")).toBeInTheDocument()
    })

    test("different pw shows error", () => {
        signup("123456", "654321")

        expect(screen.getByText("Passwords do not match.")).toBeInTheDocument()
    })
})

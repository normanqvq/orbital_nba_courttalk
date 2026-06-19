import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { beforeEach, describe, expect, test, vi } from "vitest"
import Signup from "../pages/Signup"

const mock_signup = vi.hoisted(() =>
    vi.fn()
)


vi.mock("../hooks/useAuth", () => ({
    useAuth: () => ({
        signup: mock_signup,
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
        target: { value: "test1" },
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
    beforeEach(() => {
        mock_signup.mockReset()
        mock_signup.mockResolvedValue({ success: false })
    })

    test("short pw shows error", () => {
        signup("123", "123")

        expect(screen.getByText("Password must be at least 6 characters.")).toBeInTheDocument()
    })

    test("different pw shows error", () => {
        signup("123456", "654321")

        expect(screen.getByText("Passwords do not match.")).toBeInTheDocument()
    })

    test("can submit signup, send correct info", () => {
        signup("123456", "123456")

        expect(mock_signup).toHaveBeenCalledWith("test@test.com", "123456", "test1")
    })
})

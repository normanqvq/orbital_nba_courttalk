// Test for signup feature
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

function show_signup(){
    
}
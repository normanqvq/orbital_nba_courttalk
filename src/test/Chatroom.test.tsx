import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { beforeEach, describe, expect, test, vi } from "vitest"

import ChatRoom from "../pages/ChatRoom"
import type { chat_msg } from "../types"


// fake chat sys
const mock_chat = vi.hoisted(() => ({
    msg: [] as chat_msg[],
    send_msg: vi.fn()
}))

// fake logged-in user
vi.mock("../hooks/useAuth", () => ({
    useAuth: () => ({
        user: { id: "111" },
        loading: false
    })
}))


vi.mock("../hooks/useChat", () => ({
    useChat: () => ({
        msg: mock_chat.msg,
        online_count: 1,
        loading: false,
        send_msg: mock_chat.send_msg,
        del_for_all: vi.fn(),
        del_for_me: vi.fn()
    })
}))

vi.mock("../lib/supabase", () => ({
    default: {
        from: () => ({
            select: () => ({
                eq: () => ({
                    single: async () => ({
                        data: { username: "222" },
                        error: null
                    })
                })
            })
        })
    }
}))

// mock show page
function show_page() {
    render(
        <MemoryRouter initialEntries={["/chat/LAL"]}>
            <Routes>
                <Route path="/chat/:teamAbbr" element={<ChatRoom />} />
            </Routes>
        </MemoryRouter>
    )
}

describe("ChatRoom Page", () => {
    beforeEach(() => {
        mock_chat.msg = []
        mock_chat.send_msg.mockReset()
    })


    test("empty msg cannot send", () => {
        show_page()

        const input = screen.getByPlaceholderText("Type a message here...")

            // empty imput “ ”
        fireEvent.change(input, {
            target: { value: "   " }
        })

        fireEvent.click(screen.getByRole("button", { name: "Send" }))

        // no trigger
        expect(mock_chat.send_msg).not.toHaveBeenCalled()
    })

    test("send msg no problem", () => {
        show_page()

        const input = screen.getByPlaceholderText("Type a message here...")

        fireEvent.change(input, {
            target: { value: "I'm ur daddy!" }
        })

        fireEvent.click(screen.getByRole("button", { name: "Send" }))

        expect(mock_chat.send_msg).toHaveBeenCalledWith("I'm ur daddy!")
    })
})

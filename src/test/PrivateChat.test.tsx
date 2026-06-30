import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { beforeEach, describe, expect, test, vi } from "vitest"
import PrivateChat from "../pages/PrivateChat"


const mock_send_msg = vi.hoisted(() => vi.fn())

// mock 2 files func.
vi.mock("../hooks/useAuth", () => ({
    useAuth: () => ({
        user: { id: "me" },
        loading: false,
    }),
}))

vi.mock("../hooks/usePrivateChat", () => ({
    usePrivateChat: () => ({
        msg: [],
        loading: false,
        send_msg: mock_send_msg,
    }),
}))

// fake supabase here, no real db call, vitest auto search related table, don hv to decide by us
vi.mock("../lib/supabase", () => ({
    default: {
        from: (table: string) => {
            
            // find followers check if allowed to chat privately. if else for avoiding wrongly fetch data by mock
            if (table === "followers") {
                return {
                    select: () => ({
                        eq: () => ({
                            eq: () => ({
                                single: async () => ({ data: { id: "follow1" } }),
                            }),
                        }),
                    }),
                }
            } else {

                // profiles: only search by id, so 1 eq enough, same as supabase func. fetching others' profile.
                return {
                    select: () => ({
                        eq: () => ({
                            single: async () => ({
                                data: {
                                    id: 'pther',
                                    username: '111',
                                    avatar_url: null,
                                },
                            }),
                        }),
                    }),
                }
            }
        },
    },
}))


// mock page
function show_page(){
    render(
        <MemoryRouter initialEntries={["/dm/other"]}>
            <Routes>
                <Route path="/dm/:otherUserId" element={<PrivateChat />} />
            </Routes>
        </MemoryRouter>
    )
}

describe("PrivateChat Page", () => {
    beforeEach(() => {
        mock_send_msg.mockReset()
    })

    test("can send msg", async () => {
        show_page()

        const input = await screen.findByPlaceholderText("Type a message...")

        fireEvent.change(input, {
            target: { value: "111" }
        })

        fireEvent.click(screen.getByRole("button", { name: "Send" }))
        expect(mock_send_msg).toHaveBeenCalledWith("111")
    })

    test("cannot send empty msg", async () => {
        show_page()

        const input = await screen.findByPlaceholderText("Type a message...")

        fireEvent.change(input, {
            target: { value: " " }
        })

        fireEvent.click(screen.getByRole("button", { name: "Send" }))
        expect(mock_send_msg).not.toHaveBeenCalledWith() //cannot call (send empty msg)
    })

})

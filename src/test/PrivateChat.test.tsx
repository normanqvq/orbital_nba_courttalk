import { fireEvent, render, screen } from "@testing-library/react"
import { vi } from "vitest"
import PrivateChat from "../pages/PrivateChat"


const mock_send_msg = vi.hoisted(() => vi.fn())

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


vi.mock("../lib/supabase", () => ({
    default: {
        from: (table: string) => {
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




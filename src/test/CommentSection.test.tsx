import { fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, test, vi } from "vitest"
import CommentSection from "../components/CommentSection"

// buildup mockbox
const mock_box = vi.hoisted(() => ({
    user: { id: 'user1' } as { id: string } | null,
    comments: [],
    likes: [],

    
    add_comm: vi.fn(),
    del_comm: vi.fn(),
    like_comm: vi.fn(),
    unlike_comm: vi.fn(),
}))

vi.mock("../hooks/useAuth", () => ({
    useAuth: () => ({
        user: mock_box.user,
    }),
}))


function show_comm(){
    render(
        <CommentSection target_id = "g1" target_type = "game" />
    )
}

describe("CommentSection", () => {
    beforeEach(() => {
        mock_box.user = { id: 'user1' }
        mock_box.add_comm.mockReset()
        mock_box.add_comm.mockResolvedValue({ success: true })
    })

    test('guest cannot comment', () => {
        mock_box.user = null

        show_comm()

        expect(screen.getByText("Please login before commenting")).toBeInTheDocument()
    })

    test('can send comment', () => {
        show_comm()

        fireEvent.change(screen.getByPlaceholderText("Share your thoughts..."), {
            target : { value: "111" }
        })

        fireEvent.click(screen.getByRole("button", { name: "post "}))
        expect(mock_box.add_comm).toHaveBeenCalledWith("111")
    })
})
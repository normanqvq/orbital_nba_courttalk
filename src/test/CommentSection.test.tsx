import { fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, test, vi } from "vitest"
import CommentSection from "../components/CommentSection"

// buildup mockbox
const mock_box = vi.hoisted(() => ({
    user: { id: 'user1' } as { id: string } | null,
    comments: [],
    likes: [],


    add_comment: vi.fn(),
    del_comment: vi.fn(),
    like_comment: vi.fn(),
    unlike_comment: vi.fn(),
}))

vi.mock("../hooks/useAuth", () => ({
    useAuth: () => ({
        user: mock_box.user,
    }),
}))

// test useComments
vi.mock("../hooks/useComments", () => ({
    useComments: () => ({
        comment: mock_box.comments,
        likes: mock_box.likes,
        loading: false,
        error: null,

        add_comment: mock_box.add_comment,
        del_comment: mock_box.del_comment,
        like_comment: mock_box.like_comment,
        unlike_comment: mock_box.unlike_comment,
    }),
}))


// normally shows comm in page.
function show_comm(){
    render(
        <CommentSection target_id = "g1" target_type = "game" />
    )
}

describe("CommentSection", () => {

    beforeEach(() => {
        mock_box.user = { id: 'user1' }
        mock_box.add_comment.mockReset()
        mock_box.add_comment.mockResolvedValue({ success: true })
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

        fireEvent.click(screen.getByRole("button", { name: "Post"}))
        
        expect(mock_box.add_comment).toHaveBeenCalledWith("111")
    })
})
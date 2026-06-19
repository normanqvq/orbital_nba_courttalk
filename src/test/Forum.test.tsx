import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, test, vi } from "vitest"
import ForumPage from "../pages/Forum"

const mock_box = vi.hoisted(() => ({
    posts: [
        {
            id: "post1",
            author_id: "user1",
            author_name: "JAYSON",
            author_initials: "J",
            avatar_color: "#f97316",
            avatar_url: null,
            author_type: "user" as const,
            image_url: "https://example.com/post.png",
            title: "POST",
            body: "111",
            created_time: "2026-06-18T10:00:00Z",
            topics: ["hot-matches"],
            team_tags: ["PHI"],
            num_of_comments: 2,
            num_of_views: 10,
            num_of_likes: 5,
            num_of_shares: 0,
            is_pinned: false,
            is_hot: true,
            tags: [],
            is_deleted: false,
        },
    ],

    arts: [
        {
            id: "art1",
            user_id: "u2",
            author_name: "WILLIAM",
            author_initials: "W",
            avatar_color: "#3b82f6",
            avatar_url: null,
            image_url: "https://example.com/arts.png",
            title: "Article",
            body: "222",
            created_time: "2026-06-18T11:00:00Z",
            topics: ["off-court"],
            team_tags: ["LAL"],
            num_of_comments: 0,
            num_of_views: 1,
            num_of_likes: 1,
            is_pinned: false,
            is_hot: false,
            tags: [],
            is_deleted: false,
        }
    ]
}))

vi.mock("../hooks/usePosts", () => ({
    usePosts: () => ({
        posts: mock_box.posts,
        loading: false,
        error: null,
    }),
}))

vi.mock("../hooks/useArticles", () => ({
    useArticles: () => ({
        articles: mock_box.arts,
        loading: false,
        error: null,
    }),
}))

vi.mock("../components/RecommendPanel", () => ({
    default: () => <div></div>
}))

function show_forum(){
    render(
        <MemoryRouter>
            <ForumPage/>
        </MemoryRouter>
    )
    
}

describe("Forum page", () => {
    
    test("can see articles && posts", () => {
        show_forum()

        expect(screen.getByText("POST")).toBeInTheDocument()
        expect(screen.getByText("Article")).toBeInTheDocument()
    })

    test("only show posts", () => {
        show_forum()

        fireEvent.change(screen.getByRole("combobox"), {
            target: { value: "post" },
        })

        // use query as article should disappear
        expect(screen.queryByText("POST")).toBeInTheDocument()
        expect(screen.queryByText("Article")).not.toBeInTheDocument()
    })

    test("only show articles", () => {
        show_forum()


        fireEvent.change(screen.getByRole("combobox"), {
            target: { value: "article" },
        })

        expect(screen.queryByText("POST")).not.toBeInTheDocument()
        expect(screen.queryByText("Article")).toBeInTheDocument()
    })
})
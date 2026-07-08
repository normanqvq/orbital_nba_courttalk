import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, test, vi } from "vitest"
import ForumPage from "../pages/Forum"

const mock_box = vi.hoisted(() => ({

    // fake forum data
    posts: [
        {
            id: "post1",
            author_name: "Jayson",
            author_initials: "J",
            avatar_color: "#f97316",
            image_url: "https://example.com/post.png",
            title: "Jayson post",
            body: "Jason said sixers good",
            created_time: "2026-06-18T10:00:00Z",
            topics: ["hot-matches"],
            team_tags: ["PHI"],
            num_of_comments: 2,
            num_of_views: 10,
            num_of_likes: 5,
            is_pinned: false,
            is_hot: true
        },
    ],

    arts: [
        {
            id: "art1",
            author_name: "William",
            author_initials: "W",
            avatar_color: "#3b82f6",
            image_url: "https://example.com/arts.png",
            title: "William article",
            body: "William writes lakers news",
            created_time: "2026-06-18T11:00:00Z",
            topics: ["off-court"],
            team_tags: ["LAL"],
            num_of_comments: 0,
            num_of_views: 1,
            num_of_likes: 1,
            is_pinned: false,
            is_hot: false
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

// no test for recommend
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
    
    test("post and article no prob", () => {
        show_forum()

        expect(screen.getByText("Jayson post")).toBeInTheDocument()
        expect(screen.getByText("William article")).toBeInTheDocument()
    })

    test("post filter no prob", () => {
        show_forum()

        // change to post only
        fireEvent.change(screen.getByRole("combobox"), {
            target: { value: "post" },
        })

        expect(screen.queryByText("Jayson post")).toBeInTheDocument()
        expect(screen.queryByText("William article")).not.toBeInTheDocument()
    })

    test("article filter no prob", () => {
        show_forum()

        // now only article
        fireEvent.change(screen.getByRole("combobox"), {
            target: { value: "article" },
        })

        expect(screen.queryByText("Jayson post")).not.toBeInTheDocument()
        expect(screen.queryByText("William article")).toBeInTheDocument()
    })
})

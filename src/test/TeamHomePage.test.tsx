import { vi } from "vitest"

import { useTeam } from "../hooks/useTeam"


vi.mock("../hooks/usePlayers", () => ({
    usePlayers: () => ({ players: [] })
}))

vi.mock("../hooks/useGames", () => ({
    useGames: () => ({ games: [] })
}))

vi.mock("../hooks/usePosts", () => ({
    usePosts: () => ({ posts: [] })
}))

vi.mock("../hooks/useArticles", () => ({
    useArticles: () => ({ articles: [] })
}))

vi.mock("../hooks/useTeam")
const mock_use_team = vi.mocked(useTeam)
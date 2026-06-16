import { Link } from "react-router-dom"
import { FileText, Newspaper } from "lucide-react"
import { useRecommend } from "../hooks/useRecommend"
import type { posts, articles } from "../types"

type reco_item = { type: "post"; data: posts } | { type: "article"; data: articles }

function RecommendPanel() {
    const { reco_posts, reco_arts, loading } = useRecommend()

    if (loading) {
        return <div className="bg-court-panelSoft rounded-lg p-4 text-xs text-white/40">Loading recommendations...</div>
    }

    const show_reco: reco_item[] = []

    for (let i = 0; i < reco_posts.length && i < 3; i++) {
        show_reco.push({ type: "post", data: reco_posts[i] })
    }
    for (let i = 0; i < reco_arts.length && i < 2; i++) {
        show_reco.push({ type: "article", data: reco_arts[i] })
    }

    if (show_reco.length === 0) {
        return null
    }

    const reco_links = []

    for (let i = 0; i < show_reco.length; i++) {
        const r = show_reco[i]
        let link: string

        if (r.type === "post") {
            link = `/forum/${r.data.id}`
        } else {
            link = `/articles/${r.data.id}`
        }

        reco_links.push(
            <Link key={r.data.id} to={link} className="flex items-center gap-2 hover:bg-white/5 rounded px-2 py-1.5 transition-colors">

                {r.type === "post"
                    ? <FileText className="h-3.5 w-3.5 text-orange-400 shrink-0" />
                    : <Newspaper className="h-3.5 w-3.5 text-orange-400 shrink-0" />
                }
                
                <span className="text-[10px] text-orange-400 font-bold uppercase">{r.type}</span>
                <span className="text-xs text-white/60 line-clamp-1">{r.data.title}</span>

            </Link>
        )

    }

    return (
        <div className="bg-court-panelSoft rounded-lg p-4">

        <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white/70">
            <span className="h-2 w-2 rounded-full bg-orange-400 animate-pulse" />
            You may like...
        </h3>

        <div className="flex flex-col gap-2">
            {reco_links}
        </div>

        </div>
    )
}

export default RecommendPanel

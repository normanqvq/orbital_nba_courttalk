import { ArrowLeft, Clock, Eye, FileText, MessageCircle, Search, ThumbsUp } from "lucide-react"
import { useMemo, useState } from "react"

import { Link, useSearchParams } from "react-router-dom"

import type { posts, articles } from "../types"
import { usePosts } from "../hooks/usePosts"
import { useArticles } from "../hooks/useArticles"
import { rankArticles, rankPosts } from "../lib/searchPostAndArticle"

type SearchResult =
  | { type: "post"; item: posts; score: number }
  | { type: "article"; item: articles; score: number }

export default function SearchPostsAndArticlePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const submittedKeyword = searchParams.get("q") ?? ""
  const [keyword, setKeyword] = useState(submittedKeyword)
  const { posts, loading: posts_loading, error: posts_error } = usePosts()
  const { articles, loading: articles_loading, error: articles_error } = useArticles()

  const results = useMemo(() => {
    const post_results: SearchResult[] = rankPosts(posts, submittedKeyword).map((result) => ({
      type: "post",
      item: result.item as posts,
      score: result.score,
    }))

    const article_results: SearchResult[] = rankArticles(articles, submittedKeyword).map((result) => ({
      type: "article",
      item: result.item as articles,
      score: result.score,
    }))

    return [...post_results, ...article_results].sort((left, right) => {
      if(left.score !== right.score){
        return right.score - left.score
      }
      return new Date(right.item.created_time).getTime() - new Date(left.item.created_time).getTime()
    })
  }, [posts, articles, submittedKeyword])

  const hasSubmittedKeyword = submittedKeyword.trim().length > 0
  const postResultCount = results.filter((result) => result.type === "post").length
  const articleResultCount = results.filter((result) => result.type === "article").length

  function handleSubmit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanKeyword = keyword.trim()

    if (cleanKeyword) {
      setSearchParams({ q: cleanKeyword })
    } else {
      setSearchParams({})
    }
  }

  

  if (posts_loading || articles_loading) {
    return <div className="min-h-screen bg-black px-6 pt-[120px] text-white">Loading...</div>
  }

  if (posts_error || articles_error) {
    return <div className="min-h-screen bg-black px-6 pt-[120px] text-red-400">
      Error: {posts_error ?? articles_error}
    </div>
  }

  return (
    <main className="min-h-screen bg-black px-4 pb-12 pt-[100px] text-white sm:px-6">
      <section className="mx-auto max-w-[1100px]">
        <div className="rounded-lg bg-court-panelSoft">
          <div className="min-h-screen p-8">
            <header className="mb-6 flex flex-col gap-4 ">
              <div>
                <Link
                  to="/forum"
                  className="mb-4 inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-white/70 transition hover:bg-white/5 hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Link>
                <h1 className="font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Search Posts and Articles
                </h1>
              </div>

              <div className="flex flex-wrap gap-2 text-xs text-white/50">
                <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                  {posts.length} posts
                </span>
                <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                  {articles.length} articles
                </span>
              </div>
            </header>

            <form className="mb-5 flex flex-col gap-3 sm:flex-row" onSubmit={handleSubmit}>
              <label className="flex min-h-12 flex-1 items-center gap-3 rounded-lg border border-white/10 bg-black/25 px-4 text-white shadow-inner transition focus-within:border-orange-400/60 focus-within:bg-black/40">
                <Search className="h-5 w-5 shrink-0 text-orange-400" />
                <input
                  data-testid="post-search-input"
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  placeholder="Search by title, content, topic, or team"
                  className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/35"
                  autoFocus
                />
                
              </label>

              <button
                type="submit"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 text-sm font-bold text-white transition hover:bg-orange-400 active:scale-[0.98]"
                data-testid="post-search-submit"
              >
                <Search className="h-4 w-4" />
                Search
              </button>
            </form>

            {hasSubmittedKeyword && (
              <div className="mb-4 flex flex-col gap-3 rounded-lg border border-white/10 bg-black/20 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm text-white/55">
                  <span className="font-bold text-white">{results.length}</span>
                  <span> results for </span>
                  <span className="font-semibold text-orange-400">"{submittedKeyword}"</span>
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="rounded-md bg-white/10 px-2.5 py-1 text-white/60">
                    {postResultCount} posts
                  </span>
                  <span className="rounded-md bg-white/10 px-2.5 py-1 text-white/60">
                    {articleResultCount} articles
                  </span>
                </div>
              </div>
            )}

            {!hasSubmittedKeyword && (
              <div className="flex min-h-[320px] items-center justify-center rounded-lg border border-dashed border-white/10 bg-black/15 px-6 text-center">
                <div>
                  <Search className="mx-auto mb-3 h-8 w-8 text-white/25" />
                  <p className="text-sm font-semibold text-white/55">Search Court Talk content</p>
                </div>
              </div>
            )}

            {hasSubmittedKeyword && results.length === 0 && (
              <div className="flex min-h-[280px] items-center justify-center rounded-lg border border-dashed border-white/10 bg-black/15 px-6 text-center">
                <div>
                  <FileText className="mx-auto mb-3 h-8 w-8 text-white/25" />
                  <p className="text-sm font-semibold text-white/55">No matching posts or articles.</p>
                </div>
              </div>
            )}

            {hasSubmittedKeyword && results.length > 0 && (
              <div className="flex max-h-[720px] flex-col gap-2 overflow-y-auto pr-1">
                {results.map((result) => (
                  <SearchResultCard
                    key={`${result.type}-${result.item.id}`}
                    item={result.item}
                    content_type={result.type}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}





function SearchResultCard({ item, content_type }: { item: posts | articles; content_type: "post" | "article" }) {
  let link: string

  if (content_type === "post") {
    link = `/forum/${item.id}`
  } else {
    link = `/articles/${item.id}`
  }

  return (
    <Link to={link} className="block">
      <div className="flex gap-4 rounded-lg bg-court-panelSoft p-4 transition-colors hover:bg-white/5">

        <div
          className="mt-0.5 hidden h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-black text-white sm:flex"
          style={{ background: item.avatar_color }}
        >
          {item.author_initials}
        </div>


        <img
          src={item.image_url}
          alt={item.title}
          className="h-20 w-20 shrink-0 rounded-lg object-cover sm:h-24 sm:w-24"
        />

        <div className="min-w-0 flex-1">

          

          <h3 className="mb-1 line-clamp-1 text-sm font-bold leading-snug text-white/80">
            {item.title}
          </h3>

          <p className="mb-3 line-clamp-2 text-xs leading-relaxed text-white/45">
            {item.body}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/40">
            <span className="font-semibold text-white/70">{item.author_name}</span>
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {format_time(item.created_time)}</span>
            <span className="flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5" /> {item.num_of_comments}</span>
            <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {item.num_of_views}</span>
            <span className="flex items-center gap-1"><ThumbsUp className="h-3.5 w-3.5" /> {item.num_of_likes}</span>
          </div>

        </div>
      </div>
    </Link>
  )
}
function format_time(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (mins < 1) return "Just now"
  if (mins < 60) return `${mins} mins ago`
  if (hours < 24) return `${hours} hours ago`
  return `${days} days ago`
}

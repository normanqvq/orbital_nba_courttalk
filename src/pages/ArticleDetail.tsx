"use client"

import { useState } from "react"
import { ThumbsUp, MessageCircle, ArrowLeft, AlertTriangle } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import CommentSection from "../components/CommentSection"
import ReportModal from "../components/ReportModal"
import { useArticle } from "../hooks/useArticleDetail"

const baseStyle = "flex items-center gap-3 rounded-lg px-3 py-2.5 text-lg font-medium tracking-wide transition"
const activeStyle = "bg-white/10 text-orange-400 ring-1 ring-white/20"



export function ActionBar({likes, comments}: {likes: number, comments: number}) {
  const [liked, setLiked] = useState(false)


  function handleLike() {
    setLiked(v => !v)
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 backdrop-blur">
      <div className="mx-auto flex max-w-170 items-center justify-around px-4 py-3">
        <button
          type="button"
          onClick={handleLike}
          className={`${baseStyle} ${ liked
              ? "text-orange-400"
              : "text-white/40 hover:text-white/70"
          }`}
        >
          <ThumbsUp className="h-8 w-8" />
          {likes}
        </button>

        <button
          type="button"
          onClick={() => {
            document.getElementById("comment-section")?.scrollIntoView({ behavior: "smooth" })
          }}
          className={`${baseStyle} text-white/40 hover:text-white/70`}
        >
          <MessageCircle className="h-8 w-8" />
          {comments}
        </button>
      </div>
    </div>
  )
}

export default function ArticleDetail() {
const { article_id } = useParams()
const { article, loading, error } = useArticle(article_id)
const [show_report, set_show_report] = useState(false)

  if (loading) {
    return <main className="min-h-screen bg-black pt-30 px-6 text-white">Loading...</main>
  }
  
  if (error) {
    return <main className="min-h-screen bg-black pt-30 px-6 text-red-400">Error: {error}</main>
  }
  
  if (!article) {
    return <main className="min-h-screen bg-black pt-30 px-6 text-white">Article not found</main>
  }

  return (
    <main className="min-h-screen pb-24 bg-black pt-25">
      <section className="mx-auto max-w-170">
        <div className="relative rounded-[10px] bg-linear-to-r from-court-panelSoft via-court-panel to-court-panelSoft">
          
          <div className="min-h-screen  p-6 lg:p-8">

       
            <div className="mb-6 flex items-center justify-between">
              <Link
                    to="/forum"
                    className={`${baseStyle} text-white hover:text-white/90 hover:bg-white/5 font-bold inline-flex items-center gap-2`}
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
              </Link>

              <button onClick={() => set_show_report(true)} className="text-gray-500 hover:text-red-400 transition">
                <AlertTriangle size={18} />
              </button>
            </div>

          <div className="mb-4 flex items-center gap-3 text-sm text-white/90">
                      <Link to={`/userProfile/${article.user_id}`} className="flex items-center gap-2">
                        <div
                          className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-black text-white"
                          style={{ background: article.avatar_color }}
                        >
                          {article.author_initials}
                        </div>
                      </Link>
                      <span className="text-lg">{article.author_name}</span>
                      <span className="mx-1">•</span>
                      <span>{new Date(article.created_time).toLocaleString()}</span>
                   
                      <span className={`${baseStyle} py-0.5 px-2 text-[10px] rounded-full text-orange-400 ${activeStyle} mb-4 ml-auto inline-flex`}>
                        {article.topics }
                      </span>
                  </div>


            <h1 className="mb-4 text-2xl font-bold font-serif text-white leading-snug">
              {article.title}
            </h1>

            <img
              src={article.image_url}
              alt={article.title}
              className="mb-6 w-full h-full object-cover rounded-lg"
            />


            <div className="mb-6 flex flex-col gap-3 text-white/90 font-small">
              {article.body}
              
            </div>

            <div className="mb-5 h-px bg-white/10" />

            
            

          <div id="comment-section" className="mb-10">
            <CommentSection target_id={article.id} target_type="article" />
          </div>

            

          </div>
        </div>
      </section>
      <ActionBar
          likes={article.num_of_likes}
          comments={article.num_of_comments}
        />

      {show_report && (
        <ReportModal
          target_type="article"
          target_id={article.id}
          on_off={() => set_show_report(false)}
        />
      )}
    </main>
    
  )
}
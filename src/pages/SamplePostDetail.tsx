"use client"

import { useState } from "react"
import { ThumbsUp, MessageCircle, Share2, ArrowLeft } from "lucide-react"
import { Link } from "react-router-dom"
import CommentSection from "../components/CommentSection"

const baseStyle = "flex items-center gap-3 rounded-lg px-3 py-2.5 text-lg font-medium tracking-wide transition"
const activeStyle = "bg-white/10 text-orange-400 ring-1 ring-white/20"

const MOCK_POST = {
  id: "post_001",
  tag: "Hot Matches",
  title: "错哥你走吧，你已经不欠骑士了",
  source: "Simon Xu",
  timeAgo: "2 hr ago",
  image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&q=80",
  content: [
    "Today's NBA Eastern Conference Finals: the Knicks defeated the Cavaliers 130–93.",
    "The Knicks swept the Cavaliers 4–0 and returned to the NBA Finals for the first time in 27 years.",
    "According to stats, the Knicks became the first team in history to win three games by 20+ net points in a single postseason. (All three were actually 30+ point margins.)",
    "R1 vs. Hawks (G6): Knicks won 140–110 · R2 vs. Bucks (G5): Knicks won 128–97 · ECF vs. Cavs (G4): Knicks won 130–93.",
    "The atmosphere after the final buzzer reflected the emotion of the moment. Knicks players celebrated on the court while fans erupted both inside the arena and throughout New York City. Social media immediately exploded with reactions from former players, celebrities, and longtime fans who had waited decades to witness a Finals appearance again.",
    "While the Knicks' regular season was marked by ups and downs, their playoff performance has been nothing short of dominant. They have consistently outperformed expectations, showcasing a level of teamwork, resilience, and skill that has surprised many analysts and fans alike.",
    "Looking ahead, the Knicks will face the winner of the Western Conference Finals in the NBA Finals. The matchup is still to be determined, but given the Knicks' current form, they will enter the Finals with confidence and momentum. However, they will also need to prepare for a tough opponent who will be equally motivated to win the championship.",
    "The Knicks' historic run has already cemented their place in NBA history, and regardless of the outcome in the Finals, this team has given their fans unforgettable memories and a renewed sense of hope for the future.",
    "As we await the Finals matchup, one thing is clear: this Knicks team has defied expectations and shown that anything is possible in basketball. They have become a symbol of perseverance and determination, and their journey to the Finals will be remembered as one of the most remarkable stories in NBA history.",
    "There are still challenges ahead, and the NBA Finals will present an entirely different level of pressure. But after watching this team dominate three consecutive playoff rounds — including historic blowout victories against the Hawks, Bucks, and Cavaliers — it is impossible to dismiss what they have become.",
    
  ],
  likes: 40,
  comments: 60,
  shares: 20,
}

export function ActionBar() {
  const [liked, setLiked] = useState(false)
  const [likes, setLikes] = useState(MOCK_POST.likes)

  function handleLike() {
    setLiked(v => !v)
    setLikes(n => liked ? n - 1 : n + 1)
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 backdrop-blur">
      <div className="mx-auto flex max-w-[680px] items-center justify-around px-4 py-3">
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
          {MOCK_POST.comments}
        </button>

        <button
          type="button"
          className={`${baseStyle} text-white/40 hover:text-white/70`}
        >
          <Share2 className="h-8 w-8" />
          {MOCK_POST.shares}
        </button>
      </div>
    </div>
  )
}

export default function PostDetail() {
  

  return (
    <main className="min-h-screen pb-24 bg-black pt-[100px]">
      <section className="mx-auto max-w-[680px]">
        <div className="relative rounded-[10px] bg-gradient-to-r from-court-panelSoft via-court-panel to-court-panelSoft">
          
          <div className="min-h-screen  p-6 lg:p-8">

       
            <div className="mb-6 flex items-center justify-between">
              <Link
                    to="/forum"
                    className={`${baseStyle} text-white hover:text-white/90 hover:bg-white/5 font-bold inline-flex items-center gap-2`}
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
              </Link>

              
            </div>

   
            <span className={`${baseStyle} py-0.5 px-2 text-[10px] rounded-full text-orange-400 ${activeStyle} mb-4 inline-flex`}>
              {MOCK_POST.tag}
            </span>


            <h1 className="mb-4 text-2xl font-bold font-serif text-white leading-snug">
              {MOCK_POST.title}
            </h1>

            <img
              src={MOCK_POST.image}
              alt={MOCK_POST.title}
              className="mb-6 w-full h-48 object-cover rounded-lg"
            />


            <div className="mb-6 flex flex-col gap-3">
              {MOCK_POST.content.map((p, i) => (
                <p key={i} className="text-sm text-white/60 leading-relaxed">{p}</p>
              ))}
            </div>

            <div className="mb-5 h-px bg-white/10" />

            
            

          <div id="comment-section" className="mb-10">
            <CommentSection target_id={MOCK_POST.id} target_type="post" />
          </div>

            

          </div>
        </div>
      </section>
      <ActionBar />

      
    </main>
    
  )
}
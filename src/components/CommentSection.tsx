import { useState } from 'react'
import { useComments } from '../hooks/useComments'
import { useAuth } from '../hooks/useAuth'
import type { comments } from '../types'
import { ThumbsUp, Filter, AlertTriangle } from 'lucide-react'
import ReportModal from './ReportModal'

interface comment_sec{
    target_id : string
    target_type : string
}
//showing '1h ago' but not '10:33am'
function time_passed(timestamp: string){
    const now = new Date()
    const past = new Date(timestamp)
    const diff = Math.floor( (now.getTime() - past.getTime()) / 1000) // ms --> s

    if (diff < 60) {
        return 'just now'
    } else if (diff < 3600) {
        return Math.floor(diff / 60) + 'm ago'
    } else if (diff < 86400) {
        return Math.floor(diff / 3600) + 'h ago'
    } else if (diff < 604800){
        return Math.floor(diff / 86400) + 'd ago'
    }

    return past.toLocaleDateString() // show dates more than 7 days
}


function CommentSection({target_id, target_type} : comment_sec){
    const { comment, likes, loading, error, add_comment, del_comment, like_comment, unlike_comment } = useComments ({target_id, target_type})
    const { user } = useAuth() //js get user from Auth

    const [input, set_input] = useState("")
    const [show_success, set_show_success] = useState(false) //initially don't show
    const [reply_to, set_reply_to] = useState<string | null>(null) // which comment we're replying to
    const [reply_input, set_reply_input] = useState("")
    const [sort_mode, set_sort_mode] = useState<'top' | 'latest'>('latest')
    const [report_target, set_report_target] = useState<string | null>(null)

    async function handle_submit(){
        if (input.trim() === '') return

        const result = await add_comment(input) 

        if(result.success){
            set_input("") // clear up when successful
            set_show_success(true)
            setTimeout (() => set_show_success(false), 1000) //1000ms
        }
    }

    // find TOP COMMENT (only top-level comments, not replies)
    let top_comment_id = ""
    let top_like_count = 0

    for (let i = 0; i < comment.length; i++){
        if (comment[i].parent_id !== null) {
            continue //skip
        }
        let count = 0
        for (let j = 0; j < likes.length; j++){
            if (likes[j].comment_id === comment[i].id){
                count ++
            }
        }
        if (count > top_like_count){
            top_like_count = count
            top_comment_id = comment[i].id
        }
    }
    
    const top_comments = []
    const replies: { [key: string]: comments[] } = {} // parent_id -> its replies
    // reply --> dictionary; key --> parentcomment's id; value --> array

    for (let i = 0; i < comment.length; i++) {
        if (comment[i].parent_id === null) {
            top_comments.push(comment[i])
        } else {
            const par_id = comment[i].parent_id as string // parents id
            if (!replies[par_id]) {
                replies[par_id] = []
            }
            replies[par_id].push(comment[i])
        }
    }

    // handle reply submit
    async function handle_reply(parent_id: string) {
        if (reply_input.trim() === '') return

        const result = await add_comment(reply_input, parent_id)
        
        if (result.success) {
            set_reply_input("")
            set_reply_to(null)
        }
    }

    // check if a comment can be replied to (max 2 levels)
    function can_reply(c: comments) {
        if (c.parent_id === null) return true // top-level -> always can reply

        // it's a reply -- check if its parent is top-level
        for (let i = 0; i < comment.length; i++) {
            if (comment[i].id === c.parent_id) {
                if (comment[i].parent_id === null) {
                    return true   // 2nd layer, can reply
                } else {
                    return false  // 3rd layer, cannot reply
                }
            }
        }

        return false
    }


    // reddit styled level: 0 = top, 1 = first reply, 2 = second reply
    function render_comment(c: comments, level: number) {
        let like_count = 0
        let user_liked = false
        for (let j = 0; j < likes.length; j++) {
            if (likes[j].comment_id === c.id) {
                like_count++
                if (user && likes[j].user_id === user.id) {
                    user_liked = true
                }
            }
        }

        return (
            <div key = {c.id} className = {level === 0 ? "border-b border-gray-700 py-3 flex gap-3" : level === 1 ? "py-2 flex gap-3 ml-8 border-l-2 border-gray-600 pl-4" : "py-2 flex gap-3 ml-16 border-l-2 border-gray-600 pl-4"}>

                <div className = {c.id === top_comment_id && top_like_count > 0
                    ? "w-8 h-8 rounded-full bg-yellow-400/40 flex items-center justify-center text-white text-sm font-bold border border-yellow-500/60 overflow-hidden"
                    : "w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white text-sm font-bold overflow-hidden"
                }>
                    {c.profiles?.avatar_url ? (
                        <img src = {c.profiles.avatar_url} className = "w-full h-full object-cover" />
                    ) : (
                        c.profiles?.username?.charAt(0).toUpperCase() || "?"
                    )}
                </div>


                <div className = "flex-1">
                    <div className = "flex justify-between">
                        <div className = "flex items-center gap-2">
                            <span className = "text-gray-400 text-sm">{c.profiles?.username}</span>
                            {c.id === top_comment_id && top_like_count > 0 && (
                                <span className = "bg-yellow-600 text-white text-xs px-2 py-0.5 rounded border border-yellow-400 font-bold">TOP COMMENT</span>
                            )}
                        </div>
                        <span className = "text-gray-500 text-xs">{time_passed(c.created_at)}</span>
                    </div>
                    {level > 0 && c.parent_id && (
                        <p className = "text-gray-500 text-xs mt-1">↳ replying to {
                            (() => {
                                let par_name = ''
                                for (let k = 0; k < comment.length; k++) {
                                    if (comment[k].id === c.parent_id) {
                                        par_name = comment[k].profiles!.username
                                        break
                                    }
                                }
                                return par_name
                            })()
                        }</p>
                    )}
                    <p className = "text-white mt-2 whitespace-pre-wrap">{c.body}</p>

                    <div className = "flex items-center mt-2">
                        <button
                            onClick = {() => {
                                if (!user) return

                                if (user_liked) {
                                    unlike_comment(c.id)
                                } else {
                                    like_comment(c.id)
                                }
                            }}
                            className = {user_liked ? "text-orange-400 text-sm mr-4" : "text-gray-400 text-sm mr-4"}
                        >
                            <span className = "flex items-center gap-1"><ThumbsUp size = {14} /> {like_count}</span>
                        </button>
                        
                        {user && can_reply(c) && (
                            <button onClick = {() => { set_reply_to(c.id); set_reply_input("") }} className = "text-gray-400 text-sm mr-4">
                                Reply
                            </button>
                        )}

                        {user && user.id === c.user_id && (
                            <button onClick = {() => del_comment(c.id)} className = "text-red-400 text-sm">
                                Delete
                            </button>
                        )}

                        {user && (
                            <button onClick = {() => set_report_target(c.id)} className = "text-gray-500 hover:text-gray-300 text-sm ml-2">
                                <AlertTriangle size = {14} />
                            </button>
                        )}

                    </div>

                    {/* reply input box */}
                    {reply_to === c.id && (
                        <div className = "mt-3">
                            <textarea
                                value = {reply_input}
                                onChange = {(e) => set_reply_input(e.target.value)}
                                placeholder = {`Reply to ${c.profiles?.username || "user"}...`}
                                className = "w-full bg-gray-800 text-white p-2 rounded border border-gray-700 text-sm"
                                rows = {2}
                            />
                            <div className = "flex gap-2 mt-1">
                                <button onClick = {() => handle_reply(c.id)}
                                    disabled = {reply_input.trim() === ""}
                                    className = {reply_input.trim() === "" ? "bg-gray-600 text-gray-400 px-3 py-1 rounded text-sm" : "bg-orange-500 text-white px-3 py-1 rounded text-sm"}>
                                    Reply
                                </button>
                                <button onClick = {() => set_reply_to(null)} className = "text-gray-400 text-sm px-3 py-1">
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        )
    }

    // sort top-level comments based on mode
    if (sort_mode === 'top') {
        top_comments.sort((a, b) => {
            let a_likes = 0
            let b_likes = 0
            for (let j = 0; j < likes.length; j++) {
                if (likes[j].comment_id === a.id) {
                    a_likes++
                }

                if (likes[j].comment_id === b.id) {
                    b_likes++
                }

            }
            return b_likes - a_likes
        })
    } else {
        top_comments.sort((a, b) => {
            if (b.created_at > a.created_at) {
                return 1
            }

            if (b.created_at < a.created_at) {
                return -1
            }

            return 0
        })
    }

    // nesting comments
    const comment_list = []
    for (let i = 0; i < top_comments.length; i++) {
        comment_list.push(render_comment(top_comments[i], 0))

        const sub = replies[top_comments[i].id] || []
        for (let j = 0; j < sub.length; j++) {
            comment_list.push(render_comment(sub[j], 1))

            const sub_2 = replies[sub[j].id] || []
            for (let k = 0; k < sub_2.length; k++) {
                comment_list.push(render_comment(sub_2[k], 2))
            }
        }
    }


    // decide what to show for input area
    let input_area
    if (user) {
        input_area = (
            <div className = "mb-3">
                <textarea
                    value = {input}
                    onChange = {(e) => set_input(e.target.value)}
                    placeholder = "Share your thoughts..."
                    className = "w-full bg-gray-800 text-white p-3 rounded-lg border border-gray-700"
                    rows = {3}
                />

                <button onClick = {handle_submit} 
                        disabled = {input.trim() === ""}
                        className = {input.trim() === "" ? "mt-2 bg-gray-600 text-gray-400 px-4 py-2 rounded-lg" : "mt-2 bg-orange-500 text-white px-4 py-2 rounded-lg"}>
                    Post
                </button>

            </div>
        )
    } else {
        input_area = (
            <p className = "text-gray-400 mb-6">Please login before commenting</p>
        )
    }

    if(loading) {
        return <p className = "text-gray-400">Loading comments...</p>
    }

    


    return(
    <>
        <div className = "mt-6">
            <h3 className = "text-white text-lg font-bold mb-4">{comment.length} Comments</h3>

            {input_area}

            {show_success && <p className = "text-green-400">Comment Posted!</p>}

            {error && <p className = "text-red-400 mb-4">{error}</p>}

            <div className = "flex items-center gap-2 mb-2">

                <div className = "flex items-center gap-1.5 text-xs text-white/40">
                    <Filter size = {14} />
                    Sort by:
                </div>

                <button
                    onClick = {() => set_sort_mode('top')}
                    className = {sort_mode === 'top'
                        ? "rounded-lg px-3 py-2 text-sm font-medium bg-white/10 text-orange-400 ring-1 ring-white/20"
                        : "rounded-lg px-3 py-2 text-sm font-medium text-white/40 hover:bg-white/5"}>
                    Hot
                </button>

                <button
                    onClick = {() => set_sort_mode('latest')}
                    className = {sort_mode === 'latest'
                        ? "rounded-lg px-3 py-2 text-sm font-medium bg-white/10 text-orange-400 ring-1 ring-white/20"
                        : "rounded-lg px-3 py-2 text-sm font-medium text-white/40 hover:bg-white/5"}>
                    New
                </button>

            </div>

            <div className = "max-h-88 overflow-y-auto">
                {comment_list}
            </div>

        </div>

        {report_target && (
            <ReportModal
                target_type = "comment"
                target_id = {report_target!}
                on_off = {() => set_report_target(null)}
            />
        )}
    </>
    )
}

export default CommentSection

// Next Next version in M2/3 : Add avatar, if no avatar, then first letter+ orange bas
// Finished by milestone2(already done)

import { useState } from 'react'
import { useComments } from '../hooks/useComments'
import { useAuth } from '../hooks/useAuth'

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
    const { comment, loading, error, add_comment, del_comment } = useComments ({target_id, target_type})
    const { user } = useAuth() //js get user from Auth

    const [input, set_input] = useState("")
    const [show_success, set_show_success] = useState(false) //initially don't show

    async function handle_submit(){
        if (input.trim() === '') return

        const result = await add_comment(input) 

        if(result.success){
            set_input("") // clear up when successful
            set_show_success(true)
            setTimeout (() => set_show_success(false), 1000) //1000ms
        }
    }

    const comment_list = []
    for (let i = 0; i < comment.length; i++) {
        comment_list.push(
            <div key = {comment[i].id} className = "border-b border-gray-700 py-4 flex gap-3">

                <div className = 'w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white text-sm font-bold'>
                    { comment[i].profiles?.username?.charAt(0).toUpperCase() || "?" }
                </div>

                <div className = "flex-1">
                    <div className = "flex justify-between">
                        <span className = "text-gray-400 text-sm">{comment[i].profiles?.username}</span>  {/* use?. --> profile === null, no error*/}
                        <span className = "text-gray-500 text-xs">{time_passed(comment[i].created_at)}</span>
                    </div>
                    <p className = "text-white mt-2">{comment[i].body}</p>

                    {user && user.id === comment[i].user_id && (
                        <button onClick = {() => del_comment(comment[i].id)} className = "text-red-400 text-sm mt-2">
                            Delete
                        </button>
                    )}
                </div>
                
            </div>
        )
    }


    // decide what to show for input area
    let input_area
    if (user) {
        input_area = (
            <div className = "mb-6">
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
        <div className = "mt-6">
            <h3 className = "text-white text-lg font-bold mb-4">{comment.length} Comments</h3>

            {input_area}

            {show_success && <p className = "text-green-400">Comment Posted!</p>}

            {error && <p className = "text-red-400 mb-4">{error}</p>}

            {comment_list}
        </div>
    )
}

// likes + duplicated layers reply + TOP COMMENT
export default CommentSection
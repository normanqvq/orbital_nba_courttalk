import { useState, useEffect } from 'react'
import { useNavigate } from "react-router-dom"
import { ImageIcon } from "lucide-react"
import supabase from "../lib/supabase"
import { useAuth } from "../hooks/useAuth"
import { usePosts } from "../hooks/usePosts"
import { useArticles } from "../hooks/useArticles"
import { teams } from "../lib/constants"

const topics = ["hot-matches", "hot-events", "off-court"]

export function SendRead(){
    const { user } = useAuth()
    const { send_post } = usePosts()
    const { send_article } = useArticles()
    const navi = useNavigate()


    const [type, set_type] = useState<"post" | "article">("post")
    const [is_admin, set_is_admin] = useState(false)

    const [title, set_title] = useState("")
    const [body, set_body] = useState("")
    const [img_url, set_img_url] = useState("")
    
    const [sel_topics, set_sel_topics] = useState<string[]>([])
    const [sel_teams, set_sel_teams] = useState<string[]>([])

    const [submit, set_submit] = useState(false)
    const [upload, set_upload] = useState(false)
    const [sel_tags, set_sel_tags] = useState<string[]>([])
    const [new_tag, set_new_tag] = useState("")
    const [team_search, set_team_search] = useState("")

    // checkif admin
    useEffect(() => {
        if (!user) return

        async function check_admin(){
            const { data: admin } = await supabase.from('profiles').select('is_admin').eq('id', user!.id).single()
            if (admin) {
                set_is_admin(admin.is_admin)
            }
        }

        check_admin()
        
    },[user])

    const [upl_err_msg, set_upl_err_msg] = useState("")

    async function upload_img(file: File) {
        set_upload(true)
        set_upl_err_msg("")

        const path = `${user!.id}/post-images/${Date.now()}-${file.name}` // will not cover the prev img, as given new name.
        const { error: upl_err } = await supabase.storage.from('avatars').upload(path,file, { upsert: true })

        if (upl_err) {
            console.error('upload failed:', upl_err.message)
            set_upl_err_msg("Upload failed, please try again.")
            set_upload(false)
            return
        }

        const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path)
        set_img_url(publicUrl)
        set_upload(false)
    }

    async function handle_submit(){
        if (!title.trim() || !body.trim()) {
            return
        }

        set_submit(true)

        if (type === "article") {
            const { success } = await send_article(title, body, img_url, sel_topics, sel_teams, sel_tags)

            if (!success) {
                set_submit(false)
                return
            }
        // else -> type === "post"  
        } else {
            const { success } = await send_post(title, body, img_url, sel_topics, sel_teams, sel_tags)

            if (!success) {
                set_submit(false)
                return
            }
        }

        set_submit(false)

        navi("/forum")

        
    }

    const topic_but = []
    for (let i = 0; i < topics.length; i++) {
        const t = topics[i]
        topic_but.push(
            <button
                key = {t}
                type = 'button'

                onClick = {() => {
                    if (sel_topics.includes(t)) {
                        const new_topics = []
                        for (let j = 0; j < sel_topics.length; j++) {
                            if (sel_topics[j] !== t) {
                                new_topics.push(sel_topics[j])
                            }
                        }
                        set_sel_topics(new_topics)
                    } else {
                        set_sel_topics([...sel_topics, t])
                    }
                }}

                className = {`px-3 py-1.5 rounded-full text-sm font-semibold border transition ${sel_topics.includes(t) ? "bg-orange-500 border-orange-500 text-white" : "border-gray-600 text-white/50 hover:border-orange-500"}`}>
                    {t}
            </button>
        )
    }

    const team_tags = []
    for (let i = 0; i < sel_teams.length; i++) {
        const abbr = sel_teams[i]
        team_tags.push(
            <span key = {abbr} className = "flex items-center gap-1 bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full">

                {abbr}

                <button type = "button" onClick = {() => {
                    const new_teams = []
                    for (let j = 0; j < sel_teams.length; j++) {
                        if (sel_teams[j] !== abbr) new_teams.push(sel_teams[j])
                    }
                    set_sel_teams(new_teams)
                }}>✕</button>

            </span>
        )
    }

    const team_results = []
    const team_entries = Object.entries(teams)

    for (let i = 0; i < team_entries.length; i++) {
        const abbr = team_entries[i][0]
        const team = team_entries[i][1]

        if (!team.name.toLowerCase().includes(team_search.toLowerCase())) continue
        if (sel_teams.includes(abbr)) continue

        team_results.push(
            <button key = {abbr} type = "button"
                onClick = {() => { 
                    set_sel_teams([...sel_teams, abbr])
                    set_team_search("") 
                }}

                className = "w-full text-left px-4 py-2 text-sm text-white hover:bg-gray-800">
                {team.name}
            </button>
        )

    }

    const tag_but = []
    for (let i = 0; i < sel_tags.length; i++) {
        const tag = sel_tags[i]

        tag_but.push(
            <div key = {tag} className = 'flex items-center gap-1 bg-gray-700 text-white text-xs font-semibold px-3 py-1 rounded-full'>
                #{tag}
                <button type = "button" onClick = {() => {

                    const new_tags = []
                    for (let j = 0; j < sel_tags.length; j++) {

                        if (sel_tags[j] !== tag) {
                            new_tags.push(sel_tags[j])
                        }

                    }
                    set_sel_tags(new_tags)

                }}>✕</button>

            </div>
        )
    }

    return (
        <div className='min-h-screen bg-gray-950 pt-25 pb-10'>
            <div className='mx-auto max-w-170 p-6'>
                <div className='bg-court-panel rounded-xl p-8'>
                    <h1 className = "text-white text-2xl font-bold mb-6">{is_admin ? "Create Posts And Articles" : "Create a Post"}</h1>

                    {/* post && article toggle */}
                    {is_admin && (
                        <div className='flex mb-6 bg-gray-800 rounded-full p-1'>
                            <button
                                className = {`flex-1 py-2 rounded-full text-sm font-bold transition ${type === "post" ? "bg-orange-500 text-white" : "text-white/50"}`}
                                onClick = {() => set_type("post")}
                            >Post</button>

                            <button 
                                className = {`flex-1 py-2 rounded-full text-sm font-bold transition ${type === "article" ? "bg-orange-500 text-white" : "text-white/50"}`}
                                onClick = {() => set_type("article")}
                            >Article</button>

                        </div>
                    )}

                    {/* title input */}
                    <div className='mb-4'>
                        <label className = 'text-white/70 text-base font-semibold mb-2 block'>Title</label>
                        <input
                            type = 'text'
                            placeholder = 'Give your post a title...'
                            value = {title}
                            onChange={(e) => set_title(e.target.value)}
                            className='w-full bg-black text-white rounded-lg px-4 py-3 text-sm outline-none placeholder:text-white/30'/>

                    </div>

                    {/* body input */}
                    <div>
                        <label className='text-white/70 text-base font-semibold mb-2 block'>Body content</label>
                        <textarea
                            placeholder="What's on your mind?"
                            value = {body}
                            onChange = {(e) => set_body(e.target.value)}
                            rows = {5}
                            className='w-full bg-black text-white rounded-lg px-4 py-3 text-sm outline-none placeholder:text-white/30 resize-none'/>
                    </div>

                    {/* upload post image */}
                    <div className = "mb-4">
                        <label className = "text-white/70 text-base font-semibold mb-2 block">Post image</label>

                        <input type = "file" accept = "image/*" className = "hidden"
                            id = "post_img_input"
                            onChange = {(e) => {
                                if (e.target.files && e.target.files[0]) {
                                    upload_img(e.target.files[0])
                                }
                            }}
                        />

                        {img_url ? (
                            <label htmlFor = "post_img_input" className = "cursor-pointer block"> {/* can change photos by click now one */}
                                <img src = {img_url} className = "w-full h-full object-cover rounded-lg" />
                            </label>
                        ) : (
                            <label htmlFor = "post_img_input"
                                className = "cursor-pointer flex flex-col items-center justify-center gap-2 w-full h-36 border-2 border-dashed border-gray-600 text-gray-300 rounded-lg hover:border-orange-500 hover:text-orange-400">
                                <ImageIcon size = {32} />
                                <span className = "text-base font-bold">{upload ? "Uploading..." : "Upload Post Images"}</span>
                            </label>
                        )}

                        {upl_err_msg && <p className = "text-red-400 text-sm mt-2">{upl_err_msg}</p>}
                    </div>

                    {/* sel tag */}
                    <div className='mb-4 mt-4'>
                        <label className='text-white/70 text-base font-semibold mb-2 block'>Topics</label>
                        <div className='flex gap-2 flex-wrap'>
                            {topic_but}
                        </div>

                    </div>

                    {/* team tags */}
                    <div className = "mb-4">
                        <label className = "text-white/70 text-base font-semibold mb-2 block">Team Tags</label>

                        {/* selected teams */}
                        <div className = "flex gap-2 flex-wrap mb-2">
                            {team_tags}
                        </div>

                        {/* input */}
                        <input
                            type = "text"
                            placeholder = "Search a team..."
                            value = {team_search}
                            onChange = {(e) => set_team_search(e.target.value)}
                            className = "w-full bg-black border border-gray-600 text-white px-4 py-3 rounded-lg outline-none placeholder:text-white/30 text-sm mb-2"
                        />

                        {/* results */}
                        {team_search.trim() && (
                            <div className = "bg-gray-900 rounded-lg border border-gray-700 max-h-40 overflow-y-auto">
                                {team_results}
                            </div>
                        )}
                    </div>

                    {/* self-added tags */}
                    <div className='mb-6'>
                        <label className='text-white/70 text-base font-semibold mb-2 block'>Tags</label>

                        {/* alr added tags */}
                        <div className = 'flex gap-2 flex-wrap mb-2'>
                            {tag_but}
                        </div>

                        {/* add new tag */}
                        <div className = 'flex gap-2'>
                            <input type = "text"
                                placeholder = 'Add a tag...'
                                value = {new_tag}

                                onChange = {(e) => set_new_tag(e.target.value)}

                                onKeyDown = {(e) => {
                                    const tag = new_tag.trim()
                                    if (e.key === "Enter" && tag && !sel_tags.includes(tag)) {
                                        set_sel_tags([...sel_tags, tag])
                                        set_new_tag("")
                                    }
                                }}
                                className = "flex-1 bg-black border border-gray-600 text-white px-4 py-2 rounded-lg outline-none placeholder:text-white/30 text-sm"
                            />
                            <button type = "button"

                                onClick = {() => {
                                    const tag = new_tag.trim()

                                    if (!tag || sel_tags.includes(tag)) {
                                        return
                                    } // tag cannot repeat

                                    set_sel_tags([...sel_tags, tag])
                                    set_new_tag("")
                                }}

                                className = "bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-orange-400">
                                Add
                            </button>
                        </div>
                    </div>

                    {/* cancel && publish */}
                    <div className = "flex justify-end gap-3 mt-6">
                        <button type = "button"

                            onClick = {() => navi("/forum")}
                            className = "px-4 py-2 text-white border border-gray-600 rounded-lg hover:border-white">
                            Cancel

                        </button>

                        <button type = "button"

                            onClick = {handle_submit}
                            disabled = {submit || upload}
                            className = "px-4 py-2 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-400 disabled:opacity-50">
                            {upload ? "Waiting for image..." : submit ? "Publishing..." : `Publish ${type === "article" ? "Article" : "Post"}`}
                            
                        </button>
                    </div>



                </div>
            </div>
        </div>
    )

    

}

export default SendRead

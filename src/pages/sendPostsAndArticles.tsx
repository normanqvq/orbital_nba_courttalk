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

    async function upload_img(file: File) {
        set_upload(true)

        const path = `${user!.id}/post_image`
        const { error: upl_err } = await supabase.storage.from('avatars').upload(path,file, { upsert: true })

        if (upl_err) {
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

    return (
        <div className='min-h-screen bg-gray-950 pt-25 pb-10'>
            <div className='mx-auto max-w-170 p-6'>
                <div className='bg-court-panel rounded-xl p-8'>
                    <h1 className = "text-white text-2xl font-bold mb-6">Create Posts And Articles</h1>

                    {/* Toggle articles and posts */}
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

                    {/* Title && Body */}
                    <div className='mb-4'>
                        <label className = 'text-white/70 text-base font-semibold mb-2 block'>Title</label>
                        <input
                            type = 'text'
                            placeholder = 'Give your post a title...'
                            value = {title}
                            onChange={(e) => set_title(e.target.value)}
                            className='w-full bg-black text-white rounded-lg px-4 py-3 text-sm outline-none placeholder:text-white/30'/>

                    </div>

                    <div>
                        <label className='text-white/70 text-base font-semibold mb-2 block'>Body content</label>
                        <textarea
                            placeholder="What's on your mind?"
                            value = {body}
                            onChange = {(e) => set_body(e.target.value)}
                            rows = {5}
                            className='w-full bg-black text-white rounded-lg px-4 py-3 text-sm outline-none placeholder:text-white/30 resize-none'/>
                    </div>

                    {/* Upload file image */}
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
                            <img src = {img_url} className = "w-full h-36 object-cover rounded-lg" />
                        ) : (
                            <label htmlFor = "post_img_input"
                                className = "cursor-pointer flex flex-col items-center justify-center gap-2 w-full h-36 border-2 border-dashed border-gray-600 text-gray-300 rounded-lg hover:border-orange-500 hover:text-orange-400">
                                <ImageIcon size = {32} />
                                <span className = "text-base font-bold">{upload ? "Uploading..." : "Upload Post Images"}</span>
                            </label>
                        )}
                    </div>



                </div>
            </div>
        </div>
    )

    

}

export default SendRead
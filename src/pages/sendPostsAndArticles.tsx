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
        <div className='min-h-screen bg-gray-950 pb-10'>
            <div className='mx-auto max-w-170 p-6'>
                
            </div>
        </div>
    )

    

}

export default SendRead
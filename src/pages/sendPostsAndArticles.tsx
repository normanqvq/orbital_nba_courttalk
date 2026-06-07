import { useState, useEffect } from 'react'
import { useNavigate } from "react-router-dom"
import { ImageIcon } from "lucide-react"
import supabase from "../lib/supabase"
import { useAuth } from "../hooks/useAuth"
import { usePosts } from "../hooks/usePosts"
import { useArticles } from "../hooks/useArticles"
import { teams } from "../lib/constants"

const topics = ["hot-matches", "hot-events", "off-court"]

export default function send_read(){
    const { user } = useAuth()
    const { send_post } = usePosts
    const { send_article } = useArticles()
    const navigate = useNavigate()


    const [type, set_type] = useState<"post" | "article">("post")
    const [is_admin, set_is_admin] = useState(false)

    const [title, set_title] = useState("")
    const [body, set_body] = useState("")
    const [image_url, set_image_url] = useState("")
    
    const [sel_topics, set_sel_topics] = useState<string[]>([])
    const [sel_teams, set_sel_teams] = useState<string[]>([])

    const [submit, set_submit] = useState(false)
    const [upload, set_upload] = useState(false)

}
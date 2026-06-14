import { useState, useEffect } from 'react'
import supabase from '../lib/supabase'
import { useReports } from '../hooks/useReports'
import type { reports } from '../types'
import { ChevronRight, ChevronDown, Trash2, XCircle, Megaphone, ShieldAlert, BookX, MoreHorizontal, FileText, MessageSquare, Tag } from 'lucide-react'

type tab_type = 'pending' | 'resolved' | 'dismissed'

const reason_label: Record<string, string> = {
    'spam': 'Spam / Advertising',
    'abuse': 'Inappropriate Content',
    'off_topic': 'Off-topic',
    'other': 'Other'
}

const reason_icon: Record<string, React.ReactNode> = {
    'spam': <Megaphone size = {12} />,
    'abuse': <ShieldAlert size = {12} />,
    'off_topic': <BookX size = {12} />,
    'other': <MoreHorizontal size = {12} />
}

interface cont_info {
    body: string
    author: string
}

function AdminModeration() {

    const { reports, loading, error, resolve_report, dismiss_report } = useReports({ admin_mode: true })
    const [tab, set_tab] = useState<tab_type>('pending')
    const [expand, set_expand] = useState<string | null>(null)
    const [content, set_content] = useState< Record<string, cont_info> >({})

    useEffect(() => {

        if (reports.length === 0) return
        
        async function fetch_cont(){
            const post_ids = []
            const comm_ids = []
            const arts_ids = []

            for (let i = 0; i < reports.length; i++) {
                if (reports[i].target_type === 'post') {
                    post_ids.push(reports[i].target_id)
                }

                if (reports[i].target_type === 'comment') {
                    comm_ids.push(reports[i].target_id)
                }

                if (reports[i].target_type === 'article') {
                    arts_ids.push(reports[i].target_id)
                }
            }

            const m: Record<string, cont_info> = {}

            // fetch posts
            if (post_ids.length > 0) {
                const { data, error: p_err } = await supabase.from('posts').select('id, title, author_name').in('id', post_ids)

                if (p_err) { 
                    console.error('fetch posts failed:', p_err.message)
                    return 
                }

                // ?? -> when null use []
                for (let i = 0; i < (data ?? []).length; i++) {
                    m[data![i].id] = { body: data![i].title, author: data![i].author_name }
                }
            }

            // fetch comments
            if (comm_ids.length > 0) {
                const { data, error: c_err } = await supabase.from('comments').select('id, body, profiles(username)').in('id', comm_ids)

                if (c_err) {
                    console.error('fetch comments failed:', c_err.message)
                    return 
                }

                for (let i = 0; i < (data ?? []).length; i++) {
                    const prof = data![i].profiles as { username: string }[] | null
                    m[data![i].id] = { body: data![i].body, author: prof?.[0]?.username ?? 'unknown' }
                }
            }

            // fetch articles
            if (arts_ids.length > 0) {
                const { data, error: a_err } = await supabase.from('articles').select('id, title, author_name').in('id', arts_ids)

                if (a_err) {
                    console.error('fetch articles failed:', a_err.message)
                    return 
                }

                for (let i = 0; i < (data ?? []).length; i++) {
                    m[data![i].id] = { body: data![i].title, author: data![i].author_name }
                }
            }

            set_content(m)
        }

        fetch_cont()
    }, [reports])

    if (loading) {
        return <p className = "text-gray-400 p-8">Loading...</p>
    }

    if (error) {
        return <p className = "text-red-400 p-8">{error}</p>
    }

    

    const report_lst: reports[] = []
    let pend_cnt = 0
    let res_cnt = 0
    let dis_cnt = 0

    for (let i = 0; i < reports.length; i++) {
        if (reports[i].status === 'pending') {
            pend_cnt++
        }
        if (reports[i].status === 'resolved') {
            res_cnt++
        }
        if (reports[i].status === 'dismissed') {
            dis_cnt++
        }

        if (reports[i].status === tab) {
            report_lst.push(reports[i])
        }
    }

    const cards = []

    for (let i = 0; i < report_lst.length; i++) {
        const is_open = expand === report_lst[i].id
        const info = content[report_lst[i].target_id]

        let type_cls = 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
        if (report_lst[i].target_type === 'comment') {
            type_cls = 'bg-green-600/20 text-green-400 border border-green-500/30'
        }

        if (report_lst[i].target_type === 'article') {
            type_cls = 'bg-purple-600/20 text-purple-400 border border-purple-500/30'
        }

        cards.push(
            <div key = {report_lst[i].id} className={`border rounded-lg overflow-hidden ${tab === 'pending' ? 'border-orange-500/50' : tab === 'resolved' ? 'border-green-500/50' : 'border-red-500/50'}`}>
                
                <div onClick={() => set_expand(is_open ? null : report_lst[i].id)}
                    className='flex items-center gap-3 px-4 py-2 cursor-pointer hover:bg-gray-900'>


                    {is_open ? <ChevronDown size = {16} className = "text-gray-400" /> : 
                        <ChevronRight size = {16} className = "text-gray-400" />}


                    
                    <span className = "flex items-center gap-1 bg-orange-600/20 text-orange-400 text-xs px-2 py-0.5 rounded-full border border-orange-500/30 font-semibold">
                        {reason_icon[report_lst[i].reason]} {reason_label[report_lst[i].reason]}
                    </span>


                    
                    <span className = {`text-[10px] px-2 py-0.5 rounded-full font-bold ${type_cls}`}>
                        {report_lst[i].target_type.toUpperCase()}
                    </span>


                   
                    <span className = "text-gray-300 text-sm truncate flex-1">
                        "{info?.body ?? ''}"
                    </span>


                    
                    <div className = "flex items-center gap-2 shrink-0">
                        <div className = "w-6 h-6 rounded-full bg-green-700 flex items-center justify-center text-white text-xs font-bold">
                            {(report_lst[i].reporter?.username ?? '?')[0].toUpperCase()}
                        </div>
                        <span className = "text-gray-400 text-sm">{report_lst[i].reporter?.username ?? 'unknown'}</span>
                    </div>


                    
                    <span className = "text-gray-600 text-xs shrink-0">
                        {new Date(report_lst[i].created_at).toLocaleString()}
                    </span>
                </div>

                
                {is_open && (
                    <div className = "p-4 border-t border-gray-700 bg-gray-950">
                        <div className = "grid grid-cols-2 gap-4">


                            <div>
                                <p className = "flex items-center gap-1 text-gray-500 text-xs font-bold mb-2"><FileText size = {12} /> REPORTED CONTENT</p>
                                <div className = "bg-black border border-gray-700 rounded-lg p-3">
                                    <div className = "border-l-3 border-red-500 pl-3">

                                        <p className = "text-gray-400 text-xs mb-1 font-semibold">@{info?.author}</p>
                                        <p className = "text-white text-sm font-semibold">"{info?.body}"</p>

                                    </div>
                                </div>
                            </div>


                            <div>
                                <p className = "flex items-center gap-1 text-gray-500 text-xs font-bold mb-2"><MessageSquare size = {12} /> REPORTER NOTES</p>
                                <div className = "bg-black border border-gray-700 rounded-lg p-3 mb-3">
                                    <div className = "flex items-center gap-2 mb-1">

                                        <div className = "w-5 h-5 rounded-full bg-green-700 flex items-center justify-center text-white text-xs font-bold">
                                            {(report_lst[i].reporter?.username ?? '?')[0].toUpperCase()} {/* if reporter account deleted, will show '?' */}
                                        </div>
                                        
                                        <span className = "text-white text-xs font-semibold">{report_lst[i].reporter?.username ?? 'unknown'}</span>
                                        <span className = "text-gray-500 text-xs ml-auto">{new Date(report_lst[i].created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>

                                    </div>

                                    <p className = "text-white/80 text-sm">{report_lst[i].details || 'no details'}</p>
                                </div>


                                <p className = "flex items-center gap-1 text-gray-500 text-xs font-bold mb-2"><Tag size = {12} /> TAG</p>
                                <span className = "inline-flex items-center gap-1 bg-orange-600/20 text-orange-400/80 text-xs px-2 py-1 rounded-full border border-orange-500/30 mb-4 font-semibold">
                                    {reason_icon[report_lst[i].reason]} {reason_label[report_lst[i].reason]}
                                </span>

                                {tab === 'pending' && (
                                    <div className = "flex gap-3 mt-4">

                                        <button onClick = {() => resolve_report(report_lst[i].id, report_lst[i].target_type, report_lst[i].target_id)}
                                            className = "flex items-center gap-1 bg-red-600 text-white text-sm font-bold px-3 py-2 rounded-lg hover:bg-red-700">
                                            <Trash2 size = {14} /> Remove Content
                                        </button>

                                        <button onClick = {() => dismiss_report(report_lst[i].id)}
                                            className = "flex items-center gap-1 bg-gray-700 text-white text-sm font-bold px-3 py-2 rounded-lg hover:bg-gray-600">
                                            <XCircle size = {14} /> Dismiss
                                        </button>

                                    </div>
                                )}
                            </div>


                        </div>
                    </div>
                )}
            </div>

        )
    }

    if (cards.length === 0) {
        cards.push(<p key = "empty" className='text-gray-500 text-sm'>No {tab} reports</p>)
    }

    return (
        <div className = "min-h-screen bg-black px-8 pt-30 max-w-6xl mx-auto">
            <h1 className = "text-white text-2xl font-bold mb-6">Admin Moderation</h1>

            
            <div className = "flex gap-3 mb-6">

                <button onClick = {() => set_tab('pending')}
                    className = {tab === 'pending' ? "bg-orange-500 text-white px-4 py-2 rounded-lg font-semibold" : "bg-gray-800 text-gray-400 px-4 py-2 rounded-lg"}>
                    Pending <span className = "ml-1 bg-white/20 px-2 rounded-full text-sm">{pend_cnt}</span>
                </button>

                <button onClick = {() => set_tab('resolved')}
                    className = {tab === 'resolved' ? "bg-green-600 text-white px-4 py-2 rounded-lg font-semibold" : "bg-gray-800 text-gray-400 px-4 py-2 rounded-lg"}>
                    Resolved <span className = "ml-1 bg-white/20 px-2 rounded-full text-sm">{res_cnt}</span>
                </button>

                <button onClick = {() => set_tab('dismissed')}
                    className = {tab === 'dismissed' ? "bg-red-600 text-white px-4 py-2 rounded-lg font-semibold" : "bg-gray-800 text-gray-400 px-4 py-2 rounded-lg"}>
                    Dismissed <span className = "ml-1 bg-white/20 px-2 rounded-full text-sm">{dis_cnt}</span>
                </button>

            </div>

            
            <div className='flex flex-col gap-3'>
                {cards}
            </div>

        </div>
    )


}
export default AdminModeration

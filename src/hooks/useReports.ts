import { useEffect, useState } from "react";
import supabase from "../lib/supabase";
import type { reports } from "../types";

interface reports_opt {
    admin_mode?: boolean
}

export function useReports(opts?: reports_opt){
    const [report, set_report] = useState<reports[]>([])
    const [loading, set_loading] = useState(false)
    const [error, set_error] = useState<string | null>(null)

    useEffect(() => {
        if (!opts?.admin_mode) {
            return
        }

        async function fetch_reports(){
            set_loading(true)

            const { data, error: fetch_err } = await supabase
                .from('reports')
                .select('*, reporter:profiles!reporter_id(username, avatar_url)')
                .order('created_at', { ascending: false })

            if (fetch_err) {
                set_error(fetch_err.message)
                set_loading(false)
                return
            }

            set_error(null)
            set_report(data ?? [])
            set_loading(false)
        }

        fetch_reports()

        const channel = supabase.channel('realtime_reports').on('postgres_changes',
            { event: '*', schema: 'public', table: 'reports'},
            () => { fetch_reports() }
        ).subscribe()

        return () => { supabase.removeChannel(channel) }

    },[opts?.admin_mode])


    // Users submit reports
    async function submit_report(target_type: string, target_id: string, reason: string, details?: string) {
        const { data: auth_data } = await supabase.auth.getUser()

        if (!auth_data.user) {
            return { success: false }
        }

        const { error: sub_err } = await supabase.from('reports').insert({
            reporter_id: auth_data.user?.id,
            target_type, target_id, reason,
            details: details ?? null
        })

        if (sub_err) {
            console.error(sub_err.message)
            return { success: false }
        }
        return { success: true }
    }

    async function resolve_report(report_id: string, target_type: string, target_id: string) {
        const { data: auth_data } = await supabase.auth.getUser()

        if (!auth_data.user) {
            return { success: false }
        }

        let tbl_name = 'posts'
        if (target_type === 'comment') tbl_name = 'comments'
        if (target_type === 'article') tbl_name = 'articles'

        // soft delete: don't show in frontend
        const { error: del_err } = await supabase.from(tbl_name).update({ is_deleted: true }).eq('id', target_id)

        if (del_err) {
            console.error(del_err.message)
            return { success: false }
        }

        const { error: res_err } = await supabase.from('reports').update({
            status: 'resolved',
            resolved_by: auth_data.user?.id,
            resolved_at: new Date().toISOString()
        }).eq('id', report_id)

        if (res_err) {
            return { success: false }
        }

        // remove bar immediately, no updates
        const updated: reports[] = []
        for (let i = 0; i < report.length; i++) {
            if (report[i].id === report_id) {
                updated.push({ ...report[i], status: 'resolved' })
            } else {
                updated.push(report[i])
            }
        }
        set_report(updated)

        return { success: true }

    }

    async function dismiss_report(report_id: string){
        const { data: auth_data } = await supabase.auth.getUser()

        if (!auth_data.user) {
            return { success: false }
        }

        const { error : dis_err } = await supabase.from('reports').update({
            status: 'dismissed',
            resolved_by: auth_data.user.id,
            resolved_at: new Date().toISOString()
        }).eq('id', report_id)

        if (dis_err) {
            return { success: false }
        }

        
        const updated: reports[] = []
        for (let i = 0; i < report.length; i++) {
            if (report[i].id === report_id) {
                updated.push({ ...report[i], status: 'dismissed' })
            } else {
                updated.push(report[i])
            }
        }
        set_report(updated)

        return { success: true }
    }

    return { resolve_report, loading, error, submit_report, reports: report, dismiss_report}
}
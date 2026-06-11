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

            const { data, error: fetch_err } = await supabase.from('reports').select('*').eq('status', 'pending').order('created_at', { ascending: false })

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
        )

        return () => { supabase.removeChannel(channel) }

    },[opts?.admin_mode])


    // Users submit reports
    async function submit_report(target_type: string, target_id: string, reason?: string) {
        const { data: auth_data } = await supabase.auth.getUser()

        if (!auth_data) {
            return { success: false }
        }

        const { error: sub_err } = await supabase.from('reports').insert({
            reporter_id: auth_data.user?.id,
            target_type, target_id, reason
        })

        if (sub_err) {
            console.error(sub_err.message)
            return { success: false }
        }
        return { success: true }
    }

    
}
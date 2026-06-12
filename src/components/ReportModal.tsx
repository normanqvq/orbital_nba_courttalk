import { useState } from 'react'
import { AlertTriangle, Megaphone, ShieldAlert, BookX, MoreHorizontal, X } from 'lucide-react'
import { useReports } from '../hooks/useReports'

interface report_modal{
    target_type: string
    target_id: string
    on_off: () => void
}

function ReportModal (p: report_modal) {
    const [sel_reason, set_sel_reason] = useState('')
    const [detail, set_detail] = useState('')
    const [submit, set_submit] = useState(false)

    const { submit_report } = useReports()

    const reasons = [
        { value: 'spam',      label: 'Spam or Advertising',    dsc: 'Unwanted commercial content or repeititive posts.',         icon: <Megaphone size={18} className="text-white" />},
        { value: 'abuse',     label: 'Inappropriate Content',  dsc: 'Hate speech, harassment, NSFW or violent material.',        icon: <ShieldAlert size={18} className="text-white" /> },
        { value: 'off_topic', label: 'Off-topic',              dsc: 'Not relevant to the discussion or community.',              icon: <BookX size={18} className="text-white" /> },
        { value: 'other',     label: 'Other',                  dsc: 'Something else — please describe below.',                   icon: <MoreHorizontal size={18} className="text-white" /> },
    ]

    async function handle_submit(){
        if (!sel_reason) {
            return
        }

        set_submit(true)
        const res = await submit_report(p.target_type, p.target_id, sel_reason, detail || undefined)
        set_submit(false)

        if (res.success) {
            p.on_off()
        }
    }
}
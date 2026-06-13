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

    return (
        <div className = "fixed inset-0 z-50 bg-black/60 flex items-center justify-center">
            <div className = "bg-black border border-red-600 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">

                {/* Header */}
                <div className = "flex gap-3 p-4 border-b border-gray-700">

                    <div className = "w-10 h-10 rounded-full bg-red-600/30 flex items-center justify-center shrink-0">
                        <AlertTriangle size = {20} className = "text-red-500" />
                    </div>

                    <div className = "flex-1">
                        <p className = "text-white font-bold text-lg">Report</p>
                        <p className = "text-white/70 font-semibold text-sm">Your report is anonymous. We review every submission and take action when our community guidelines are violated.</p>
                    </div>

                    <button onClick = {p.on_off} className = "text-gray-400 hover:text-white self-start">
                        <X size = {18} />
                    </button>

                </div>

                {/* show Report reasons */}
                <div className='p-4 flex flex-col gap-2'>
                    <p className='text-white font-semibold text-sm'>Why are you reporting this?</p>

                    {(() => {
                        const cards = []

                        for (let i = 0; i < reasons.length; i++) {
                            const r = reasons[i]
                            const is_sel = sel_reason === r.value

                            cards.push(
                                <div key = {r.value}
                                    onClick = {() => set_sel_reason(r.value)}
                                    className = {`flex items-center gap-3 p-3 rounded-xl cursor-pointer border ${is_sel ? 'border-red-400 bg-red-950/40' : 'border-gray-700 bg-gray-800/50'}`}>

                                    <div className = {`p-2 rounded-lg shrink-0 ${is_sel ? 'bg-red-500' : 'bg-gray-700'}`}>
                                        {r.icon}
                                    </div>

                                    <div className = "flex-1">
                                        <p className = "text-white font-semibold text-sm">{r.label}</p>
                                        <p className = "text-gray-400 text-sm">{r.dsc}</p>
                                    </div>

                                    <div className = {`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center ${is_sel ? 'border-red-400' : 'border-gray-600'}`}>
                                        {is_sel && <div className = "w-2.5 h-2.5 rounded-full bg-orange-500" />}
                                    </div>

                                </div>
                            )
                        }
                        return cards
                    })()}


                </div>

                {/* Details add */}
                <div className='px-4 pb-4'>
                    <p className='text-white/60 text-sm mb-2'>Additional details<span className='text-gray-500'>(optional)</span></p>
                    
                    <textarea
                        value = {detail}
                        onChange = {(e) => set_detail(e.target.value)}
                        placeholder='Add any context that will help our moderators...'
                        className='w-full bg-gray-900 border border-gray-700 text-white p-3 rounded-lg text-sm resize-none focus:border-orange-500 focus:outline-none'
                        rows = {2}
                    />

                    <div className = "flex justify-between mt-4">

                        <button onClick = {p.on_off} className = "text-white text-sm px-4 py-2 rounded-lg hover:bg-gray-800">
                            Cancel
                        </button>

                        <button onClick = {handle_submit} disabled = {!sel_reason || submit}
                            className = {sel_reason ? "bg-red-500 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-red-600" : "bg-gray-700 text-gray-400 text-sm px-4 py-2 rounded-lg"}>
                            {submit ? 'Submitting...' : 'Submit Report'}
                        </button>

                    </div>

                </div>


              </div>
        </div>
    )
}

export default ReportModal
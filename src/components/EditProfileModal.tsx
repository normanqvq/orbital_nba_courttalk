import { X, PersonStandingIcon } from 'lucide-react'




interface edit_modal {
    edit_username: string
    set_edit_username: (val: string) => void
    edit_team1: string
    set_edit_team1: (val: string) => void
    edit_team2: string
    set_edit_team2: (val: string) => void
    edit_banner_color: string
    set_edit_banner_color: (val: string) => void
    
    save_changes: () => void
    upload_avatar: (file: File) => void
    upload_banner: (file: File) => void
    close: () => void
    
    avatar_url: string | null
    username: string
    uploading: boolean
    msg: string | null
    team_choices: JSX.Element[]
    banner_presets: Record<string, { label: string, css: string }>
}

function EditProfile(p_data: edit_modal) {
    return(
        <div className = "fixed inset-0 z-50 bg-black/60 flex items-center justify-center">
            <div className = "bg-gray-900 rounded-2xl p-6 w-full max-w-lg">

                {/* Title */}
                <div className = "flex justify-between items-center mb-4">
                    <h2 className = "text-white text-xl font-bold">Edit Profile</h2>
                    <button onClick = {p_data.close} className = "text-gray-400 hover:text-white">
                        <X size = {20}/>
                    </button>

                </div>


                {/* 头像上传 */}
                <div className = 'flex justify-between items-center gap-4 mb-4'>

                    {/* See current avatar */}
                    <div className='w-16 h-16 rounded-full bg-gray-700 flex item-center justify-center overflow-hidden'>
                        {p_data.avatar_url ? (
                            <img src = {p_data.avatar_url} className='w-full h-full object-cover'/>
                        ) : (
                            <span className='text-white text-xl font-bold'>
                                {p_data.username ? p_data.username[0].toUpperCase() : '?'}
                            </span>
                        )}
                    </div>

                    {/* show upload file */}
                    <input type = "file" accept = "image/*" className='hidden'
                        id = "avatar_input"
                        onChange = {(e) => {
                            if (e.target.value && e.target.files![0]) {
                                p_data.upload_avatar(e.target.files![0])
                            }
                        }}
                    />
                    <label htmlFor = "avatar_input"
                        className = "cursor-pointer text-sm text-orange-400 border border-orange-400 px-3 py-1.5 rounded-lg hover:bg-orange-400 hover:text-white">
                        {p_data.uploading ? 'Uploading...' : 'Upload Avatar'}
                    </label>

                </div>

                {/* Username 输入框 */}

                {/* 两个队伍下拉 */}

                {/* Banner 颜色预设 */}

                {/* Upload custom banner */}

                {/* msg 提示 */}

                {/* Cancel + Save 按钮 */}

            </div>
        </div>
    )
}

export default EditProfile
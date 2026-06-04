import { X, Upload } from 'lucide-react'
import type { ReactNode } from 'react'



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
    team_choices: ReactNode[]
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


                {/* Upload Avatar */}
                <div className = "flex items-center gap-4 mb-4">

                    {/* See current avatar */}
                    <div className = "w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center overflow-hidden">
                        {p_data.avatar_url ? (
                            <img src = {p_data.avatar_url} className = "w-full h-full object-cover" />
                        ) : (
                            <span className = "text-white text-xl font-bold">
                                {p_data.username ? p_data.username[0].toUpperCase() : '?'}
                            </span>
                        )}
                    </div>

                    {/* show upload file */}
                    <input type = "file" accept = "image/*" className = "hidden"
                        id = "avatar_input"
                        onChange = {(e) => {
                            if (e.target.files && e.target.files[0]) {
                                p_data.upload_avatar(e.target.files[0])
                            }
                        }}
                    />
                    <label htmlFor = "avatar_input"
                        className = "cursor-pointer text-sm text-orange-400 border border-orange-400 px-3 py-1.5 rounded-lg hover:bg-orange-400 hover:text-white">
                        
                        {p_data.uploading ? 'Uploading...' : 'Upload Avatar'}
                    </label>
                </div>

                {/* Username */}
                <div className = "mb-4">
                    <label className = "text-white text-sm font-bold mb-1 block">Username</label>
                    <input
                        type = "text"
                        value = {p_data.edit_username}
                        onChange = {(e) => p_data.set_edit_username(e.target.value)}
                        className = "w-full bg-black border border-gray-600 text-white p-2 rounded-lg focus:border-white focus:outline-none"
                    />
                </div>

                {/* favor_teams 1 & 2 */}
                <div className='grid grid-cols-2 gap-4 mb-4'>
                    <div>
                        <label className='text-white text-sm font-bold mb-1 block'>Favorite Team 1</label>
                        <select value = {p_data.edit_team1}
                                onChange = {(e) => p_data.set_edit_team1(e.target.value)}
                                className = "w-full bg-black border border-gray-300 text-white p-2 rounded-lg focus:border-white focus:outline-none"
                        >
                            <option value = "">-- Select --</option>
                            {p_data.team_choices}
                        </select>
                    </div>

                    <div>
                        <label className='text-white text-sm font-bold mb-1 block'>Favorite Team 2</label>
                        <select value = {p_data.edit_team2}
                                onChange = {(e) => p_data.set_edit_team2(e.target.value)}
                                className = "w-full bg-black border border-gray-300 text-white p-2 rounded-lg focus:border-white focus:outline-none"
                        >
                            <option value = "">-- Select --</option>
                            {p_data.team_choices}
                        </select>
                    </div>
                </div>

                {/* Default banner select -- 6 colors */}
                <div className='mb-4'>
                    <label className='text-white text-sm font-bold mb-2 block'>Profile Banner</label>
                    <div className='grid grid-cols-3 gap-3'>
                        {(() => {
                            const cards = []
                            const entries = Object.entries(p_data.banner_presets)

                            for (let i = 0; i < entries.length; i++) {
                                const key = entries[i][0]
                                const preset = entries[i][1]
                                let select = false
                                if (p_data.edit_banner_color === key) {
                                    select = true
                                }
                                cards.push(
                                    <div key = {key}
                                        className = {`h-20 bg-linear-to-r ${preset.css} rounded-lg cursor-pointer flex items-end p-2 ${select ? 'ring-2 ring-orange-400' : ''}`}
                                        onClick = {() => p_data.set_edit_banner_color(key)}>
                                        <span className='text-white text-xs font-semibold'>{preset.label}</span>
                                    
                                    </div>
                                )
                            }
                            return cards
                        })()} {/* immediately work func structure */}
                    </div>
                </div>

                {/* Save Changes */}
                <div className='mb-4'>
                    <input type='file' accept='image/*' className='hidden' id='banner_input'
                        onChange = {(e) => {
                            if (e.target.files && e.target.files[0]) {
                                p_data.upload_banner(e.target.files[0])
                            }
                        }}
                    />

                    <label htmlFor='banner_input' className='cursor-pointer flex items-center justify-center font-bold gap-2 w-full border-2 border-dashed border-gray-600 text-gray-300 py-4 rounded-lg hover:border-orange-500 hover:text-orange-400'><Upload size = {20}/>Upload custom banner</label>

                </div>

                {/* Cancel && Save changes */}
                <div className = "flex justify-end gap-3">
                        <button onClick = {p_data.close} className='px-4 py-2 text-white border border-gray-600 rounded-lg hover:border-white'>
                            Cancel
                        </button>

                        <button onClick = {p_data.save_changes} className='px-4 py-2 bg-orange-500 text-white border border-gray-600 rounded-lg font-semibold hover:bg-orange-600'>
                            Save Changes
                        </button>
                </div>

                


            </div>
        </div>
    )
}

export default EditProfile
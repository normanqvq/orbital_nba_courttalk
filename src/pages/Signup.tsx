import { useState, type SyntheticEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

function Signup(){
    const { signup, error } = useAuth()
    const navi = useNavigate()

    const [email, set_email] = useState('')
    const [username, set_username] = useState('')
    const [password, set_password] = useState('')
    const [password_confirm, set_password_confirm] = useState('')
    const [loading, set_loading] = useState(false)
    const [local_err, set_local_err] = useState<string | null>(null)
    const [show_pw, set_show_pw] = useState(false)
    const [show_confirm, set_show_confirm] = useState(false)

    async function handle_signup(e: SyntheticEvent){
        e.preventDefault()
        set_local_err(null)

        if (password.length < 6){
            set_local_err("Password too short. Please use at least 6 characters.")
            return
        }
        if (password !== password_confirm){
            set_local_err("Passwords don't match! You need to re-enter the correct password.")
            return
        }

        set_loading(true)
        const res = await signup(email, password, username)
        set_loading(false)
        if (res.success){
            navi('/')
        }
    }

    return(
        <div className = "min-h-[80vh] flex items-center justify-center px-4">
            <div className = "w-full max-w-md bg-gray-900 border border-gray-700 rounded-2xl shadow-lg overflow-hidden">
                <div className = "h-1 bg-gradient-to-r from-orange-500 to-orange-400"></div>

                <div className = "p-8">
                    <div className = "flex items-center gap-2 mb-6">
                        <div className = "w-9 h-9 bg-orange-500 rounded-lg flex items-center justify-center">
                            <svg xmlns = "http://www.w3.org/2000/svg" className = "w-5 h-5 text-white" fill = "none" viewBox = "0 0 24 24" stroke = "currentColor">
                                <path strokeLinecap = "round" strokeLinejoin = "round" strokeWidth = {2} d = "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM2 12h20M12 2c2.5 2.5 4 6 4 10s-1.5 7.5-4 10M12 2c-2.5 2.5-4 6-4 10s1.5 7.5 4 10" />
                            </svg>
                        </div>
                        <span className = "text-white text-lg font-semibold">
                            Court<span className = "text-orange-400">Talk</span>
                        </span>
                    </div>

                    <p className = "text-orange-400 text-xs font-semibold tracking-widest uppercase mb-1">CourtTalk Account</p>
                    <h1 className = "text-2xl text-white font-bold">Join CourtTalk</h1>
                    <p className = "text-gray-400 text-sm mt-2">
                        Create an account to rate games and join NBA discussions.
                    </p>

                    <hr className = "border-gray-700 my-6" />

                    <form onSubmit = {handle_signup} className = "flex flex-col gap-4">
                        <div>
                            <label className = "text-gray-300 text-sm mb-1 block">Email</label>
                            <input
                                className = "w-full bg-gray-800 border border-gray-600 text-white p-3 rounded-lg focus:border-orange-500 focus:outline-none"
                                type = "email"
                                placeholder = "you@example.com"
                                value = {email}
                                onChange = {e => set_email(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label className = "text-gray-300 text-sm mb-1 block">Username</label>
                            <input
                                className = "w-full bg-gray-800 border border-gray-600 text-white p-3 rounded-lg focus:border-orange-500 focus:outline-none"
                                type = "text"
                                placeholder = "e.g. hoopsfan23"
                                value = {username}
                                onChange = {e => set_username(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label className = "text-gray-300 text-sm mb-1 block">Password</label>
                            <div className = "relative">
                                <input
                                    className = "w-full bg-gray-800 border border-gray-600 text-white p-3 rounded-lg focus:border-orange-500 focus:outline-none pr-10"
                                    type = {show_pw ? "text" : "password"}
                                    placeholder = "Min. 6 characters"
                                    value = {password}
                                    onChange = {e => set_password(e.target.value)}
                                    required
                                />
                                <button
                                    type = "button"
                                    className = "absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-white"
                                    onClick = {() => set_show_pw(!show_pw)}
                                >
                                    {show_pw ? 'Hide' : 'Show'}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className = "text-gray-300 text-sm mb-1 block">Confirm Password</label>
                            <div className = "relative">
                                <input
                                    className = "w-full bg-gray-800 border border-gray-600 text-white p-3 rounded-lg focus:border-orange-500 focus:outline-none pr-10"
                                    type = {show_confirm ? "text" : "password"}
                                    placeholder = "Repeat your password"
                                    value = {password_confirm}
                                    onChange = {e => set_password_confirm(e.target.value)}
                                    required
                                />
                                <button
                                    type = "button"
                                    className = "absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-white"
                                    onClick = {() => set_show_confirm(!show_confirm)}
                                >
                                    {show_confirm ? 'Hide' : 'Show'}
                                </button>
                            </div>
                        </div>

                        {local_err && <p className = "text-red-400 text-sm">{local_err}</p>}
                        {error && <p className = "text-red-400 text-sm">{error}</p>}

                        <button
                            type = "submit"
                            className = "w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-full disabled:opacity-50 mt-2"
                            disabled = {loading}
                        >
                            {loading ? 'Signing up...' : 'Sign up'}
                        </button>
                    </form>

                    <hr className = "border-gray-700 my-6" />

                    <p className = "text-gray-400 text-sm text-center">
                        Already have an account? <Link to = "/login" className = "text-orange-500 hover:underline">Log in</Link>
                    </p>
                </div>

                <p className = "text-gray-500 text-xs text-center pb-4">
                    &copy; 2026 NBA CourtTalk &middot; Built by a LAL fans and HOU fans, for fans
                </p>
            </div>
        </div>
    )
}

export default Signup

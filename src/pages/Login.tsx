import { useState, type SyntheticEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

function Login(){
    const { login, error } = useAuth()
    const navi = useNavigate()

    const [email, set_email] = useState('')
    const [password, set_password] = useState('')
    const [loading, set_loading] = useState(false)
    const [show_pw, set_show_pw] = useState(false)

    async function handle_login(e: SyntheticEvent){
        e.preventDefault()
        set_loading(true)
        const res = await login(email, password)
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
                    <h1 className = "text-2xl text-white font-bold">Welcome back</h1>
                    <p className = "text-gray-400 text-sm mt-2">
                        Log in to continue rating and discussing NBA games.
                    </p>

                    <hr className = "border-gray-700 my-6" />

                    <form onSubmit = {handle_login} className = "flex flex-col gap-4">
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
                            <label className = "text-gray-300 text-sm mb-1 block">Password</label>
                            <div className = "relative">
                                <input
                                    className = "w-full bg-gray-800 border border-gray-600 text-white p-3 rounded-lg focus:border-orange-500 focus:outline-none pr-10"
                                    type = {show_pw ? "text" : "password"}
                                    placeholder = "Your password"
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
                            <p className = "text-orange-500 text-sm text-right mt-1 hover:underline cursor-pointer">
                                Forgot password?
                            </p>
                        </div>

                        {error && <p className = "text-red-400 text-sm">{error}</p>}

                        <button
                            type = "submit"
                            className = "w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-full disabled:opacity-50 mt-2"
                            disabled = {loading}
                        >
                            {loading ? 'Logging in...' : 'Log in'}
                        </button>
                    </form>

                    <hr className = "border-gray-700 my-6" />

                    <p className = "text-gray-400 text-sm text-center">
                        New to CourtTalk? <Link to = "/signup" className = "text-orange-500 hover:underline">Sign up</Link>
                    </p>
                </div>

                <p className = "text-gray-500 text-xs text-center pb-4">
                    &copy; 2026 NBA CourtTalk &middot; Built by students, for fans
                </p>
            </div>
        </div>
    )
}

export default Login

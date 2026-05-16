import { useEffect, useState } from "react"
import type { User } from "@supabase/supabase-js"
import supabase from "../lib/supabase"

export function useAuth(){
    // who is logged in
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    // check if there's already someone logged in
    useEffect(() => {
        async function load_user() {
            const { data, error: sess_err } = await supabase.auth.getSession()
            if (sess_err) {
                console.error('failed to get session:', sess_err.message)
                setError(sess_err.message)
                setLoading(false)
                return
            }
            if (data.session) {
                setUser(data.session.user)
            }
            setLoading(false)
        }
        load_user()
        // listen for login/logout/token refresh etc
        const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session) {
                setUser(session.user)
            } else {
                setUser(null)
            }
        })
        // clean up subscription
        return () => {
            listener.subscription.unsubscribe()
        }
    }, [])

    async function login(email: string, password: string){
        setError(null)
        const { data, error: login_err } = await supabase.auth.signInWithPassword({ email, password })
        if (login_err) {
            setError(login_err.message)
            return { success: false }
        }
        setUser(data.user)
        return { success: true }
    }

    async function signup(email: string, password: string, username: string){
        setError(null)
        const { data, error: signup_err } = await supabase.auth.signUp({
            email, password, options: { data: { username } },
        })
        if (signup_err) {
            console.error('Signup error:', signup_err)
            setError(signup_err.message)
            return { success: false }
        }
        setUser(data.user)
        return { success: true }
    }

    async function logout(){
        await supabase.auth.signOut()
        setUser(null)
    }

    return { user, loading, error, login, signup, logout }
}
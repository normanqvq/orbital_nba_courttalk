import { useEffect, useState } from "react"
import type { User } from "@supabase/supabase-js"
import supabase from "../lib/supabase"

export function useAuth(){
    // who is logged in
    const [user, set_user] = useState<User | null>(null)
    const [loading, set_loading] = useState(true)
    const [error, set_error] = useState<string | null>(null)

    // check if there's already someone logged in
    useEffect(() => {
        async function load_user() {
            const { data, error: sess_err } = await supabase.auth.getSession()

            if (sess_err) {
                console.error('failed to get session:', sess_err.message)
                set_error(sess_err.message)
                set_loading(false)
                return
            }

            if (data.session) {
                set_user(data.session.user)
            }

            set_loading(false)
        }

        load_user()

        // listen for login/logout/token refresh etc
        const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {

            if (session) {
                set_user(session.user)
            } else {
                set_user(null)
            }
        })

        // clean up subscription
        return () => {
            listener.subscription.unsubscribe()
        }
    }, [])

    async function login(email: string, password: string){
        set_error(null)

        const { data, error: login_err } = await supabase.auth.signInWithPassword({ email, password })

        if (login_err) {
            set_error(login_err.message)
            return { success: false }
        }

        set_user(data.user)
        return { success: true }
    }

    async function signup(email: string, password: string, username: string){
        set_error(null)

        const { data, error: signup_err } = await supabase.auth.signUp({
            email, password, options: { data: { username } },
        })

        if (signup_err) {
            console.error('Signup error:', signup_err)
            set_error(signup_err.message)
            return { success: false }
        }

        set_user(data.user)

        return { success: true }
    }

    async function logout(){
        await supabase.auth.signOut()
        set_user(null)
    }

    return { user, loading, error, login, signup, logout }
}
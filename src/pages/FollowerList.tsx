import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import supabase from "../lib/supabase";
import type { profiles } from '../types';

export default function FollowerList() {
    const { userId } = useParams<{ userId: string }>()
    const [followerList, setFollowerList] = useState<profiles[]>([])
    const [error, setError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        if (!userId) return
        let ignore = false

        async function fetchFollowerList() {
            setIsLoading(true)
            setError(null)

            try {
                const { data: followerRows, error: followerError } = await supabase
                    .from('followers')
                    .select('follower_id')
                    .eq('user_id', userId)

                if (ignore) return

                if (followerError) {
                    setError(followerError.message || 'An unknown error occurred')
                    return
                }

                const followerIds = (followerRows ?? [])
                    .map((row) => row.follower_id)
                    .filter(Boolean)

                if (followerIds.length === 0) {
                    setFollowerList([])
                    return
                }

                const { data: profilesData, error: profilesError } = await supabase
                    .from('profiles')
                    .select('*')
                    .in('id', followerIds)

                if (ignore) return

                if (profilesError) {
                    setError(profilesError.message || 'An unknown error occurred')
                } else {
                    setFollowerList((profilesData ?? []) as profiles[])
                }
            } catch (err) {
                if (!ignore) {
                    setError(err instanceof Error ? err.message : 'Failed to load followers')
                }
            } finally {
                if (!ignore) {
                    setIsLoading(false)
                }
            }
        }

        fetchFollowerList()

        return () => {
            ignore = true
        }
    }, [userId])


    if (!userId) {
        return <PageMessage tone="error" message="Missing user id" />
    }
    if (isLoading) {
        return <PageMessage message="Loading followers..." />
    }
    if (error) {
        return <PageMessage tone="error" message={error} />
    }
    if (followerList.length === 0) {
        return <PageMessage message="No followers found" />
    }

    return (
        <main className="min-h-screen bg-gray-950 px-6 py-8 text-white flex flex-col pt-[100px]">
            <div className="w-full  mx-auto">
                <h1 className="text-2xl font-bold mb-6">Followers</h1>
                <div className="w-200 mx-auto flex flex-col gap-4">
                    {followerList.map((follower) => (
                        <FollowerCard key={follower.id} follower={follower} />
                    ))}
                </div>
            </div>
        </main>
    )
}

function FollowerCard({ follower }: { follower: profiles }) {
    const username = follower.username || 'Unknown user'

    return (
        <Link to={`/userProfile/${follower.id}`} className="flex items-center gap-2 bg-gray-900 border border-gray-700 rounded-xl p-4 hover:border-orange-500">
            {follower.avatar_url ? (
                <img src={follower.avatar_url} alt={username} className="w-10 h-10 rounded-full object-cover" />
            ) : (
                <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-white font-bold">
                    {username[0]?.toUpperCase() || '?'}
                </div>
            )}
            <h3 className="text-lg font-bold text-white">{username}</h3>
        </Link>
    )
}

function PageMessage({ message, tone = 'default' }: { message: string; tone?: 'default' | 'error' }) {
    return (
        <main className="min-h-screen bg-gray-950 px-6 py-8 text-white">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-2xl font-bold mb-6">Followers</h1>
                <p className={tone === 'error' ? 'text-red-400' : 'text-gray-300'}>
                    {message}
                </p>
            </div>
        </main>
    )
}

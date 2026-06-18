import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import supabase from "../lib/supabase";
import type { profiles } from '../types';

export default function FollowingList() {
    const { userId } = useParams<{ userId: string }>()
    const [followingList, setFollowingList] = useState<profiles[]>([])
    const [error, setError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        if (!userId) return
        let ignore = false

        async function fetchFollowingList() {
            setIsLoading(true)
            setError(null)

            try {
                const { data: followingRows, error: followingError } = await supabase
                    .from('followers')
                    .select('user_id')
                    .eq('follower_id', userId)

                if (ignore) return

                if (followingError) {
                    setError(followingError.message || 'An unknown error occurred')
                    return
                }

                const followingIds = (followingRows ?? [])
                    .map((row) => row.user_id)
                    .filter(Boolean)

                if (followingIds.length === 0) {
                    setFollowingList([])
                    return
                }

                const { data: profilesData, error: profilesError } = await supabase
                    .from('profiles')
                    .select('*')
                    .in('id', followingIds)

                if (ignore) return

                if (profilesError) {
                    setError(profilesError.message || 'An unknown error occurred')
                } else {
                    setFollowingList((profilesData ?? []) as profiles[])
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

        fetchFollowingList()

        return () => {
            ignore = true
        }
    }, [userId])


    if (!userId) {
        return <PageMessage tone="error" message="Missing user id" />
    }
    if (isLoading) {
        return <PageMessage message="Loading following accounts..." />
    }
    if (error) {
        return <PageMessage tone="error" message={error} />
    }
    if (followingList.length === 0) {
        return <PageMessage message="No following account found" />
    }

    return (
        <main className="min-h-screen bg-gray-950 px-6 py-8 text-white flex flex-col pt-[100px]">
            <div className="w-full  mx-auto">
                <h1 className="text-2xl font-bold mb-6">Following</h1>
                <div className="w-200 mx-auto flex flex-col gap-4">
                    {followingList.map((following) => (
                        <FollowingCard key={following.id} following={following} />
                    ))}
                </div>
            </div>
        </main>
    )
}

function FollowingCard({ following }: { following: profiles }) {
    const username = following.username || 'Unknown user'

    return (
        <Link to={`/userProfile/${following.id}`} className="flex items-center gap-2 bg-gray-900 border border-gray-700 rounded-xl p-4 hover:border-orange-500">
            {following.avatar_url ? (
                <img src={following.avatar_url} alt={username} className="w-10 h-10 rounded-full object-cover" />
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
                <h1 className="text-2xl font-bold mb-6">Following</h1>
                <p className={tone === 'error' ? 'text-red-400' : 'text-gray-300'}>
                    {message}
                </p>
            </div>
        </main>
    )
}

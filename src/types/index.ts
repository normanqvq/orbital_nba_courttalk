export interface profiles{
    id: string
    username: string
    avatar_url: string | null //can be both string and null
    is_admin: boolean
    favorite_team1: string | null
    favorite_team2: string | null
    created_at: string
}

export interface games{
    id: string
    home_team: string
    away_team: string
    home_score: number | null
    away_score: number | null
    status: string
    scheduled_at: string
    created_at: string
}

export interface posts{
    id: string
    user_id: string
    team_id: string
    title: string
    body: string
    created_at: string
}

export interface articles{
    id: string
    user_id: string
    title: string
    body: string
    team_tags: string[] | null // related teams, can be empty
    created_at: string
}

export interface player_ratings{
    id: string
    user_id: string
    game_id: string
    player_id: string
    score: number
    created_at: string
}

export interface comments{
    id: string
    user_id: string
    target_type: string
    target_id: string
    body: string
    created_at: string
    profiles?: { username: string }
    parent_id: string | null
}

export interface comment_likes{
    id: string
    user_id: string
    comment_id: string
    created_at: string
}
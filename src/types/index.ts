export interface profiles{
    id: string
    username: string
    avatar_url: string | null
    is_admin: boolean
    favorite_team1: string | null
    favorite_team2: string | null
    banner_color: string
    banner_url: string | null
    created_at: string
}

export interface games{
    id: string
    api_game_id: number | null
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
    author_id: string
    author_name: string
    author_initials: string
    avatar_color: string
    avatar_url: string | null
    author_type: "user" | "admin"
    image_url: string
    title: string
    body: string
    created_time: string
    topics: string[] | null
    team_tags: string[] | null
    num_of_comments: number
    num_of_views: number
    num_of_likes: number
    num_of_shares: number
    is_pinned: boolean
    is_hot: boolean
    tags: string[] | null
    is_deleted: boolean
}


export interface articles{
    id: string
    user_id: string
    author_name: string
    author_initials: string
    avatar_url: string | null
    avatar_color: string
    title: string
    body: string
    image_url: string
    created_time: string
    topics: string[] | null
    team_tags: string[] | null
    num_of_comments: number
    num_of_views: number
    num_of_likes: number
    is_hot: boolean
    is_pinned: boolean
    tags: string[] | null
    is_deleted: boolean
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
    profiles?: { username: string; avatar_url?: string | null }
    parent_id: string | null
    is_deleted: boolean
}

export interface reports{
    id: string
    reporter_id: string
    target_type: 'post' | 'comment' | 'article'
    target_id: string
    reason: 'spam' | 'abuse' | 'off_topic' | 'other'
    status: 'pending' | 'resolved' | 'dismissed'
    resolved_by: string | null
    resolved_at: string | null
    created_at: string
    details: string | null
    reporter?: { username: string; avatar_url: string | null }
}

export interface comment_likes{
    id: string
    user_id: string
    comment_id: string
    created_at: string
}

export interface game_stats{
    id: string
    api_game_id: number
    player_id: number
    player_name: string
    position: string | null
    jersey_num: string | null
    team_name: string
    team_abbr: string
    min: string | null      // "32:14", null if DNP
    pts: number
    reb: number
    ast: number
    stl: number
    blk: number
    turnover: number
    pf: number
    plus_minus: number
    fgm: number
    fga: number
    fg_pct: number | null // 0/0 --> no pct
    fg3m: number
    fg3a: number
    fg3_pct: number | null
    ftm: number
    fta: number
    ft_pct: number | null
    oreb: number
    dreb: number
    created_at: string
}

export interface chat_msg{
    id: string
    user_id: string
    team_abbr: string
    body: string
    deleted_at: string | null
    created_at: string
    profiles: { username: string ; avatar_url: string } | null
}

export interface chat_msg_hide{
    user_id: string
    msg_id: string
    created_at: string
}

export interface private_msg {
    id: string
    sender_id: string
    receiver_id: string
    body: string
    deleted_at: string | null
    created_at: string
    profiles: { username: string; avatar_url: string } | null
}

export interface players {
    id: string
    api_player_id: number
    first_name: string
    last_name: string
    position: string | null
    team_abbr: string
    team_name: string
    jersey_number: string | null
    created_at: string
    season_avg: season_avg[] // joined from season_avg table
}

export interface season_avg {
    id: string
    api_player_id: number
    season: number
    pts: number
    reb: number
    ast: number
    stl: number
    blk: number
    fg_pct: number | null
    ft_pct: number | null
    fg3_pct: number | null
    games_played: number
    min: string | null
    created_at: string
}

export interface teams {
    id: string
    team_abbr: string
    team_name: string
    conference: string
    wins: number
    losses: number
    conference_rank: number | null
    season: number
    created_at: string
}

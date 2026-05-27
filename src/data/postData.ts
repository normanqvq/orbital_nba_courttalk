export type CategoryId = "all" | "home-team" | "hot-matches" | "hot-events" | "off-court"

export type Post = {
  id: string
  category: Exclude<CategoryId, "all">
  title: string
  excerpt: string
  author: string
  initials: string
  avatarColor: string
  timeAgo: string
  comments: number
  views: string
  likes: number
  hot?: boolean
  pinned?: boolean
  contentType: "post" | "article"
}

export const postData: Post[] = [
  {
    id: "1",
    category: "home-team",
    title: "Lakers need to make a move before the trade deadline",
    excerpt: "With our current record, we need to address the backup center position. What do you think about trading for Turner?",
    author: "LakersNation",
    initials: "LA",
    avatarColor: "#F97316",
    timeAgo: "15 min ago",
    comments: 234,
    views: "5.2k",
    likes: 189,
    hot: true,
    contentType: "post",

  },
  {
    id: "2",
    category: "hot-matches",
    title: "LIVE: Warriors vs Celtics - Championship rematch heating up!",
    excerpt: "This game is insane! Curry just hit his 6th three-pointer in the third quarter. Are we witnessing history?",
    author: "DubNation",
    initials: "DU",
    avatarColor: "#3B82F6",
    timeAgo: "2 min ago",
    comments: 891,
    views: "22k",
    likes: 542,
    hot: true,
    pinned: true,
    contentType: "post",
  },
  {
    id: "3",
    category: "hot-events",
    title: "Draft lottery results are in — who got the top pick?",
    excerpt: "The ping pong balls have spoken. Here's the full breakdown of the 2026 draft order.",
    author: "DraftGuru",
    initials: "DG",
    avatarColor: "#8B5CF6",
    timeAgo: "1 hr ago",
    comments: 312,
    views: "8.9k",
    likes: 278,
    hot: true,
    contentType: "article",
  },
  {
    id: "4",
    category: "off-court",
    title: "LeBron spotted at charity event — details inside",
    excerpt: "James showed up to a youth basketball clinic in downtown LA and surprised over 200 kids.",
    author: "CourtSide",
    initials: "CS",
    avatarColor: "#10B981",
    timeAgo: "3 hr ago",
    comments: 87,
    views: "3.1k",
    likes: 411,
    contentType: "article",
  },
  {
    id: "5",
    category: "home-team",
    title: "Season review: Which player exceeded your expectations?",
    excerpt: "Now that the regular season is over — who surprised you the most? Drop your answers below.",
    author: "BasketballIQ",
    initials: "BI",
    avatarColor: "#EF4444",
    timeAgo: "5 hr ago",
    comments: 156,
    views: "4.4k",
    likes: 203,
    contentType: "post",
  },
  {
    id: "6",
    category: "hot-matches",
    title: "Halftime analysis: Nuggets vs Thunder — who adjusts better?",
    excerpt: "Denver is down 8 at the break. Jokic has 14 but SGA is on another level. Can Murray spark a comeback?",
    author: "StatNerd",
    initials: "SN",
    avatarColor: "#F59E0B",
    timeAgo: "45 min ago",
    comments: 445,
    views: "11.7k",
    likes: 334,
    hot: true,
    contentType: "post",
  },
  {
    id: "7",
    category: "off-court",
    title: "New Nike collab drops next week — early looks are fire",
    excerpt: "Leaked images show a sleek black-and-gold colourway. Limited release, so set your alarms.",
    author: "KickheadKing",
    initials: "KK",
    avatarColor: "#EC4899",
    timeAgo: "6 hr ago",
    comments: 64,
    views: "2.7k",
    likes: 97,
    contentType: "article",
  },
  {
    id: "8",
    category: "hot-events",
    title: "All-Star weekend schedule confirmed — full event list here",
    excerpt: "From the slam dunk contest to celebrity game lineups, here's everything happening in Chicago.",
    author: "LeagueInsider",
    initials: "LI",
    avatarColor: "#06B6D4",
    timeAgo: "8 hr ago",
    comments: 119,
    views: "5.8k",
    likes: 260,
    contentType: "article",
  },{
    id: "9",
    category: "home-team",
    title: "Warriors clinch playoff spot — what does this mean for the seeding?",
    excerpt: "With their win last night, Golden State is officially in. Where do you think they'll end up in the standings?",
    author: "BasketballIQ",
    initials: "BI",
    avatarColor: "#EF4444",
    timeAgo: "10 hr ago",
    comments: 201,
    views: "6.3k",
    likes: 315,
    contentType: "post",
  }
]

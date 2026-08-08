<p align="center">
  <img src="src/assets/courttalk-icon.svg" width="80" alt="CourtTalk logo"/>
</p>

<h1 align="center">NBA CourtTalk</h1>

<p align="center">
  An interactive NBA fan community platform that combines real-time basketball information with fan-driven discussions, ratings, and content sharing.
</p>

<p align="center">
  <a href="https://orbital-nba-courttalk.vercel.app">Live Demo</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React"/>
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase&logoColor=white" alt="Supabase"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS"/>
  <img src="https://img.shields.io/badge/tests-52_passing-brightgreen" alt="Tests"/>
</p>

Built for **Orbital 2026 (Project Apollo 11)** by team **1and0**:

- Lyu Jinhan ([normanqvq](https://github.com/normanqvq))
- Xu Ruijie ([Simon-Xu3](https://github.com/Simon-Xu3))

---

## Why CourtTalk?

Most sports platforms focus on news and statistics but lack real fan interaction. We believe basketball should be more than just watching games — fans should be able to discuss matches live, share opinions, rate players, and connect with other supporters.

## Features

**Game & Data**
- **Real NBA game data** — live scores, box scores and season stats fetched from the [balldontlie](https://www.balldontlie.io/) API, synced by a Supabase Edge Function every 10 minutes
- **Player stats & rankings** — season statistics (PPG, RPG, APG etc.), sort players by different stats, and click the tabs to change seasons
- **Player ratings** — rate each player's performance after a game by selecting stars. Each half star is 1 point and each full star is 2, so the maximum is 10. Average rating is shown on the player card

**Community**
- **Comment system** — one polymorphic comment component shared by games, posts and articles, with top comment, TOP/LATEST sorting and up to 3 levels of nested replies
- **Realtime team chatrooms** — every team has its own discussion channel. Senders can choose "Delete for all users" in the first 5 minutes, after that only "Delete for myself" (telegram chatting style)
- **Forum** — all posts and articles shown together, filterable by "posts only" / "articles only" and sortable by hot/new. Normal users send posts, only admins can publish articles
- **Following & private chat** — follow other users from their profile page. If you follow someone and they follow you back, you can have a private chat, just like telegram/instagram private message
- **Personalized recommendation** — the "You may like…" panel has 2 ways: explicit (based on the 2 favorite teams you selected in profile) and implicit (we guess your preference from your comment history — comment on OKC topics and you'll see OKC contents even if you never selected OKC)
- **Searching** — self-written ranking algorithm combining BM25 lexical matching, recency decay, popularity and an optional semantic score, so related posts/articles show on top
- **Moderation system** — users report inappropriate contents by selecting a reason, admins review reports and choose to remove content or dismiss in the Admin Moderation page

## Screenshots

**Project Poster** — the whole project at a glance:

![Project Poster](docs/images_in_readme/Poster.png)

**Home Page** — hero section, recommendation panel and scrollable game cards:

![Home Page](docs/images_in_readme/Home_page.png)

**Game Detail — the core page:** box score with winner-gold jersey numbers, game comments, player cards with ratings and per-player comment sections:

![Game Detail Page](docs/images_in_readme/Game_detail.png)

**Forum Page** — posts & articles with filters, trending topics and the "You may like…" panel:

![Forum Page](docs/images_in_readme/Forum_page.png)

**Profile Page** — pick 2 favorite teams, upload avatar & banner, check your rating/post history:

![Profile Page](docs/images_in_readme/Profile_page.png)

## Architecture

![Database System Architecture](docs/images_in_readme/database_system_architecture_m1.png)

- **Frontend:** React + TypeScript + Tailwind CSS, deployed on Vercel. Pages stay thin — data logic lives in custom hooks (`useGames`, `useComments`, `useRatings`, `useChat`, `useReports`…), each hook manages only one thing.
- **Backend:** Supabase — PostgreSQL, Auth, Realtime subscriptions and Row Level Security. No self-hosted server.
- **Data sync:** an Edge Function calls the balldontlie API on a cron and upserts into Supabase. API keys are hidden in the server — not visible in the browser even with DevTools open. And even if 1000 users are refreshing the page, there is only 1 request to balldontlie.

<details>
<summary>More design diagrams: database design, user flow & moderation workflow</summary>

![Database Design](docs/images_in_readme/database_design_m1.png)

![User Flow Chart](docs/images_in_readme/Users_flow_chart_m1.png)

**Moderation workflow** — how a report travels from a user's submission to the admin's final decision:

![Moderation workflow — users' side](docs/images_in_readme/user_moderation.png)

![Moderation workflow — admin's side](docs/images_in_readme/admin_moderation.png)

</details>

## Key Design Decisions

| Decision | We chose | Why (short version) |
| --- | --- | --- |
| Backend | **Supabase** over self-built server | Built-in Auth, Realtime and RLS cover exactly what we need; no server code to maintain |
| Comments | **One polymorphic table** over 3 separate tables | Same logic for games/posts/articles → one table, one hook, one component (DRY) |
| API access | **Edge Function proxy** over frontend direct calls | API key security is non-negotiable; rate limit isolated from user count; cached data survives API outages |
| Ratings | **Per-game only** over per-game + overall | "Overall rating" is ambiguous (season? career?); even Hupu only does single-match scores |
| Teams/players tables | **None in M1/M2, added in M3** | 30 fixed NBA teams didn't need a table — until real API stats needed caching, which is a different problem |
| Search | **Self-written ranking** over Supabase full-text search | We control field weights, recency vs popularity balance, and can plug in semantic scoring later |

## Getting Started

```bash
git clone https://github.com/normanqvq/orbital_nba_courttalk.git
cd orbital_nba_courttalk
npm install
npm run dev
```

You need a `.env` with your own Supabase project keys:

```
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Database schema, RLS policies and seed data are under [supabase/](supabase/).

## Testing

Our testing has four types: unit, integration, regression, and user testing.

- **52 automated test cases in 14 files** (Vitest + React Testing Library), covering sorting logic, auth pages, comments, chatrooms, moderation, ratings and hooks
- **Manual test cases** for features not worth automating: RLS policies, realtime chat, message deletion, recommendation logic
- **Regression tests** re-verify previously failed cases (moderation delete, article image upload, private chat rendering)
- **User testing** with real testers for signup, chat, report and recommendation flows

```bash
npm run test
```

## Development Timeline

| Phase | Deadline | Highlights |
| --- | --- | --- |
| Milestone 1 | Jun 1 | Schema + RLS, auth, game data sync, comments, Game Detail page, deployment |
| Milestone 2 | Jun 29 | Ratings on frontend, realtime chat, moderation system, recommendation, forum |
| Milestone 3 | Jul 27 | Real data via GOAT plan, private chat, following, search, more automated tests |
| Splashdown | Aug 26 | Testing, bug fixes, documentation, poster & demo video |

## Known Limitations

- **balldontlie GOAT plan cancelled after M3** — all current box scores and season data are already fetched; next season (Oct 2026) match data still syncs on the free plan, but no more box scores unless we re-subscribe.
- **Up to 10 minutes score delay** — the Edge Function cron syncs every 10 minutes, so during a live game users may not see the latest score immediately.
- **No player avatars** — balldontlie API doesn't supply players' avatar url, so there is no photo for us to show.
- **China network** — Vercel is blocked/throttled under China's network; planning a re-deploy for Splashdown.

## Team

| | Focus |
| --- | --- |
| Lyu Jinhan ([normanqvq](https://github.com/normanqvq)) | Database schema & RLS · Auth · Realtime & private chat · Polymorphic comments · Ratings · Edge Functions · Recommendations · Moderation · Test suite |
| Xu Ruijie ([Simon-Xu3](https://github.com/Simon-Xu3)) | Routing & layout · Home page · Game list · Forum UI · Standings · Player pages · Following · Search ranking |

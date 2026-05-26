### Live Demo: https://orbital-nba-courttalk.vercel.app

# Orbital 2026 - NBA CourtTalk

## Table of Contents
- [Basic Information of Project](#basic-information-of-project)
- [Project Overview](#project-overview)
  - [What is NBA CourtTalk?](#what-is-nba-courttalk)
  - [Our Motivation](#our-motivation)
  - [User Stories](#user-stories)
- [Project Features](#project-features)
  - [Authentication](#authentication)
  - [Game Data & Display](#game-data--display)
  - [Comment System](#comment-system)
  - [Player Ratings (M2)](#player-ratings-m2)
  - [Realtime Discussion (M2)](#realtime-discussion-m2)
  - [Team Forum (M3)](#team-forum-m3)
  - [News Articles (M3)](#news-articles-m3)
  - [Player Stats & Rankings (M3)](#player-stats--rankings-m3)
  - [Personalized Recommendation (M3)](#personalized-recommendation-m3)
  - [Moderation System (M3)](#moderation-system-m3)
- [System Design](#system-design)
  - [Database Design](#1-database-design)
  - [User Flow Chart](#2-user-flow-chart)
  - [Database System Architecture](#3-database-system-architecture)
- [Design Decisions](#design-decisions)
  - [Supabase VS Self-built Database](#1-supabase-vs-self-built-database)
  - [Polymorphic Comments vs Separate Comment Tables](#2-polymorphic-comments-single-table-vs-separate-comment-tables)
  - [Edge Function Proxy vs Frontend Direct API Calls](#3-edge-function-proxy-for-balldontlie-api-vs-frontend-direct-api-calls)
  - [Per-game Player Ratings Only vs Per-game + Overall](#4-per-game-player-ratings-only-vs-per-game--overall-ratings)
  - [No Separate Teams/Players Tables vs Normalized Schema](#5-no-separate-teamsplayers-tables-vs-normalized-schema-with-joins)
- [Design Principles](#design-principles)
- [Coding Standard](#coding-standard)
- [Technical Proof of Concept](#technical-proof-of-concept)
- [Development Plan](#development-plan)
- [Known Limitations](#known-limitations)

---

## Basic Information of Project

### Team Name
1and0

### Team Members
- Lyu Jinhan (GitHub: [normanqvq](https://github.com/normanqvq))
- Xu Ruijie (GitHub: [Simon-Xu3](https://github.com/Simon-Xu3))

### Project GitHub Repo Link
https://github.com/normanqvq/orbital_nba_courttalk

### Project Name
NBA CourtTalk

### Proposed Level of Achievement
Project Apollo 11

### Tech Stack
TypeScript, PostgreSQL, Tailwind CSS, React, Supabase

### Project Log
**Project Log** deployed at [Orbital Project Log — NBA CourtTalk 1and0](https://docs.google.com/spreadsheets/d/1QTdYB126zIZX9xo-CCHpmJfxxIQCXGtNOM-zKPxpog0/edit?usp=drive_link)

---

## Project Overview

### What is NBA CourtTalk?

NBA CourtTalk is an interactive NBA fan community platform that combines real-time basketball information with fan-driven discussions, ratings, and content sharing. Unlike traditional sports websites that mainly focus on news and statistics, NBA CourtTalk aims to create a space where fans actively participate in conversations and ratings about games, players, teams and articles.

### Our Motivation

Most sports platforms focus on news and statistics but lack real fan interaction. We believe basketball should be more than just watching games — fans should be able to discuss matches live, share opinions, rate players, and connect with other supporters.

NBA CourtTalk is built to make the NBA experience more interactive, engaging, and community-driven by combining real-time basketball content with fan discussions, debates, and creativity.

### User Stories

1. As an NBA fan, I want to write and publish articles about games, players, and teams so that I can share my opinions with the community.
2. As a user, I want to rate players and teams after matches so that I can express my views on their performances.
3. As a basketball fan, I want to comment on articles and discussions so that I can interact with other supporters.
4. As a busy person after work, I want to express my feelings through an online basketball platform, so that I can debate and send memes to others.
5. As an NBA fan, I want to view live scores and comment at the same time so that I can be more involved in the discussion and make watching the game more exciting.
6. As a fan of a certain player or a certain team, I want to rate my favorite player or team so that I can support them better.
7. As a fan, I want to freely express my opinions about games and players so that I can have open discussions with other fans.
8. As an admin, I can publish news articles so that fans can read official NBA updates on the platform.
9. As a visitor, I can view live game scores and box scores without signing up so that I can follow NBA games quickly.

---

## Project Features

### Authentication

The platform will implement a secure email-and-password authentication system using Supabase Auth. Users must register and sign in before accessing core community functions such as commenting, rating, and participating in discussions.

In addition, article publishing will be available only to admins. This access control will help separate standard users from content creators, while encouraging higher-quality article contributions and better content management on the platform.

### Game Data & Display

The platform will provide real-time NBA game data and display it in a clear, structured interface. Users will be able to view live scores, game progress, team statistics, player statistics, and key match events during ongoing games. This feature will serve as the core information layer of the platform, ensuring that users can follow games with timely and reliable updates.

To improve usability, the game data will be presented in a responsive and easy-to-read format, allowing users to quickly understand the current game status and review important details without leaving the platform. Where possible, the data will be integrated from trusted sports data sources to ensure accuracy and consistency.

### Comment System

The platform will provide a flexible comment system for users to discuss articles, games, players, and community posts. Users can leave comments, reply to others, and participate in focused discussions around specific topics.

To improve discussion quality and readability, the system will include a top comment feature to highlight the most relevant or highly liked comments. It will also support two sorting modes: sorting by time and sorting by likes. In addition, the comment thread will support up to three levels of nesting, allowing users to reply in a structured way while keeping the discussion organized and easy to follow.

### Player Ratings (M2)

Users can rate each player's performance after a game on a scale of 1-10. The average rating will be displayed on the player card.

### Realtime Discussion (M2)

Users can open the "teams" page and see the "Join Discussion" Button, then they can enter the discussion channels which are distinguished by teams, and chat with others.

Admins will check the content of messages, in order to maintain a clean online chatting environment, as someone may send messages insulting and hurting others. If admins check that these events really happen, he will delete the related message and warn the sender.

In addition, senders can choose "Delete for myself" and "Delete for all users" in the first 5 minutes after they send a message (Note: This is telegram chatting style). If they select "Delete for all users", all users in the chatting channel cannot see this message anymore. However, after 5 minutes, they can only choose "Delete for myself", but others can still see their messages.

### Team Forum (M3)

Each NBA team has its own discussion forum. Logged-in users can create posts, reply to others, which are related to their team.

### News Articles (M3)

Only admin users can publish articles. Articles may cover various topics such as trade rumors, player retirements, draft picks, and other NBA news.

### Player Stats & Rankings (M3)

Users can view player season statistics (PPG, APG, RPG) and sort players by different stats. Data will be fetched from balldontlie API after upgrading to the GOAT plan.

### Personalized Recommendation (M3)

After users finish choosing their favorite teams in the profile page, the forum page will recommend to users some articles and posts which may relate to their favorite teams.

### Moderation System (M3)

Users can report inappropriate comments or posts. Admin users can review reports, delete content, or dismiss reports in the Admin Moderation page.

---

## System Design

### 1. Database Design

![Database Design](public/images_in_readme/database_design_m1.png)

### 2. User Flow Chart

![User Flow Chart](public/images_in_readme/Users_flow_chart_m1.png)

### 3. Database System Architecture

![Database System Architecture](public/images_in_readme/database_system_architecture_m1.png)

---

## Design Decisions

### 1. Supabase VS Self-built Database

**Chose: Supabase (PostgreSQL + RLS + Real time + built-in Auth)**

| | Supabase | Self-built Database |
| :---- | :---- | :---- |
| Pros | 1. It has built-in Auth, therefore we just need to write SQL policy, but no server codes. 2. Supabase has its own Realtime Subscription, when match scores updates, it will be automatically pushed to frontend and shown to users. 3. It has a dashboard and Table Editor, we can directly find data inside and also do some tests. | 1. We can write of any complexity with no platform constraints. 2. We may get deeper learning of backend fundamentals (API design, authentication flow, deployment) 3. We can fully control database configuration and optimization. |
| Cons | 1. It's quite hard to write RLS Policy if the logic in signup, login and other backend APIs are too complicated. 2. Our project highly depends on Supabase, if suddenly Supabase cannot be used, then our project will also be dead. | 1. If we tried to finish Auth ourselves, there might be some security vulnerabilities. 2. We have to do additional server deployment and maintenance. |

**Why did we choose Supabase?**
We chose Supabase since it is widely recommended by seniors who tried Orbital project before, for web app projects, and it's not quite hard for Y1 students to learn. After analyzing our project and evaluating our options, we found that Supabase has quite a lot of built-in features such as Auth, Realtime and RLS that matched our projects well. Since we need user authentication to finish login and signup, also discriminating administrators and normal users. In addition, since we are designing a web app which combines matches, discussion and ratings, realtime data is strongly required. Fortunately, all of these features are covered by Supabase, so we decided to choose it.

### 2. Polymorphic Comments (Single Table) vs Separate Comment Tables

**Chose: Polymorphic Comments (Single Table)**

| | Polymorphic Comments table | Separate comments table |
| :---- | :---- | :---- |
| Pros | 1. We only have to write one useComments hook, then for games/posts/articles, all of them can use the same hook. 2. Therefore the Comment Section component only had to be written once, and all pages which may be related to comments can use it. 3. If we want to add one more place to comment, like adding comments component into rating component, we don't have to create a new table, thus saving quite a lot of time. | 1. Each table can add foreign key constraints, thus making sure of data integrity. 2. Each type of comments (games/posts/articles) can have different fields, which is so-called "customization". |
| Cons | 1. No Foreign key constraint, data integrity is ensured by codes. 2. When searching and fetching data, every time we should add if..else… conditional statement for filtering. | 1. 3 tables (games/posts/articles) have the same structure, which violates DRY (Don't Repeat Yourself) Principle. 2. If we build 3 tables, then we have to write 3 hooks, which are game comments, posts comments, article comments, could definitely increase the working time. 3. If we want to use Comments components into a new place, we have to create a new table and write a new hook. |

**Why did we choose the Polymorphic comments table?**
We decided to use the comments component in three different places, which are articles, games and posts. Among these places, they have the same comment logic — only logged in users can send/delete/like comments, only the sender himself can delete, all logged in users can read and give likes. Since they have the same structure and same feature, only one table and one hook is required, therefore we don't have to maintain three sets of duplicated codes.

### 3. Edge Function Proxy for balldontlie API vs Frontend Direct API Calls

**Chose: Edge Function Proxy**

| | Edge Function proxy for API | Frontend direct API calls |
| :---- | :---- | :---- |
| Pros | 1. API Keys are hidden in the server, but not exposed in the frontend, even if a user tries to open DevTools, he cannot find it, which is safer. 2. Edge function will sync every 10 minutes, all of the users get data from Supabase, and don't have to call the API one by one. 3. Rate Limit is isolated from users, even if 1000 users are refreshing the website page, there is only 1 request to balldontlie, which is given by edge function. 4. If balldontlie suddenly cannot be called, users can still see the page, which was last synced before the outage, until the problem is solved. Our goal is to improve user feelings when using the web app. | 1. The architecture is very simple, since the frontend can directly fetch the balldontlie endpoint without writing an Edge Function. 2. Do not have to maintain Edge Function, cron job and synchronization logics. 3. Each call gives the newest data, without delay. |
| Cons | 1. Should write edge function synchronization logics, and upsert field in database, which increases complexity of development. 2. Delay of data, as I set it as 10 minutes for each synchronization. 3. The first call to the Edge function takes time, so the startup time will be longer. | 1. This is **a significant security risk** as every user can see the API when opening the DevTools. 2. May reach the rate limit of calling balldontlie API. |

**Why did we choose to use edge function proxy for API?**

**API key security is a non-negotiable requirement for our project.**
Although cron synchronizes data every 10 minutes and may cause delay in showing data, at least it is quite safe.

### 4. Per-game Player Ratings Only vs Per-game + Overall Ratings

**Chose: Per-game player ratings only**

| | Per-game Player ratings | Per-game + Overall |
| :---- | :---- | :---- |
| Pros | 1. Easier schema, since it has one table less than Per-game+Overall version. 2. The ratings have clear contexts, which is the performance of the player in this match, therefore users know who and what they are rating for. | 1. More features, with more interactive content on player pages. 2. Higher community engagement. |
| Cons | 1. Less interaction on the player page. | 1. If we do so, we should add an extra table, hook, and component that increases development workload. 2. The meaning of "overall score" is unclear—what do users base their scores on? Maybe for their whole season performance? Only Playoff performance? Whole basketball life performance? 3. Research shows that Hupu (a Chinese sports forum) doesn't actually have this feature. In fact, it only offers single-match scores. |

**Why did we choose per-game Player ratings?**
After we used Hupu and checked the rating feature, we found that it also doesn't have a logic for rating the players individually in the player detail page. Therefore we decided to cut off the feature for overall rating, as it's ambiguous and also can help us save time for developing a deeper rating feature.

### 5. No Separate Teams/Players Tables vs Normalized Schema with JOINs

**Chose: No separate teams/players tables**

| | No Separate Teams/Players | Normalized schema |
| :---- | :---- | :---- |
| Pros | 1. Easier to search for data required, by using .select() but not JOIN. 2. Schema only needs games + game_stats, fewer tables to maintain. 3. Frontend find out team information directly from TeamLogos array, no database call needed. | 1. The data is fully normalized, no redundant data. 2. Easier to rename a team, since if we want to do so, we are just required to update one record. 3. Foreign Key guarantees the data integrity. |
| Cons | 1. Team names stored in multiple places (constants.ts, TeamLogo.tsx, games table, game_stats table), therefore when we tried to rename, we are required to update all of them. 2. Data Consistency relies on codes, as there are no Foreign Key constraints. | 1. Building a teams table for only 30 entries is over-engineering, as the NBA League only has 30 teams, with no change in city or names in ten more years. 2. If we do so, our project is more complex, but it is not quite beneficial and cannot help us save time. |

**Why did we choose No separate table of teams and players?**
The NBA League has 30 teams with no change in cities and names for decades (Such as Seattle Sonics changing to Oklahoma City Thunder in 2008). Therefore the frontend reads directly from the TeamLogos array and the database stores full names, thus we have simpler code, fewer queries, less development time.

---

## Design Principles

### 1. DRY Principle
We maintained the DRY (Don't Repeat Yourself) principle in the whole project. Since we decided to comment in posts, articles and match pages, we used only one polymorphic comments table, an useComments hook and a CommentSection component in different scenarios. Without this, we would need three separate comment tables, three hooks (useGameComments, usePostComments, useArticleComments), and three CommentSection components with nearly identical logic.

### 2. Single Responsibility for Hooks
Each hook manages only one thing. For instance, useAuth manages login and logout, useGames manages match data, useRatings manages ratings and useComments manages comments. This way, when a bug occurs in ratings, we only need to debug useRatings without touching other hooks.

### 3. Least Privilege
In our project, RLS Policy ensures that normal users can only change their own data, like giving ratings, sending and deleting comments. Only users who logged in with admin accounts can delete others' comments and posts. In addition, normal users cannot send articles themselves, only admin users can do that. Since all of these permissions are enforced at the database level, even if someone tries to bypass the frontend and directly calls the Supabase API, the database will still block the request and reject it.

---

## Coding Standard

The project is built using a React and TypeScript frontend together with TailwindCSS for styling, while Supabase is used as the backend service for storing and retrieving data. The frontend is mainly organized around reusable React function components such as GameList, GameCard, TeamLine, GameDetail, and Navbar. These components are responsible for rendering the interface, displaying data to users, and handling the overall layout of the application.

For backend-related functionality, the project uses several custom hooks including useGames(), useGameStats(), useRatings(), and useAuth(). These hooks act similarly to a service layer because they handle tasks such as fetching data from Supabase, managing authentication, tracking loading states, and handling possible errors. By placing this logic inside hooks, the components remain cleaner and easier to maintain.

The project also includes helper functions such as format_date, status_color, and getTeamLogo. These are used to process and format data before it is shown on the screen. For example, some functions help convert raw data into user-friendly formats, while others map team information or determine styling values.

---

## Technical Proof of Concept

**Live demo** deployed at [https://orbital-nba-courttalk.vercel.app](https://orbital-nba-courttalk.vercel.app)

1. **Login Page:** Only Email and Password required to Login!

![Login Page](public/images_in_readme/login_page.png)

2. **Signup Page:** Use your Email, Username and Password to Signup!

![Signup Page](public/images_in_readme/signup_page.png)

3. **Profiles Page after logged in:** Can set up your 2 favorite teams here, e.g. Los Angeles Lakers and Dallas Mavericks. After you save or change your favorite teams, if succeeded, there will be a green "saved" on screen.

![Profiles Page](public/images_in_readme/profile_page.png)

4. **Game List Page:** Displays real NBA game data (Now we have true data from May 13, 2026 to May 28, 2026, will become more in next milestones, as the project calls the match data in next three days.) fetched from the balldontlie API. The page shows match scores, team names, and game status (scheduled/live/finished).

![Game List Page](public/images_in_readme/gamelist_page.png)

5. **Game Detail Page (Core Page in Project, contains most features):**

   **Overview:** Users can change the home team and the away team when showing data, can give comments on the whole match or in Players cards. If you don't login, you cannot send comments or reply to others. The whole-page screen shot is attached in the file. You can see that there are 2 buttons under Topbar, which are "OKC" and "SAS", two teams in the match.

   **Top Bar:** show the status of match (Finished/live/scheduled), show the score of home team and away team.

   **Left side — Box Score And Game Comment:** When you click "OKC" or "SAS" button, the box score table below will switch to that team's player stats, including MIN, PTS, REB, AST, STL, BLK, TO, FG%, 3P%, FT% and +/-. The players of the winning team will have a gold color of jersey number (such as players in Spurs, have gold jersey number, shown in the screenshot). And the losers will get a grey color of jersey number, which helps distinguish whether the team won or lost.

   **Below the box score** is the Game Comment section. The users who already logged in can type and send comments, give likes, and reply to others. Comments can be sorted by TOP or LATEST, which are sorted by number of likes or times sent. Replies are shown with indentation under the parent comment. Users can only see the red "Delete" button on their own comments. There are also some comments which I sent for testing the feature. Now the account is "test001" so only comments sent by test001 have a "delete" button.

   **Right side — Player Ratings And Player Comments:** Each player has a card showing their game stats (e.g. V. Wembanyama, 48:42 MIN, 41 PTS, 24 REB, which is shown in the card). Users can click "Rate Player" or "Hide Comments" / "View Comments" to interact. When you click the button "View Comments", the comment components will be shown in the frontend page and you can send comments, reply to others or give likes. Simultaneously, the "View Comments" button will change into "Hide Comments". If clicked again, the comments component will be hidden. Each player card has its own comment section, so users can discuss a specific player's performance separately from the whole game discussion.

   > **Note:** In Milestone 1, the useRatings hook has been completed but is not yet connected to the frontend. The 'Rate Player' button will be fully functional in the next Milestones.

   > **Note: This is a true screenshot in the project, but not a design sketch.**

![Game Detail Page](public/images_in_readme/gamedetail_page.png)

---

## Development Plan

### Expected Timeline

| Phase | Deadline | Owners | Key Tasks |
| ----- | :---: | :---: | ----- |
| Milestone 1 | Jun 1 | Lyu Jinhan | 1. Database schema + RLS policies 2. User authentication (login/signup/logout) 3. Game data fetching + Realtime subscription 4. Polymorphic comment system 5. Player ratings hook 6. Profile page (favorite team selection) 7. Game Detail page 8. Edge function for balldontlie API synchronization 9. Deployment on Vercel |
| | | Xu Ruijie | 1. Route configuration + global layout 2. Top navigation bar 3. Home page (hero section + game list) 4. Game List page (show matches in date) 5. Global styles (dark theme + orange accent) 6. Forum Page UI (Articles & Posts) 7. Footer Components 8. Player list page |
| Milestone 2 | Jun 29 | Lyu Jinhan | 1. Connect ratings to frontend (Rate Player button in Game Detail Page, Players card) 2. News articles backend (useArticles hook) 3. Schema v2 (reports + player_stats tables + is_deleted + chat) 4. Realtime chats in discussion page |
| | | Xu Ruijie | 1. Team Forum Page UI 2. Team forum backend (usePosts hook) 3. Standings page (East/West conference) 4. Shared UI components (Team Logos/Game Cards) 5. Add "About Us" Page, which is fully frontend. |
| Milestone 3 | Jul 27 | Lyu Jinhan | 1. Moderation System (Admin/users) 2. Reports feature and admin review page 3. Personalized recommendation 4. Upgrade API to "Goat" Plan and get true data |
| | | Xu Ruijie | 1. Articles List page (in Forum Page) 2. Post Detail page 3. Article Detail pages 4. Player Detail page |
| Splashdown | Aug 26 | Lyu Jinhan | 1. Unit + integration testing 2. Bug fixes 3. Formal Documentation |
| | | Xu Ruijie | 1. User testing 2. Project poster 3. Demo video 4. UI polish |

---

## Known Limitations

**Balldontlie API**
Now we are using the balldontlie API free plan that does not provide player box score data. If we want to get this data, we need to subscribe to the 'GOAT' plan in our balldontlie account. Since we haven't subscribed yet, the player stats shown in the screenshot are real game data, but we got them from Hupu and put them into sampleGameData.ts by hand. After some talks, we decided to upgrade to the GOAT plan in M3, after we finish all hooks and frontend pages, so that we can fetch player stats directly from the API.

**No Realtime Discussion**
Currently there is no real-time chat feature in the project, even though we finished creating tables and RLS Policies which related to the realtime discussion feature. Now, Users can only discuss through comments and forum posts, but cannot chat with each other directly.

**10 Minutes Cron**
Since we use Edge Function cron to sync game data every 10 minutes, the scores shown on the website may have up to 10 minutes delay. This means during a live game, users may not see the latest score immediately.

-- profiles policy: anyone read; users can insert and update their owns
-- insert: with check; select: using
-- complicated logics inside exist()
alter table profiles enable row level security;

create policy "Profiles are publicly readable"
on profiles for select
using (true);

create policy "Users can insert own profile"
on profiles for insert
with check (auth.uid() = id);

create policy "Users can update own profile"
on profiles for update
using (auth.uid() = id);

-- followers: anyone can read, logged-in users can follow/unfollow others(for now)
alter table followers enable row level security;

create policy "Anyone can read followers"
on followers for select
using (true);

create policy "Users can insert own follow"
on followers for insert
with check (auth.uid() = follower_id);

create policy "Users can delete own follow"
on followers for delete
using (auth.uid() = follower_id);

-- games: anyone can read, admin insert/update match data
alter table games enable row level security;

create policy "Anyone can read games"
on games for select
using (true);

create policy "Admins can insert games"
on games for insert
with check (exists (select 1 from profiles where id = auth.uid() and is_admin = true));

create policy "Admins can update games"
on games for update
using (exists (select 1 from profiles where id = auth.uid() and is_admin = true));

-- player_ratings: anyone can read
-- like hupu, only logged-in users insert/update own ratings
alter table player_ratings enable row level security;

create policy "Anyone can read player ratings"
on player_ratings for select
using (true);

create policy "Users can insert own rating"
on player_ratings for insert
with check (auth.uid() = user_id);

create policy "Users can update own rating"
on player_ratings for update
using (auth.uid() = user_id);

-- posts: public read, logged-in users can post, author/admin can delete
-- posts: public read, logged-in users can post, author/admin can delete
alter table posts enable row level security;

create policy "Anyone can read posts"
on posts for select
using (true);

create policy "Users can insert own post"
on posts for insert
with check (auth.uid() = author_id);

create policy "Authors or admins can delete posts"
on posts for delete
using (
    auth.uid() = author_id
    or exists (select 1 from profiles where id = auth.uid() and is_admin = true)
);

grant select on posts to anon;
grant select, insert, update, delete on posts to authenticated;

-- Articles: Admin can release/delete, anyone can read
-- DONT FORGET write select 1 from profiles!!
alter table articles enable row level security;

create policy "Anyone can read articles"
on articles for select
using (true);

create policy "Admin can release articles"
on articles for insert
with check (auth.uid() = user_id and exists (select 1 from profiles where id = auth.uid() and is_admin = true));

create policy "Admin can delete articles"
on articles for delete
using (exists (select 1 from profiles where id = auth.uid() and is_admin = true));

-- Comments: anyone can comment, authors or admin can delete
alter table comments enable row level security;

create policy "Anyone can read comments"
on comments for select
using (true);

create policy "Users can insert own comments"
on comments for insert
with check (auth.uid() = user_id);

create policy "Authors or admins can delete comments"
on comments for delete
using (
    auth.uid() = user_id
    or exists (select 1 from profiles where id = auth.uid() and is_admin = true)
);

-- only SERVICE_ROLE_KEY can write in
alter table game_stats enable row level security;

create policy "Anyone can read game stats"
on game_stats for select
using (true);

grant select on game_stats to anon;
grant select on game_stats to authenticated;

-- Comment_likes: all people can select, login users could only insert/delete
alter table comment_likes enable row level security;

create policy "Anyone can read likes"
on comment_likes for select
using (true);

create policy "Users can insert own like"
on comment_likes for insert
with check (auth.uid() = user_id);

create policy "Users can delete own like"
on comment_likes for delete
using (auth.uid() = user_id);

-- Anyone can read, owner/admin can delete for all -> the others cannot see
alter table chat_msg enable row level security;

create policy "Anyone can read chat messages"
on chat_msg for select
using (true);

create policy "Users can insert own chat message"
on chat_msg for insert
with check (auth.uid() = user_id);

create policy "Owner or admin can soft-delete chat message"
on chat_msg for update
using (
    auth.uid() = user_id
    or exists (select 1 from profiles where id = auth.uid() and is_admin = true)
);

-- chat_msg_hides: used for "Delete for myself"
alter table chat_msg_hides enable row level security;

create policy "Users can read own hides"
on chat_msg_hides for select
using (auth.uid() = user_id);

create policy "Users can insert own hide"
on chat_msg_hides for insert
with check (auth.uid() = user_id);

create policy "Users can delete own hide"
on chat_msg_hides for delete
using (auth.uid() = user_id);

grant select on profiles to anon;
grant select, insert, update on profiles to authenticated;

grant select on followers to anon;
grant select, insert, delete on followers to authenticated;

grant select on games to anon;
grant select on games to authenticated;

grant select on player_ratings to anon;
grant select, insert, update on player_ratings to authenticated;

grant select on posts to anon;
grant select, insert, update, delete on posts to authenticated;

grant select on articles to anon;
grant select, insert, update, delete on articles to authenticated;

grant select on comments to anon; -- solve probs: Permision denied by ...
grant select, insert, update, delete on comments to authenticated;

grant select on comment_likes to anon;
grant select, insert, delete on comment_likes to authenticated;

grant select on post_likes to anon;
grant select, insert, delete on post_likes to authenticated;

grant select on article_likes to anon;
grant select, insert, delete on article_likes to authenticated;

grant select on chat_msg to anon;
grant select, insert, update on chat_msg to authenticated;

grant select, insert, delete on chat_msg_hides to authenticated;

-- avatars bucket: public, users can only write their own files

create policy "Users can upload own files"
on storage.objects for insert
with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can update own files"
on storage.objects for update
using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

-- admin soft delete: set is_deleted = true instead of hard delete
create policy "Admins can update posts"
on posts for update
using (exists (select 1 from profiles where id = auth.uid() and is_admin = true));

create policy "Admins can update articles"
on articles for update
using (exists (select 1 from profiles where id = auth.uid() and is_admin = true));

create policy "Admins can update comments"
on comments for update
using (exists (select 1 from profiles where id = auth.uid() and is_admin = true));


alter table post_likes enable row level security;


create policy "Allow read post likes"
on post_likes
for select
to public
using (true);


create policy "Allow insert post likes"
on post_likes
for insert
to authenticated
with check (liker_user_id = auth.uid());


create policy "Allow delete post likes"
on post_likes
for delete
to authenticated
using (liker_user_id = auth.uid());

create policy "Allow read article likes"
on article_likes
for select
to public
using (true);


create policy "Allow insert article likes"
on article_likes
for insert
to authenticated
with check (liker_user_id = auth.uid());


create policy "Allow delete article likes"
on article_likes
for delete
to authenticated
using (liker_user_id = auth.uid());

-- reports: users submit their own; admin reviews all
alter table reports enable row level security;

create policy "Users can submit reports"
on reports for insert
with check (auth.uid() = reporter_id);

create policy "Users can view own reports"
on reports for select
using (auth.uid() = reporter_id);

create policy "Admins can view all reports"
on reports for select
using (exists (select 1 from profiles where id = auth.uid() and is_admin = true));

create policy "Admins can resolve reports"
on reports for update
using (exists (select 1 from profiles where id = auth.uid() and is_admin = true));

grant select on reports to anon;
grant select, insert, update on reports to authenticated;

-- private_msg: only the 2 people in the chat can read/write
alter table private_msg enable row level security;

create policy "Users can read own private messages"
on private_msg for select
using (auth.uid() = sender_id or auth.uid() = receiver_id);

create policy "Users can insert own private message"
on private_msg for insert
with check (auth.uid() = sender_id);

create policy "Sender can soft-delete own message"
on private_msg for update
using (auth.uid() = sender_id);

grant select, insert, update on private_msg to authenticated;

-- only SERVICE_ROLE_KEY can write in, synced from balldontlie
alter table players enable row level security;

create policy "Anyone can read players"
on players for select
using (true);

grant select on players to anon;
grant select on players to authenticated;

-- same as players, edge function writes, users just read
alter table season_avg enable row level security;

create policy "Anyone can read season averages"
on season_avg for select
using (true);

grant select on season_avg to anon;
grant select on season_avg to authenticated;

grant usage on schema public to service_role;
grant select, insert, update on table public.games to service_role;
grant select, insert, update on table public.game_stats to service_role; -- as updates in table,must use public.
grant select, insert, update on table public.players to service_role;
grant select, insert, update on table public.season_avg to service_role;

alter table teams enable row level security;

create policy "Anyone can read teams"
on teams for select
using (true);

grant select on teams to anon;
grant select on teams to authenticated;
grant select, insert, update on table public.teams to service_role;


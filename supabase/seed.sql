--insert auth.user as preference, set password for all 3 is "password", which used for testing
insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
values
('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'alice@test.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', now(), '{"provider":"email","providers":["email"]}', '{}', now(), now()),
('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'bob@test.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', now(), '{"provider":"email","providers":["email"]}', '{}', now(), now()),
('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@test.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', now(), '{"provider":"email","providers":["email"]}', '{}', now(), now());

insert into profiles (id, username, is_admin)
values
('00000000-0000-0000-0000-000000000001', 'alice', false), -- id match in auth.users
('00000000-0000-0000-0000-000000000002', 'bob_nba', false),
('00000000-0000-0000-0000-000000000003', 'courtadmin', true);

-- test data for games like LAL VS GSW (LAL WINNNNNNS!!)
insert into games (id, home_team, away_team, home_score, away_score, status, scheduled_at)
values
('00000000-0000-0000-0000-000000000101', 'LAL', 'GSW', 110, 105, 'finished', now() - interval '2 days'),
('00000000-0000-0000-0000-000000000102', 'BOS', 'MIA', 98, 102, 'finished', now() - interval '1 day'),
('00000000-0000-0000-0000-000000000103', 'LAL', 'BOS', null, null, 'scheduled', now() + interval '3 days');

-- some posts
insert into posts (id, user_id, team_id, title, body)
values
('00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000001', 'LAL', 'LeBron still got it', 'dropped 32 last night, dude is 40 and still cooking'),
('00000000-0000-0000-0000-000000000202', '00000000-0000-0000-0000-000000000002', 'GSW', 'Steph off tonight...', 'only 18pts on 6/20 shooting, hope he bounces back');

-- Admin writes an article，user_id must be the admin profile！
insert into articles (id, user_id, title, body, team_tags)
values
('00000000-0000-0000-0000-000000000301', '00000000-0000-0000-0000-000000000003', 'Lakers edge Warriors 110-105', 'LeBron James scored 32 points to lead the Lakers past the Warriors on Tuesday night. Anthony Davis added 24 points and 12 rebounds.', '{"LAL","GSW"}');

-- ratings for the lakers game, player_id is from the NBA API
insert into player_ratings (user_id, game_id, player_id, score)
values
('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000101', '2544', 9.0), -- alice rates LeBron
('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000101', '201939', 6.5), -- alice rates Steph
('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000101', '2544', 8.5); -- bob rates LeBron

-- comments on article, post, and game to test all 3 target types
insert into comments (user_id, target_type, target_id, body)
values
('00000000-0000-0000-0000-000000000002', 'article', '00000000-0000-0000-0000-000000000301', 'steph needs to find his rhythm again'),
('00000000-0000-0000-0000-000000000001', 'post', '00000000-0000-0000-0000-000000000202', 'yeah warriors offense was struggling too'),
('00000000-0000-0000-0000-000000000002', 'game', '00000000-0000-0000-0000-000000000101', 'lakers defense was insane in the 4th quarter');

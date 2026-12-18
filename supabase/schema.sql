-- Dapur Bersama - Community Recipe Sharing App
-- Run this entire file in Supabase Dashboard > SQL Editor.
-- This schema is for Zahwa's own Supabase project (separate from any other app).

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  username text,
  city text,
  bio text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id text primary key,
  name text not null unique,
  icon text not null default 'restaurant-outline',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  category_id text not null references public.categories(id),
  title text not null check (char_length(trim(title)) >= 3),
  description text not null check (char_length(trim(description)) >= 10),
  image_url text,
  prep_minutes integer not null default 0 check (prep_minutes >= 0),
  cook_minutes integer not null check (cook_minutes > 0),
  servings integer not null default 1 check (servings > 0),
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard')),
  rating numeric(2,1) not null default 0 check (rating >= 0 and rating <= 5),
  is_recommended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  name text not null,
  quantity text not null,
  unit text not null,
  sort_order integer not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists public.recipe_steps (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  description text not null,
  image_url text,
  sort_order integer not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists public.recipe_likes (
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (recipe_id, user_id)
);

create table if not exists public.recipe_bookmarks (
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (recipe_id, user_id)
);

create table if not exists public.recipe_comments (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(trim(body)) > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profile_follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create index if not exists recipes_author_id_idx on public.recipes(author_id);
create index if not exists recipes_category_id_idx on public.recipes(category_id);
create index if not exists recipes_created_at_idx on public.recipes(created_at desc);
create index if not exists recipe_ingredients_recipe_id_idx on public.recipe_ingredients(recipe_id, sort_order);
create index if not exists recipe_steps_recipe_id_idx on public.recipe_steps(recipe_id, sort_order);
create index if not exists recipe_comments_recipe_id_idx on public.recipe_comments(recipe_id, created_at);
create index if not exists profile_follows_follower_idx on public.profile_follows(follower_id);
create index if not exists profile_follows_following_idx on public.profile_follows(following_id);

insert into public.categories (id, name, icon, sort_order) values
  ('breakfast', 'Breakfast', 'sunny-outline', 1),
  ('main-course', 'Main Course', 'restaurant-outline', 2),
  ('soup', 'Soup', 'nutrition-outline', 3),
  ('snack', 'Snack', 'pizza-outline', 4),
  ('drink', 'Drink', 'cafe-outline', 5),
  ('dessert', 'Dessert', 'ice-cream-outline', 6),
  ('healthy', 'Healthy', 'fitness-outline', 7),
  ('vegetarian', 'Vegetarian', 'leaf-outline', 8)
on conflict (id) do update set
  name = excluded.name,
  icon = excluded.icon,
  sort_order = excluded.sort_order;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, username, bio)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    split_part(new.email, '@', 1),
    'Home cook sharing everyday recipes with the community.'
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = excluded.full_name,
    updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists recipes_set_updated_at on public.recipes;
create trigger recipes_set_updated_at
  before update on public.recipes
  for each row execute function public.set_updated_at();

drop trigger if exists recipe_comments_set_updated_at on public.recipe_comments;
create trigger recipe_comments_set_updated_at
  before update on public.recipe_comments
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.recipe_steps enable row level security;
alter table public.recipe_likes enable row level security;
alter table public.recipe_bookmarks enable row level security;
alter table public.recipe_comments enable row level security;
alter table public.profile_follows enable row level security;

-- Guest (anon) reads: categories, recipes, ingredients, steps, profiles,
-- comments, likes and follows are publicly readable so guests can browse
-- without an account. Writes below are authenticated-only. Bookmark rows
-- stay owner-only, so a guest sees saves count as 0 (known limitation).
grant select on public.profiles, public.categories, public.recipes,
  public.recipe_ingredients, public.recipe_steps, public.recipe_likes,
  public.recipe_bookmarks, public.recipe_comments, public.profile_follows
  to anon, authenticated;

grant insert, update, delete on public.profiles, public.recipes,
  public.recipe_ingredients, public.recipe_steps, public.recipe_likes,
  public.recipe_bookmarks, public.recipe_comments, public.profile_follows
  to authenticated;

-- Profiles
drop policy if exists "Profiles are readable by everyone" on public.profiles;
create policy "Profiles are readable by everyone"
  on public.profiles for select using (true);

drop policy if exists "Users create their own profile" on public.profiles;
create policy "Users create their own profile"
  on public.profiles for insert to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users update their own profile" on public.profiles;
create policy "Users update their own profile"
  on public.profiles for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Categories
drop policy if exists "Categories are readable by everyone" on public.categories;
create policy "Categories are readable by everyone"
  on public.categories for select using (true);

-- Recipes
drop policy if exists "Recipes are readable by everyone" on public.recipes;
create policy "Recipes are readable by everyone"
  on public.recipes for select using (true);

drop policy if exists "Users create their own recipes" on public.recipes;
create policy "Users create their own recipes"
  on public.recipes for insert to authenticated
  with check (auth.uid() = author_id);

drop policy if exists "Users update their own recipes" on public.recipes;
create policy "Users update their own recipes"
  on public.recipes for update to authenticated
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

drop policy if exists "Users delete their own recipes" on public.recipes;
create policy "Users delete their own recipes"
  on public.recipes for delete to authenticated
  using (auth.uid() = author_id);

-- Ingredients
drop policy if exists "Ingredients are readable by everyone" on public.recipe_ingredients;
create policy "Ingredients are readable by everyone"
  on public.recipe_ingredients for select using (true);

drop policy if exists "Recipe owners manage ingredients" on public.recipe_ingredients;
create policy "Recipe owners manage ingredients"
  on public.recipe_ingredients for all to authenticated
  using (
    exists (
      select 1 from public.recipes
      where recipes.id = recipe_ingredients.recipe_id
        and recipes.author_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.recipes
      where recipes.id = recipe_ingredients.recipe_id
        and recipes.author_id = auth.uid()
    )
  );

-- Steps
drop policy if exists "Steps are readable by everyone" on public.recipe_steps;
create policy "Steps are readable by everyone"
  on public.recipe_steps for select using (true);

drop policy if exists "Recipe owners manage steps" on public.recipe_steps;
create policy "Recipe owners manage steps"
  on public.recipe_steps for all to authenticated
  using (
    exists (
      select 1 from public.recipes
      where recipes.id = recipe_steps.recipe_id
        and recipes.author_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.recipes
      where recipes.id = recipe_steps.recipe_id
        and recipes.author_id = auth.uid()
    )
  );

-- Likes
drop policy if exists "Likes are readable by everyone" on public.recipe_likes;
create policy "Likes are readable by everyone"
  on public.recipe_likes for select using (true);

drop policy if exists "Users like recipes" on public.recipe_likes;
create policy "Users like recipes"
  on public.recipe_likes for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users unlike recipes" on public.recipe_likes;
create policy "Users unlike recipes"
  on public.recipe_likes for delete to authenticated
  using (auth.uid() = user_id);

-- Bookmarks
drop policy if exists "Bookmarks are readable by their owner" on public.recipe_bookmarks;
create policy "Bookmarks are readable by their owner"
  on public.recipe_bookmarks for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users save bookmarks" on public.recipe_bookmarks;
create policy "Users save bookmarks"
  on public.recipe_bookmarks for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users delete bookmarks" on public.recipe_bookmarks;
create policy "Users delete bookmarks"
  on public.recipe_bookmarks for delete to authenticated
  using (auth.uid() = user_id);

-- Comments
drop policy if exists "Comments are readable by everyone" on public.recipe_comments;
create policy "Comments are readable by everyone"
  on public.recipe_comments for select using (true);

drop policy if exists "Users create their own comments" on public.recipe_comments;
create policy "Users create their own comments"
  on public.recipe_comments for insert to authenticated
  with check (auth.uid() = author_id);

drop policy if exists "Users update their own comments" on public.recipe_comments;
create policy "Users update their own comments"
  on public.recipe_comments for update to authenticated
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

drop policy if exists "Users delete their own comments" on public.recipe_comments;
create policy "Users delete their own comments"
  on public.recipe_comments for delete to authenticated
  using (auth.uid() = author_id);

-- Profile follows
drop policy if exists "Follows are readable by everyone" on public.profile_follows;
create policy "Follows are readable by everyone"
  on public.profile_follows for select using (true);
drop policy if exists "Users follow chefs" on public.profile_follows;
create policy "Users follow chefs"
  on public.profile_follows for insert to authenticated
  with check (auth.uid() = follower_id);
drop policy if exists "Users unfollow chefs" on public.profile_follows;
create policy "Users unfollow chefs"
  on public.profile_follows for delete to authenticated
  using (auth.uid() = follower_id);

-- Storage buckets
insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', true),
  ('recipe-images', 'recipe-images', true),
  ('recipe-step-images', 'recipe-step-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Dapur Bersama images are publicly readable" on storage.objects;
create policy "Dapur Bersama images are publicly readable"
  on storage.objects for select
  using (bucket_id in ('avatars', 'recipe-images', 'recipe-step-images'));

drop policy if exists "Users upload their own images" on storage.objects;
create policy "Users upload their own images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id in ('avatars', 'recipe-images', 'recipe-step-images')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users update their own images" on storage.objects;
create policy "Users update their own images"
  on storage.objects for update to authenticated
  using (
    bucket_id in ('avatars', 'recipe-images', 'recipe-step-images')
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id in ('avatars', 'recipe-images', 'recipe-step-images')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users delete their own images" on storage.objects;
create policy "Users delete their own images"
  on storage.objects for delete to authenticated
  using (
    bucket_id in ('avatars', 'recipe-images', 'recipe-step-images')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Farmwest : base PostgreSQL du serveur de jeu (remplace Supabase, 25/11/2026). Rejouable sans risque (if not exists).
-- Préfixe de tables gardé : ferme_ (règle du projet).
create table if not exists ferme_players_acc (          -- un joueur = un appareil (jeton secret gardé dans son navigateur)
  id          uuid primary key default gen_random_uuid(),
  token_hash  text unique not null,
  name        text not null default 'Fermier',
  look        jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  seen_at     timestamptz not null default now()
);
-- 28/11 : profils (choix « Qui joue ? », avatar, code PIN) et appareils reconnus (jeton secret gardé par l'appareil)
alter table ferme_players_acc add column if not exists pin_hash text;
alter table ferme_players_acc add column if not exists pin_clair text;   -- 29/11 : code en clair, rendu par le mode god
alter table ferme_players_acc add column if not exists avatar text not null default 'look';
create table if not exists ferme_devices (
  token_hash text primary key,
  acc_id     uuid not null references ferme_players_acc(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists ferme_games (
  id          uuid primary key default gen_random_uuid(),
  code        text unique,                                -- FERME-7K2Q (multijoueur seulement)
  mode        text not null check (mode in ('solo','multi')),
  owner_id    uuid not null references ferme_players_acc(id) on delete cascade,
  max_players smallint not null default 4,
  created_at  timestamptz not null default now()
);
create table if not exists ferme_players (                -- qui joue dans quelle partie, sur quelle ferme
  game_id   uuid not null references ferme_games(id) on delete cascade,
  player_id uuid not null references ferme_players_acc(id) on delete cascade,
  farm_lot  smallint not null check (farm_lot between 0 and 3),
  name      text not null default 'Fermier',
  joined_at timestamptz not null default now(),
  primary key (game_id, player_id),
  unique (game_id, farm_lot)
);
create table if not exists ferme_saves (
  game_id   uuid not null references ferme_games(id) on delete cascade,
  player_id uuid not null references ferme_players_acc(id) on delete cascade,
  data      jsonb not null,
  version   text,
  saved_at  timestamptz not null default now(),
  primary key (game_id, player_id)
);
create table if not exists ferme_market_listings (        -- marché entre joueurs
  id          uuid primary key default gen_random_uuid(),
  seller_id   uuid not null references ferme_players_acc(id) on delete cascade,
  seller_name text not null,
  item        text not null,
  qty         int  not null check (qty > 0 and qty <= 999),
  price       int  not null check (price > 0),
  status      text not null default 'open' check (status in ('open','sold','cancelled')),
  buyer_id    uuid references ferme_players_acc(id) on delete set null,
  claimed     boolean not null default false,
  created_at  timestamptz not null default now(),
  sold_at     timestamptz
);
create index if not exists ferme_market_open_idx on ferme_market_listings(status, created_at desc);
-- 25/11 (demande de l'utilisateur) : on choisit sa ferme au début ; tant qu'elle n'est pas choisie, farm_lot est vide.
-- La contrainte unique (game_id, farm_lot) garantit qu'une ferme prise ne peut plus l'être par un autre joueur.
alter table ferme_players alter column farm_lot drop not null;
-- 25/11 : petites valeurs du serveur (ex. remise à zéro des parties déjà faite).
create table if not exists ferme_meta (k text primary key, v text not null);

-- 27/11 (soir) : textes du jeu modifiés depuis l'éditeur (mode god) : clé du registre (src/systems/texts.js) → texte ou liste.
create table if not exists ferme_texts (
  k   text primary key,
  v   jsonb not null,
  by_name text,
  at  timestamptz not null default now()
);

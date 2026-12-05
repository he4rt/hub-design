-- He4rt Hub relational model: every type of src/mocks/db.ts as tables, in SQLite.
-- Table and column names follow the Laravel conventions (snake_case, plural tables, *_at timestamps),
-- so each table becomes a migration without renaming. Dates are ISO 8601 text, booleans are 0/1.
-- Ids are text: the seed keeps the prototype ids ('u1', 'p1'); new rows get short random ids.

PRAGMA foreign_keys = ON;

----------------------------------------------------------------------------------------------------
-- Accounts and authentication
----------------------------------------------------------------------------------------------------

-- One account of the shared He4rt identity (Hub, Basement, Job Finder).
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  email_verified_at TEXT,
  -- bcrypt hash; null for accounts created by social login.
  password TEXT,
  -- Staff is admin and super-admin; captain and validator are not roles.
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'admin', 'super-admin')),
  -- Staff the super admin qualified to approve validators; being staff is not enough.
  approves_validators INTEGER NOT NULL DEFAULT 0 CHECK (approves_validators IN (0, 1)),
  origin TEXT NOT NULL DEFAULT 'hub' CHECK (origin IN ('hub', 'basement', 'job-finder')),
  username TEXT NOT NULL UNIQUE,
  -- Required at sign-up; nobody under 18 has an account. Never public.
  birth_date TEXT NOT NULL,
  usage_notice_accepted_at TEXT,
  terms_accepted_at TEXT,
  showcase_guidelines_accepted_at TEXT,
  -- Part of the staff's floor for squads.
  code_of_conduct_accepted_at TEXT,
  onboarding_started_at TEXT,
  onboarded_at TEXT,
  objective TEXT CHECK (objective IN ('learn', 'get-job', 'grow')),
  -- Private: only the member sees it.
  starting_point TEXT CHECK (starting_point IN ('beginner', 'junior', 'mid', 'senior')),
  situation TEXT CHECK (situation IN ('working', 'seeking', 'studying')),
  -- Only the administration sees it.
  open_to_opportunities INTEGER NOT NULL DEFAULT 0 CHECK (open_to_opportunities IN (0, 1)),
  city_name TEXT,
  city_uf TEXT,
  photo_url TEXT,
  bio TEXT NOT NULL DEFAULT '',
  portfolio_url TEXT NOT NULL DEFAULT '',
  -- Profiles are born private.
  published INTEGER NOT NULL DEFAULT 0 CHECK (published IN (0, 1)),
  -- First time the profile completeness reached 100%. The percent itself is computed, not stored.
  profile_completed_at TEXT,
  profile_reminder_dismissals INTEGER NOT NULL DEFAULT 0,
  profile_reminder_hidden_until TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  -- Soft delete: the member deleted the account. The row stays anonymized so public, collective records keep an author.
  deleted_at TEXT,
  -- Suspended by the staff: the member cannot sign in and reads the reason there. The staff reactivates.
  suspended_at TEXT,
  suspension_reason TEXT,
  suspended_by TEXT REFERENCES users (id),
  CHECK ((city_name IS NULL) = (city_uf IS NULL)),
  CHECK ((suspended_at IS NULL) = (suspension_reason IS NULL) AND (suspended_at IS NULL) = (suspended_by IS NULL))
);

CREATE TABLE user_areas (
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  area TEXT NOT NULL CHECK (area IN ('front-end', 'back-end', 'full-stack', 'mobile', 'qa', 'devops', 'data-ai', 'cybersec')),
  position INTEGER NOT NULL,
  PRIMARY KEY (user_id, area)
);

CREATE TABLE user_languages (
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  language TEXT NOT NULL,
  position INTEGER NOT NULL,
  PRIMARY KEY (user_id, language)
);

CREATE TABLE user_spoken_languages (
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  language TEXT NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('basic', 'intermediate', 'advanced', 'fluent', 'native')),
  position INTEGER NOT NULL,
  PRIMARY KEY (user_id, language)
);

-- Discord, GitHub and Google sign in; LinkedIn only links. One account per provider and handle.
CREATE TABLE linked_accounts (
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('discord', 'github', 'google', 'linkedin')),
  handle TEXT NOT NULL,
  linked_at TEXT NOT NULL,
  PRIMARY KEY (user_id, provider),
  UNIQUE (provider, handle)
);

-- Areas and languages suggested from the member's GitHub repositories, waiting for confirmation.
CREATE TABLE github_suggestion_items (
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('area', 'language')),
  value TEXT NOT NULL,
  position INTEGER NOT NULL,
  PRIMARY KEY (user_id, kind, value)
);

-- Same table as Laravel's password broker.
CREATE TABLE password_reset_tokens (
  email TEXT PRIMARY KEY COLLATE NOCASE,
  token TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- Server-side sessions. The member (/app) and the admin (/admin) are separate guards with separate
-- cookies, so signing in to one never signs in to the other. A guest session has no user.
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  guard TEXT NOT NULL CHECK (guard IN ('web', 'admin')),
  user_id TEXT REFERENCES users (id) ON DELETE CASCADE,
  ip_address TEXT,
  user_agent TEXT,
  created_at TEXT NOT NULL,
  last_activity_at TEXT NOT NULL
);
CREATE INDEX sessions_user_id_index ON sessions (user_id);

-- Wrong passwords at login, per guard and e-mail (whether or not the e-mail has an account, so nothing says
-- who is registered). After LOGIN_MAX_ATTEMPTS in a row the e-mail waits until locked_until; a correct login
-- deletes the row. Not part of the model: the actions never read it (src/mocks/login-throttle.ts).
CREATE TABLE login_attempts (
  guard TEXT NOT NULL CHECK (guard IN ('web', 'admin')),
  email TEXT NOT NULL COLLATE NOCASE,
  attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TEXT,
  last_attempt_at TEXT NOT NULL,
  PRIMARY KEY (guard, email)
);

-- Social login waiting in the session: a new e-mail goes to the sign-up form ('sign-up'); an
-- account without a confirmed e-mail is linked after a password login ('link').
CREATE TABLE pending_social_identities (
  session_id TEXT PRIMARY KEY REFERENCES sessions (id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('sign-up', 'link')),
  provider TEXT NOT NULL CHECK (provider IN ('discord', 'github', 'google')),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  email_verified INTEGER NOT NULL CHECK (email_verified IN (0, 1)),
  handle TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- What PostHog would receive. The payload is free-form by nature, so it stays JSON.
CREATE TABLE analytics_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event TEXT NOT NULL,
  props TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(props)),
  at TEXT NOT NULL
);

----------------------------------------------------------------------------------------------------
-- Profile and trajectory (/members/:username). Identity lives only in users.
----------------------------------------------------------------------------------------------------

CREATE TABLE member_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  -- Picture on top of the profile header, as a data URL; NULL shows the ink band.
  cover_image_url TEXT
);

CREATE TABLE declared_knowledge (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  competency TEXT NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('basic', 'intermediate', 'advanced')),
  declared_at TEXT NOT NULL,
  visibility TEXT NOT NULL CHECK (visibility IN ('private', 'community', 'public'))
);
CREATE INDEX declared_knowledge_user_id_index ON declared_knowledge (user_id);

CREATE TABLE learning_records (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  origin TEXT NOT NULL CHECK (origin IN ('member', 'basement')),
  completed_at TEXT NOT NULL,
  -- Link to the certificate; a validator's public ones show on every validation.
  url TEXT,
  visibility TEXT NOT NULL CHECK (visibility IN ('private', 'community', 'public'))
);
CREATE INDEX learning_records_user_id_index ON learning_records (user_id);

CREATE TABLE experience_records (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  organization TEXT NOT NULL,
  description TEXT,
  started_at TEXT NOT NULL,
  ended_at TEXT,
  visibility TEXT NOT NULL CHECK (visibility IN ('private', 'community', 'public'))
);
CREATE INDEX experience_records_user_id_index ON experience_records (user_id);

-- Article written outside the Hub, such as on dev.to.
CREATE TABLE articles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  summary TEXT,
  url TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('dev.to')),
  published_at TEXT NOT NULL,
  visibility TEXT NOT NULL CHECK (visibility IN ('private', 'community', 'public'))
);
CREATE INDEX articles_user_id_index ON articles (user_id);

-- Commit, pull request or repository the member picked; project_id is a squad project, if any.
CREATE TABLE technical_evidences (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('commit', 'pull-request', 'repository')),
  repository TEXT NOT NULL,
  ref TEXT,
  title TEXT NOT NULL,
  context TEXT NOT NULL,
  url TEXT NOT NULL,
  date TEXT NOT NULL,
  project_id TEXT REFERENCES projects (id),
  visibility TEXT NOT NULL CHECK (visibility IN ('private', 'community', 'public'))
);
CREATE INDEX technical_evidences_user_id_index ON technical_evidences (user_id);

-- Matriz: the member's self-assessment of the skills of their areas. Only the member reads it.
CREATE TABLE skill_matrices (
  user_id TEXT PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  area TEXT NOT NULL CHECK (area IN ('front-end', 'back-end', 'cybersec', 'qa')),
  seniority TEXT NOT NULL CHECK (seniority IN ('junior-1', 'junior-2', 'mid-1', 'mid-2', 'senior')),
  completed_at TEXT,
  reassess_in TEXT CHECK (reassess_in IN ('2w', '1m', '3m', '6m', '1y', '2y')),
  promotion_in TEXT CHECK (promotion_in IN ('2w', '1m', '3m', '6m', '1y', '2y')),
  updated_at TEXT NOT NULL
);

CREATE TABLE skill_matrix_skills (
  user_id TEXT NOT NULL REFERENCES skill_matrices (user_id) ON DELETE CASCADE,
  skill TEXT NOT NULL,
  current_level INTEGER NOT NULL CHECK (current_level BETWEEN 1 AND 10),
  target_level INTEGER CHECK (target_level BETWEEN current_level AND 10),
  PRIMARY KEY (user_id, skill)
);

----------------------------------------------------------------------------------------------------
-- Feed: the learning diary
----------------------------------------------------------------------------------------------------

-- A member's own project, shared in the Feed from one of their GitHub repositories (not a squad project).
-- The read_* columns are the last read of the He4rt GitHub App; they stay when the repository disappears.
CREATE TABLE member_projects (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  repository_full_name TEXT NOT NULL,
  repository_url TEXT NOT NULL,
  pitch TEXT NOT NULL,
  read_name TEXT NOT NULL,
  read_description TEXT,
  read_language TEXT,
  read_license TEXT,
  read_pushed_at TEXT NOT NULL,
  product_md TEXT,
  product_metrics_md TEXT,
  readme_md TEXT,
  repository_status TEXT NOT NULL DEFAULT 'available' CHECK (repository_status IN ('available', 'unavailable')),
  read_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
-- One project per repository: sharing the same link again leads to the existing one.
CREATE UNIQUE INDEX member_projects_repository_unique ON member_projects (repository_full_name COLLATE NOCASE);

CREATE TABLE member_project_revisions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id TEXT NOT NULL REFERENCES member_projects (id) ON DELETE CASCADE,
  intent TEXT NOT NULL CHECK (intent IN ('showcase', 'help')),
  pitch TEXT NOT NULL,
  help_request TEXT,
  replaced_at TEXT NOT NULL
);

CREATE TABLE feed_posts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id),
  learned TEXT NOT NULL,
  applied TEXT NOT NULL,
  -- Obsolete (04/12): the monthly poll (objective_check_ins) replaced it; new posts leave it null. Only its author reads it.
  objective_progress TEXT CHECK (objective_progress IN ('none', 'little', 'a-lot', 'very-much')),
  learning_id TEXT REFERENCES learning_records (id) ON DELETE SET NULL,
  -- Set when the post shares a member project; its text lives in the project and learned/applied stay empty.
  project_id TEXT REFERENCES member_projects (id),
  shared_on_feed INTEGER NOT NULL DEFAULT 1 CHECK (shared_on_feed IN (0, 1)),
  shown_on_profile INTEGER NOT NULL DEFAULT 0 CHECK (shown_on_profile IN (0, 1)),
  show_reaction_counts INTEGER NOT NULL DEFAULT 0 CHECK (show_reaction_counts IN (0, 1)),
  created_at TEXT NOT NULL,
  edited_at TEXT,
  -- Soft delete: gone for every member, kept for moderation and audit.
  deleted_at TEXT,
  -- Removed by the staff: the author sees the reason; who removed it stays with the administration.
  removal_reason TEXT,
  removed_by TEXT REFERENCES users (id),
  removed_at TEXT
);
CREATE INDEX feed_posts_feed_index ON feed_posts (shared_on_feed, deleted_at, created_at);
CREATE INDEX feed_posts_user_id_index ON feed_posts (user_id, created_at);

-- Earlier versions of a post's text, seen only by moderation.
CREATE TABLE feed_post_revisions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id TEXT NOT NULL REFERENCES feed_posts (id) ON DELETE CASCADE,
  learned TEXT NOT NULL,
  applied TEXT NOT NULL,
  objective_progress TEXT CHECK (objective_progress IN ('none', 'little', 'a-lot', 'very-much')),
  replaced_at TEXT NOT NULL
);
CREATE INDEX feed_post_revisions_post_id_index ON feed_post_revisions (post_id, replaced_at);

-- Learning reactions; a reader marks each type at most once. Never XP, never a ranking.
CREATE TABLE feed_post_reactions (
  post_id TEXT NOT NULL REFERENCES feed_posts (id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('inspiring', 'learned', 'support', 'liked')),
  created_at TEXT NOT NULL,
  PRIMARY KEY (post_id, user_id, type)
);

-- A member's study track ("trilha").
CREATE TABLE feed_collections (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE UNIQUE INDEX feed_collections_user_name_unique ON feed_collections (user_id, name COLLATE NOCASE);

CREATE TABLE feed_collection_posts (
  collection_id TEXT NOT NULL REFERENCES feed_collections (id) ON DELETE CASCADE,
  post_id TEXT NOT NULL REFERENCES feed_posts (id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  PRIMARY KEY (collection_id, post_id)
);

CREATE TABLE feed_bookmarks (
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  post_id TEXT NOT NULL REFERENCES feed_posts (id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  PRIMARY KEY (user_id, post_id)
);

-- Short comments on a post; no replies, no reactions. Soft delete keeps them for moderation.
CREATE TABLE feed_comments (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES feed_posts (id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  deleted_at TEXT,
  -- Removed by the staff, like a post.
  removal_reason TEXT,
  removed_by TEXT REFERENCES users (id),
  removed_at TEXT,
  -- Last edit by the author; members read the mark "editado".
  edited_at TEXT
);
CREATE INDEX feed_comments_post_id_index ON feed_comments (post_id, created_at);

-- Mural da He4rt: the community's official posts, always signed by He4rt Developers. Who created,
-- published, edited and unpublished each one stays here, for the staff. States that follow dates
-- (event happening, application closing) are computed, never stored.
CREATE TABLE mural_posts (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('news', 'notice', 'application', 'event')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  link_url TEXT,
  project_id TEXT REFERENCES projects (id),
  opens_at TEXT,
  closes_at TEXT,
  starts_at TEXT,
  duration_minutes INTEGER,
  -- EventPlace as JSON: online (platform, url) or in person (venue, address, city, uf).
  place TEXT,
  recording_url TEXT,
  pinned_at TEXT,
  created_by TEXT NOT NULL REFERENCES users (id),
  created_at TEXT NOT NULL,
  published_by TEXT REFERENCES users (id),
  -- Null for a draft; a future date when scheduled.
  publish_at TEXT,
  edited_at TEXT,
  unpublished_at TEXT,
  unpublished_by TEXT REFERENCES users (id),
  CHECK (kind <> 'application' OR (project_id IS NOT NULL AND opens_at IS NOT NULL AND closes_at IS NOT NULL)),
  CHECK (kind <> 'event' OR (starts_at IS NOT NULL AND duration_minutes IS NOT NULL AND place IS NOT NULL)),
  CHECK (pinned_at IS NULL OR kind = 'notice')
);

-- Earlier versions of a published post, oldest first, seen only by the staff.
CREATE TABLE mural_post_revisions (
  post_id TEXT NOT NULL REFERENCES mural_posts (id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  content TEXT NOT NULL,
  edited_by TEXT NOT NULL REFERENCES users (id),
  replaced_at TEXT NOT NULL,
  notified_members INTEGER CHECK (notified_members IN (0, 1)),
  PRIMARY KEY (post_id, position)
);

CREATE TABLE mural_post_reactions (
  post_id TEXT NOT NULL REFERENCES mural_posts (id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('hype', 'wow', 'achievement')),
  created_at TEXT NOT NULL,
  PRIMARY KEY (post_id, user_id, type)
);

-- Last time a member opened the mural, for the dot on its sidebar item.
CREATE TABLE mural_reads (
  user_id TEXT PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  seen_at TEXT NOT NULL
);

CREATE TABLE mural_notification_opt_outs (
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('event', 'application')),
  PRIMARY KEY (user_id, kind)
);

-- Bell notifications a member turned off, by preference (src/mocks/notifications.ts). The mandatory ones have no row.
CREATE TABLE notification_opt_outs (
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  preference TEXT NOT NULL,
  PRIMARY KEY (user_id, preference)
);

-- Laravel's database notifications (`php artisan notifications:table`); notifiable_type is always User.
-- `data` holds the pt-BR title and the link the bell shows, so the screen needs no logic per type.
CREATE TABLE notifications (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  notifiable_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  data TEXT NOT NULL,
  read_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX notifications_notifiable_id_index ON notifications (notifiable_id, created_at);

-- Single-row settings of the community, changed by the staff.
CREATE TABLE community_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  whatsapp_invite_url TEXT,
  whatsapp_invite_updated_at TEXT,
  whatsapp_invite_updated_by TEXT REFERENCES users (id) ON DELETE SET NULL
);

CREATE TABLE home_banners (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('notice', 'partner')),
  partner TEXT,
  text TEXT NOT NULL,
  link_label TEXT,
  link_url TEXT,
  active INTEGER NOT NULL CHECK (active IN (0, 1)),
  created_at TEXT NOT NULL,
  CHECK ((kind = 'partner') = (partner IS NOT NULL)),
  CHECK ((link_label IS NULL) = (link_url IS NULL))
);

----------------------------------------------------------------------------------------------------
-- Forum
----------------------------------------------------------------------------------------------------

CREATE TABLE discussions (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('question', 'technical', 'learning')),
  author_id TEXT NOT NULL REFERENCES users (id),
  body TEXT NOT NULL,
  -- Polymorphic context, like a Laravel morph: a squad, a project or one of the author's posts.
  context_type TEXT CHECK (context_type IN ('squad', 'project', 'post')),
  context_id TEXT,
  solved_reply_id TEXT REFERENCES discussion_replies (id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  CHECK ((context_type IS NULL) = (context_id IS NULL))
);
CREATE INDEX discussions_context_index ON discussions (context_type, context_id);

CREATE TABLE discussion_replies (
  id TEXT PRIMARY KEY,
  discussion_id TEXT NOT NULL REFERENCES discussions (id) ON DELETE CASCADE,
  author_id TEXT NOT NULL REFERENCES users (id),
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX discussion_replies_discussion_id_index ON discussion_replies (discussion_id, created_at);

----------------------------------------------------------------------------------------------------
-- Showcase: projects members present to get feedback
----------------------------------------------------------------------------------------------------

-- A null published_at is the author's draft, saved as they type; the slug comes with the publication.
CREATE TABLE showcase_projects (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE,
  title TEXT NOT NULL CHECK (length(title) <= 50),
  summary TEXT NOT NULL CHECK (length(summary) <= 140),
  area TEXT NOT NULL CHECK (area IN ('development', 'design', 'content', 'data', 'other')),
  author_id TEXT NOT NULL REFERENCES users (id),
  link TEXT NOT NULL,
  kind TEXT,
  data_source TEXT,
  area_name TEXT,
  about TEXT NOT NULL,
  about_source TEXT NOT NULL DEFAULT 'written' CHECK (about_source IN ('readme', 'written')),
  article_file_name TEXT,
  article_markdown TEXT,
  commercial INTEGER NOT NULL DEFAULT 0,
  -- Shared in the Feed too, by the author's choice when publishing.
  shared_on_feed INTEGER NOT NULL DEFAULT 0 CHECK (shared_on_feed IN (0, 1)),
  -- A published project shows on the author's profile unless they choose "Não mostrar no perfil".
  shown_on_profile INTEGER NOT NULL DEFAULT 1 CHECK (shown_on_profile IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  published_at TEXT,
  -- The author deleted it: it leaves the Showcase, the profile and the Feed; its feedback stays archived.
  deleted_at TEXT,
  CHECK (slug IS NOT NULL OR published_at IS NULL)
);
CREATE INDEX showcase_projects_published_at_index ON showcase_projects (published_at);
CREATE INDEX showcase_projects_author_id_index ON showcase_projects (author_id);

CREATE TABLE showcase_project_tools (
  project_id TEXT NOT NULL REFERENCES showcase_projects (id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  name TEXT NOT NULL,
  PRIMARY KEY (project_id, position)
);

-- Up to 4; the first is the card's cover. The prototype keeps the image itself (a data URL).
CREATE TABLE showcase_project_images (
  project_id TEXT NOT NULL REFERENCES showcase_projects (id) ON DELETE CASCADE,
  position INTEGER NOT NULL CHECK (position BETWEEN 0 AND 3),
  url TEXT NOT NULL,
  PRIMARY KEY (project_id, position)
);

-- 0 to 2 per project; none means open to general feedback. The topic comes from the area's list.
CREATE TABLE showcase_help_requests (
  id TEXT NOT NULL UNIQUE,
  project_id TEXT NOT NULL REFERENCES showcase_projects (id) ON DELETE CASCADE,
  position INTEGER NOT NULL CHECK (position BETWEEN 0 AND 1),
  question TEXT NOT NULL CHECK (length(question) <= 120),
  context TEXT CHECK (length(context) <= 280),
  topic TEXT,
  PRIMARY KEY (project_id, position)
);

-- A Desenvolvimento project pulled from GitHub: what the GitHub App read from the repository.
CREATE TABLE showcase_project_repositories (
  project_id TEXT PRIMARY KEY REFERENCES showcase_projects (id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  archived INTEGER NOT NULL DEFAULT 0,
  pushed_at TEXT NOT NULL,
  open_issues INTEGER NOT NULL CHECK (open_issues >= 0),
  license TEXT,
  read_at TEXT NOT NULL
);

CREATE TABLE showcase_project_repository_languages (
  project_id TEXT NOT NULL REFERENCES showcase_project_repositories (project_id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  name TEXT NOT NULL,
  PRIMARY KEY (project_id, position)
);

-- The card's count is a withCount over the feedbacks without a parent, never a stored column.
-- A reply has a parent, one level deep.
CREATE TABLE showcase_feedbacks (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES showcase_projects (id) ON DELETE CASCADE,
  author_id TEXT NOT NULL REFERENCES users (id),
  parent_id TEXT REFERENCES showcase_feedbacks (id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX showcase_feedbacks_project_id_index ON showcase_feedbacks (project_id, created_at);

-- The help requests a feedback quotes; worked out from the body when it is stored.
CREATE TABLE showcase_feedback_questions (
  feedback_id TEXT NOT NULL REFERENCES showcase_feedbacks (id) ON DELETE CASCADE,
  help_request_id TEXT NOT NULL REFERENCES showcase_help_requests (id) ON DELETE CASCADE,
  PRIMARY KEY (feedback_id, help_request_id)
);

CREATE TABLE showcase_feedback_votes (
  feedback_id TEXT NOT NULL REFERENCES showcase_feedbacks (id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  PRIMARY KEY (feedback_id, user_id)
);

CREATE TABLE showcase_saves (
  project_id TEXT NOT NULL REFERENCES showcase_projects (id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  PRIMARY KEY (project_id, user_id)
);

----------------------------------------------------------------------------------------------------
-- Squads and projects (docs/squads.md)
----------------------------------------------------------------------------------------------------

-- Never deleted, only inactive. A null captain is a vacancy.
CREATE TABLE squads (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  captain_id TEXT REFERENCES users (id),
  -- When the current captain took over: the subcaptain vote opens by itself after subcaptain_vote_open_days.
  captain_since TEXT,
  -- Since when the squad has no captain (first seen without one); feeds the staff's Acompanhamento after 14 days.
  captainless_since TEXT,
  -- Elected by the squad or invited by the captain; takes over at once when the captain leaves.
  subcaptain_id TEXT REFERENCES users (id),
  -- The subcaptain left the role or became captain: another vote opens by itself as soon as it can.
  subcaptain_vacated_at TEXT,
  subcaptain_invitee_id TEXT REFERENCES users (id),
  -- The crest: shape, symbol and color, chosen by the staff; the captain can change it.
  crest_shape TEXT CHECK (crest_shape IN ('shield', 'banner', 'hexagon', 'diamond', 'circle')),
  crest_symbol TEXT,
  crest_color INTEGER CHECK (crest_color BETWEEN 1 AND 7),
  status TEXT NOT NULL CHECK (status IN ('active', 'inactive')),
  created_at TEXT NOT NULL
);

CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  squad_id TEXT NOT NULL REFERENCES squads (id),
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  goal TEXT NOT NULL,
  -- Counts every active member, the captain included.
  seats INTEGER NOT NULL CHECK (seats > 0),
  -- Created by the GitHub App after the project is born in the Hub.
  repository_full_name TEXT,
  repository_url TEXT,
  board_number INTEGER,
  board_url TEXT,
  -- Draft: created by the captain, waits for the staff to approve it (project_reviews) before it provisions.
  status TEXT NOT NULL CHECK (status IN ('draft', 'provisioning', 'active', 'paused', 'ended')),
  -- For whom the project is and who benefits; what is in and out. The staff checks them on a captain's draft.
  audience TEXT NOT NULL DEFAULT '',
  scope TEXT NOT NULL DEFAULT '',
  started_at TEXT,
  ended_at TEXT,
  -- Paused: nobody leads it; it still counts as the squad's one project. The staff pauses it, with a reason.
  paused_at TEXT,
  pause_reason TEXT,
  -- The captain on leave when it was paused: blocked from leading another project for a short time.
  paused_captain_id TEXT REFERENCES users (id),
  -- When the staff was last reminded to reactivate it.
  paused_reminded_at TEXT,
  -- When the captain takes applications; it also closes when full (3 per free seat, up to 15).
  window_opens_at TEXT,
  window_closes_at TEXT,
  -- Planned duration in weeks, counted from the start; extensions add to it.
  duration_weeks INTEGER CHECK (duration_weeks IN (4, 6, 8, 12)),
  UNIQUE (squad_id, slug)
);
-- At most one project of a squad is not ended.
CREATE UNIQUE INDEX projects_one_open_per_squad ON projects (squad_id) WHERE status <> 'ended';

-- Criteria and questions are numbered per project ('ac1', 'ec1', 'q1'), so their keys include it.
CREATE TABLE project_acceptance_criteria (
  project_id TEXT NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  text TEXT NOT NULL,
  position INTEGER NOT NULL,
  PRIMARY KEY (project_id, id)
);

-- Deprecated: projects no longer have evaluation criteria; kept for old validation requests (criterion_id).
CREATE TABLE project_evaluation_criteria (
  project_id TEXT NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  competency TEXT NOT NULL,
  description TEXT NOT NULL,
  position INTEGER NOT NULL,
  PRIMARY KEY (project_id, id)
);

-- The project's general definition of done: it holds for every task; each task adds its own "done when".
CREATE TABLE project_definition_of_done (
  project_id TEXT NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  text TEXT NOT NULL,
  position INTEGER NOT NULL,
  PRIMARY KEY (project_id, id)
);

-- The staff's review of a project the captain created as a draft. Nothing is approved by itself.
CREATE TABLE project_reviews (
  project_id TEXT PRIMARY KEY REFERENCES projects (id) ON DELETE CASCADE,
  requested_by TEXT NOT NULL REFERENCES users (id),
  -- The captain's optional note to the staff.
  note TEXT NOT NULL DEFAULT '',
  -- The captain's choice about the previous project's people (JSON), applied when the draft is approved.
  carry TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved')),
  created_at TEXT NOT NULL,
  decided_by TEXT REFERENCES users (id),
  decided_at TEXT,
  -- What the staff checked: what it is, for whom, scope, stack, functions.
  check_what INTEGER CHECK (check_what IN (0, 1)),
  check_audience INTEGER CHECK (check_audience IN (0, 1)),
  check_scope INTEGER CHECK (check_scope IN (0, 1)),
  check_stack INTEGER CHECK (check_stack IN (0, 1)),
  check_roles INTEGER CHECK (check_roles IN (0, 1))
);

-- The staff's catalog of project functions, tied to the areas open in the validation. Empty uses the defaults.
CREATE TABLE project_areas (
  area TEXT PRIMARY KEY CHECK (area IN ('back-end', 'front-end', 'mobile')),
  active INTEGER NOT NULL CHECK (active IN (0, 1)),
  position INTEGER NOT NULL,
  updated_by TEXT REFERENCES users (id),
  updated_at TEXT
);

-- Issues labeled "teste-de-entrada" in a He4rt repository, by the staff and the captains; the entry test page lists them.
CREATE TABLE entry_test_issues (
  id TEXT PRIMARY KEY,
  repository TEXT NOT NULL,
  -- Null when the staff approved a repository, not one issue.
  number INTEGER,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  -- GitHub handle of who labeled it, or the staff member who approved a member's suggestion.
  labeled_by TEXT NOT NULL,
  labeled_at TEXT NOT NULL,
  UNIQUE (repository, number)
);

-- A member's suggestion of an issue for the entry test; the staff approves (it joins the list) or refuses with a reason.
CREATE TABLE entry_test_issue_suggestions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id),
  url TEXT NOT NULL,
  title TEXT NOT NULL,
  note TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'refused')),
  decided_by TEXT REFERENCES users (id),
  decided_at TEXT,
  refusal_reason TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE project_application_questions (
  project_id TEXT NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  text TEXT NOT NULL,
  required INTEGER NOT NULL CHECK (required IN (0, 1)),
  position INTEGER NOT NULL,
  PRIMARY KEY (project_id, id)
);

-- Seats by role, besides the captain's. Captain and subcaptain are responsibilities, not roles.
CREATE TABLE project_roles (
  project_id TEXT NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('back-end', 'front-end', 'mobile')),
  seats INTEGER NOT NULL CHECK (seats > 0),
  position INTEGER NOT NULL,
  PRIMARY KEY (project_id, role)
);

-- Up to five per role, one or two of them essential (04/12).
CREATE TABLE project_role_criteria (
  project_id TEXT NOT NULL,
  role TEXT NOT NULL,
  id TEXT NOT NULL,
  text TEXT NOT NULL,
  -- One of the validation focuses of the role's area; null on criteria from before it.
  topic TEXT,
  -- Essencial (1) or Desejável (0): apt is who meets every essential one and half of the desirable ones, rounded up.
  essential INTEGER NOT NULL DEFAULT 0 CHECK (essential IN (0, 1)),
  position INTEGER NOT NULL,
  PRIMARY KEY (project_id, role, id),
  FOREIGN KEY (project_id, role) REFERENCES project_roles (project_id, role) ON DELETE CASCADE
);

CREATE TABLE project_stack (
  project_id TEXT NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
  technology TEXT NOT NULL,
  position INTEGER NOT NULL,
  PRIMARY KEY (project_id, technology)
);

CREATE TABLE project_expected_levels (
  project_id TEXT NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
  level TEXT NOT NULL CHECK (level IN ('beginner', 'junior', 'mid', 'senior')),
  PRIMARY KEY (project_id, level)
);

CREATE TABLE squad_memberships (
  id TEXT PRIMARY KEY,
  squad_id TEXT NOT NULL REFERENCES squads (id),
  project_id TEXT NOT NULL REFERENCES projects (id),
  user_id TEXT NOT NULL REFERENCES users (id),
  -- The role of the seat; null for the captain and for participations from before roles.
  role TEXT CHECK (role IN ('back-end', 'front-end', 'mobile')),
  joined_at TEXT NOT NULL,
  left_at TEXT,
  left_reason TEXT,
  -- The day the member said they leave; they can cancel until then.
  leaves_at TEXT,
  -- Off when it starts: nothing private is published by itself.
  shown_on_profile INTEGER NOT NULL DEFAULT 0 CHECK (shown_on_profile IN (0, 1)),
  -- The captain carried this person over from the previous project: that project's membership.
  carried_from_id TEXT REFERENCES squad_memberships (id),
  -- Until when a carried person can say they will not continue; without an answer, they continue.
  continue_until TEXT,
  -- On an ended project's membership the captain did not carry: the next project, and the captain's private feedback.
  next_project_id TEXT REFERENCES projects (id),
  exit_feedback TEXT,
  -- Last activity the Hub recorded (joining, "Vou continuar"); GitHub activity is in project_activities. Null on old data: not tracked.
  last_active_at TEXT,
  -- The captain's message after days without activity: private to the person, the captain and the staff.
  inactivity_message TEXT,
  inactivity_message_at TEXT,
  inactivity_message_by TEXT REFERENCES users (id),
  -- The person's answer to it: continue (the count starts again) or leave (the member exit notice).
  inactivity_answer TEXT CHECK (inactivity_answer IN ('continue', 'leave')),
  inactivity_answered_at TEXT,
  -- How many times the person answered continue; the second message has the same buttons and days as the first.
  inactivity_repeats INTEGER NOT NULL DEFAULT 0 CHECK (inactivity_repeats >= 0)
);
CREATE UNIQUE INDEX squad_memberships_one_active ON squad_memberships (project_id, user_id) WHERE left_at IS NULL;

-- One per member: a pull request to a He4rt repository, merged by the staff.
CREATE TABLE entry_tests (
  user_id TEXT PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  pull_request_repository TEXT NOT NULL,
  pull_request_number INTEGER NOT NULL,
  pull_request_url TEXT NOT NULL,
  pull_request_title TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('open', 'approved', 'closed')),
  -- GitHub handle of the staff member who merged it.
  reviewer TEXT,
  opened_at TEXT NOT NULL,
  approved_at TEXT
);

CREATE TABLE squad_applications (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects (id),
  user_id TEXT NOT NULL REFERENCES users (id),
  status TEXT NOT NULL CHECK (status IN ('pending', 'waitlisted', 'offered', 'accepted', 'declined', 'withdrawn', 'invite-expired', 'ended')),
  -- The waiting list is in the order of waitlisted_at; an offer reserves the seat from offered_at.
  waitlisted_at TEXT,
  offered_at TEXT,
  -- Null on applications from before roles.
  role TEXT CHECK (role IN ('back-end', 'front-end', 'mobile')),
  -- The one written feedback of the decision, seen by the member, the captain and the staff.
  decision_feedback TEXT,
  decided_by TEXT REFERENCES users (id),
  decided_at TEXT,
  github_invite TEXT NOT NULL CHECK (github_invite IN ('not-needed', 'pending', 'accepted')),
  -- The GitHub invite holds the seat for 7 days from invited_at (null on old rows: never expires);
  -- the captain can send it again once.
  invited_at TEXT,
  invite_resends INTEGER NOT NULL DEFAULT 0 CHECK (invite_resends >= 0),
  created_at TEXT NOT NULL
);
CREATE UNIQUE INDEX squad_applications_one_pending ON squad_applications (project_id, user_id) WHERE status = 'pending';

CREATE TABLE squad_application_answers (
  application_id TEXT NOT NULL REFERENCES squad_applications (id) ON DELETE CASCADE,
  question_id TEXT NOT NULL,
  answer TEXT NOT NULL,
  PRIMARY KEY (application_id, question_id)
);

-- What the applicant shows per criterion: evidence when they meet it, nothing when not yet.
CREATE TABLE squad_application_evidence (
  application_id TEXT NOT NULL REFERENCES squad_applications (id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  criterion_id TEXT NOT NULL,
  met INTEGER NOT NULL CHECK (met IN (0, 1)),
  text TEXT NOT NULL,
  -- The link the captain opens to check the evidence; null on old applications and on "not yet".
  url TEXT,
  -- The captain's check, one click per criterion at the decision; null before it and on old applications.
  confirmed INTEGER CHECK (confirmed IN (0, 1)),
  PRIMARY KEY (application_id, role, criterion_id)
);

-- Read-only copy of the project's GitHub board.
CREATE TABLE board_items (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects (id),
  issue_number INTEGER NOT NULL,
  issue_title TEXT NOT NULL,
  issue_url TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('backlog', 'ready', 'in-progress', 'in-review', 'done')),
  kind TEXT NOT NULL CHECK (kind IN ('technical', 'non-technical')),
  criterion_id TEXT,
  -- The task's own "Pronto quando", from the issue; the project's definition of done holds besides it.
  done_when TEXT,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (project_id, criterion_id) REFERENCES project_acceptance_criteria (project_id, id)
);

CREATE TABLE board_item_assignees (
  board_item_id TEXT NOT NULL REFERENCES board_items (id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users (id),
  PRIMARY KEY (board_item_id, user_id)
);

-- "Quem fez o quê" in the issue template of a non-technical task, which has no PR.
CREATE TABLE board_item_pull_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  board_item_id TEXT NOT NULL REFERENCES board_items (id) ON DELETE CASCADE,
  number INTEGER NOT NULL,
  url TEXT NOT NULL,
  merged INTEGER NOT NULL CHECK (merged IN (0, 1)),
  author_id TEXT NOT NULL REFERENCES users (id)
);

CREATE TABLE board_item_pull_request_co_authors (
  pull_request_id INTEGER NOT NULL REFERENCES board_item_pull_requests (id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users (id),
  PRIMARY KEY (pull_request_id, user_id)
);

CREATE TABLE profile_revisions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id),
  actor_id TEXT NOT NULL REFERENCES users (id),
  collection TEXT NOT NULL CHECK (collection IN ('presentation', 'knowledge', 'learnings', 'experiences', 'articles', 'evidences')),
  record_id TEXT NOT NULL,
  operation TEXT NOT NULL CHECK (operation IN ('update', 'delete')),
  snapshot TEXT NOT NULL CHECK (json_valid(snapshot)),
  at TEXT NOT NULL
);

CREATE TABLE board_item_pull_request_reviewers (
  pull_request_id INTEGER NOT NULL REFERENCES board_item_pull_requests (id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users (id),
  PRIMARY KEY (pull_request_id, user_id)
);

-- "Quem fez o quê" in the PR template: what the PR author declared for each person, reviewers included.
CREATE TABLE board_item_pull_request_parts (
  pull_request_id INTEGER NOT NULL REFERENCES board_item_pull_requests (id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users (id),
  part TEXT NOT NULL,
  PRIMARY KEY (pull_request_id, user_id)
);

-- A board item the captain checks against the acceptance criteria and credits to who did it.
CREATE TABLE squad_deliveries (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects (id),
  board_item_id TEXT NOT NULL REFERENCES board_items (id),
  title TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('technical', 'non-technical')),
  criterion_id TEXT,
  status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'returned')),
  collaboration TEXT NOT NULL CHECK (collaboration IN ('individual', 'pair', 'group')),
  -- The captain's note; the validator reads it.
  context TEXT NOT NULL DEFAULT '',
  returned_reason TEXT,
  decided_by TEXT REFERENCES users (id),
  decided_at TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (project_id, criterion_id) REFERENCES project_acceptance_criteria (project_id, id)
);

CREATE TABLE squad_delivery_credits (
  delivery_id TEXT NOT NULL REFERENCES squad_deliveries (id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users (id),
  part TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL,
  PRIMARY KEY (delivery_id, user_id)
);

CREATE TABLE squad_delivery_evidence (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  delivery_id TEXT NOT NULL REFERENCES squad_deliveries (id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('commit', 'pull-request', 'review')),
  ref TEXT NOT NULL,
  url TEXT NOT NULL,
  author_id TEXT NOT NULL REFERENCES users (id)
);

CREATE TABLE squad_delivery_decisions (
  id TEXT PRIMARY KEY,
  delivery_id TEXT NOT NULL REFERENCES squad_deliveries (id) ON DELETE CASCADE,
  decision TEXT NOT NULL CHECK (decision IN ('accepted', 'returned')),
  actor_id TEXT NOT NULL REFERENCES users (id),
  reason TEXT NOT NULL,
  at TEXT NOT NULL
);

-- Permanent record of what the squad did, project by project.
CREATE TABLE squad_log_entries (
  id TEXT PRIMARY KEY,
  squad_id TEXT NOT NULL REFERENCES squads (id),
  project_id TEXT REFERENCES projects (id),
  kind TEXT NOT NULL CHECK (kind IN (
    'project-started', 'project-ended', 'member-joined', 'member-left', 'member-removed',
    'member-reassigned', 'captain-changed', 'captain-leaving', 'member-leaving', 'member-carried',
    'project-end-requested', 'project-end-refused', 'project-approved', 'captain-invited', 'captain-declined',
    'subcaptain-vote-opened', 'subcaptain-changed', 'project-extended', 'crest-changed', 'delivery-accepted'
  )),
  actor_id TEXT NOT NULL REFERENCES users (id),
  subject_id TEXT REFERENCES users (id),
  detail TEXT,
  reason TEXT,
  at TEXT NOT NULL
);
CREATE INDEX squad_log_entries_squad_id_index ON squad_log_entries (squad_id, at);

-- The captain asks the staff to end the project once its criteria are met; the staff approves or returns it saying what is missing.
CREATE TABLE project_end_requests (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects (id),
  requested_by TEXT NOT NULL REFERENCES users (id),
  reason TEXT NOT NULL,
  -- The acceptance criteria (ids, JSON) the captain marked as met; the project ends only with all of them.
  criteria_met TEXT NOT NULL DEFAULT '[]',
  archive_repository INTEGER NOT NULL DEFAULT 0 CHECK (archive_repository IN (0, 1)),
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'refused')),
  decided_by TEXT REFERENCES users (id),
  decided_at TEXT,
  refusal_reason TEXT,
  created_at TEXT NOT NULL,
  CHECK (status <> 'refused' OR refusal_reason IS NOT NULL)
);
-- One pending request per project.
CREATE UNIQUE INDEX project_end_requests_one_pending ON project_end_requests (project_id) WHERE status = 'pending';

-- Regras dos squads: one value for every squad. Only the super admin changes one, with a reason.
CREATE TABLE squad_rules (
  key TEXT PRIMARY KEY,
  value INTEGER NOT NULL CHECK (value > 0),
  updated_by TEXT NOT NULL REFERENCES users (id),
  reason TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Every change of a rule; a process uses the value in force when it started.
CREATE TABLE squad_rule_changes (
  id TEXT PRIMARY KEY,
  key TEXT NOT NULL,
  from_value INTEGER NOT NULL,
  to_value INTEGER NOT NULL CHECK (to_value > 0),
  actor_id TEXT NOT NULL REFERENCES users (id),
  reason TEXT NOT NULL,
  at TEXT NOT NULL
);
CREATE INDEX squad_rule_changes_key_index ON squad_rule_changes (key, at);

-- A captain is invited by the staff or by the captain who is leaving; an interim, by the staff during a captain's leave.
-- The person accepts or declines. A succession step has expires_at; unanswered, it expires.
CREATE TABLE squad_captain_invitations (
  id TEXT PRIMARY KEY,
  squad_id TEXT NOT NULL REFERENCES squads (id),
  user_id TEXT NOT NULL REFERENCES users (id),
  invited_by TEXT NOT NULL REFERENCES users (id),
  reason TEXT,
  status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'declined', 'cancelled', 'expired')),
  created_at TEXT NOT NULL,
  decided_at TEXT,
  kind TEXT NOT NULL DEFAULT 'captain' CHECK (kind IN ('captain', 'interim')),
  exit_id TEXT REFERENCES squad_captain_exits (id),
  leave_id TEXT REFERENCES squad_captain_leaves (id),
  expires_at TEXT
);
-- One open invitation per squad.
CREATE UNIQUE INDEX squad_captain_invitations_one_open ON squad_captain_invitations (squad_id) WHERE status = 'pending';

-- The captain leaves at once. The reason is for the staff alone; the staff answers the captain, never approves the exit.
CREATE TABLE squad_captain_exits (
  id TEXT PRIMARY KEY,
  squad_id TEXT NOT NULL REFERENCES squads (id),
  project_id TEXT REFERENCES projects (id),
  captain_id TEXT NOT NULL REFERENCES users (id),
  reason TEXT NOT NULL,
  -- Who took over: the subcaptain, whoever the captain invited, or whoever the staff allocated. Null while the squad waits.
  successor_id TEXT REFERENCES users (id),
  successor_kind TEXT CHECK (successor_kind IN ('subcaptain', 'invitee', 'staff')),
  invitee_id TEXT REFERENCES users (id),
  staff_reply TEXT,
  staff_reply_by TEXT REFERENCES users (id),
  staff_replied_at TEXT,
  created_at TEXT NOT NULL
);

-- A captain's temporary leave: the subcaptain steps in as interim, or the staff invites one; one extension by the staff.
CREATE TABLE squad_captain_leaves (
  id TEXT PRIMARY KEY,
  squad_id TEXT NOT NULL REFERENCES squads (id),
  project_id TEXT NOT NULL REFERENCES projects (id),
  captain_id TEXT NOT NULL REFERENCES users (id),
  reason TEXT NOT NULL,
  interim_id TEXT REFERENCES users (id),
  ends_at TEXT NOT NULL,
  extended_at TEXT,
  extended_by TEXT REFERENCES users (id),
  status TEXT NOT NULL CHECK (status IN ('open', 'ended')),
  outcome TEXT CHECK (outcome IN ('returned', 'replaced')),
  ended_at TEXT,
  created_at TEXT NOT NULL
);
CREATE UNIQUE INDEX squad_captain_leaves_one_open ON squad_captain_leaves (squad_id) WHERE status = 'open';

-- What a person did in a project on GitHub: a commit, a review, a comment, a pull request opened (once).
-- Moving a board card is not activity. Inactivity counts from the latest of these (docs/squads.md, Atividade).
CREATE TABLE project_activities (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects (id),
  user_id TEXT NOT NULL REFERENCES users (id),
  kind TEXT NOT NULL CHECK (kind IN ('commit', 'review', 'comment', 'pull-request')),
  ref TEXT NOT NULL,
  at TEXT NOT NULL,
  UNIQUE (project_id, user_id, kind, ref)
);
CREATE INDEX project_activities_project_user_index ON project_activities (project_id, user_id, at);

-- Extensions of a project's deadline: the captain's own, or a request the staff decides.
CREATE TABLE project_extensions (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects (id),
  weeks INTEGER NOT NULL CHECK (weeks BETWEEN 1 AND 4),
  reason TEXT NOT NULL,
  requested_by TEXT NOT NULL REFERENCES users (id),
  status TEXT NOT NULL CHECK (status IN ('approved', 'pending', 'refused')),
  decided_by TEXT REFERENCES users (id),
  decided_at TEXT,
  refusal_reason TEXT,
  created_at TEXT NOT NULL,
  CHECK (status <> 'refused' OR refusal_reason IS NOT NULL)
);
CREATE UNIQUE INDEX project_extensions_one_pending ON project_extensions (project_id) WHERE status = 'pending';

-- The squad's vote for subcaptain. Ballots are secret and no score is shown.
CREATE TABLE squad_subcaptain_votes (
  id TEXT PRIMARY KEY,
  squad_id TEXT NOT NULL REFERENCES squads (id),
  opened_at TEXT NOT NULL,
  -- Null when it opened by itself.
  opened_by TEXT REFERENCES users (id),
  signup_ends_at TEXT NOT NULL,
  voting_ends_at TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('open', 'closed')),
  elected_id TEXT REFERENCES users (id)
);
CREATE UNIQUE INDEX squad_subcaptain_votes_one_open ON squad_subcaptain_votes (squad_id) WHERE status = 'open';

CREATE TABLE squad_subcaptain_candidates (
  vote_id TEXT NOT NULL REFERENCES squad_subcaptain_votes (id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users (id),
  signed_at TEXT NOT NULL,
  PRIMARY KEY (vote_id, user_id)
);

CREATE TABLE squad_subcaptain_ballots (
  vote_id TEXT NOT NULL REFERENCES squad_subcaptain_votes (id) ON DELETE CASCADE,
  candidate_id TEXT NOT NULL REFERENCES users (id),
  voter_id TEXT NOT NULL REFERENCES users (id),
  yes INTEGER NOT NULL CHECK (yes IN (0, 1)),
  PRIMARY KEY (vote_id, candidate_id, voter_id)
);

-- Single-row state of the GitHub App sync.
CREATE TABLE github_sync_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  last_webhook_at TEXT,
  last_sweep_at TEXT
);

-- Repositories of the organization, as the GitHub App last saw them.
CREATE TABLE github_repositories (
  full_name TEXT PRIMARY KEY,
  position INTEGER NOT NULL
);

CREATE TABLE github_sync_divergences (
  id TEXT PRIMARY KEY,
  description TEXT NOT NULL,
  detected_at TEXT NOT NULL
);

----------------------------------------------------------------------------------------------------
-- Validation (docs/validation.md)
----------------------------------------------------------------------------------------------------

CREATE TABLE validator_applications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id),
  -- Specialty: requests go to the primary area first; the secondary is optional. v1 is development only.
  -- Null only on a request sent before the specialty existed.
  primary_area TEXT CHECK (primary_area IN ('front-end', 'back-end', 'mobile')),
  secondary_area TEXT CHECK (secondary_area IN ('front-end', 'back-end', 'mobile') AND secondary_area <> primary_area),
  -- How the member guides others' work; free text, not read from the profile.
  mentoring TEXT NOT NULL,
  -- How the member already helped the community grow, with code or not. A requirement.
  community_contribution TEXT NOT NULL DEFAULT '',
  job_title TEXT NOT NULL,
  -- Null without a current employer.
  company TEXT,
  -- Consent for job title, company and certifications to show on every validation; null: never given.
  employer_consent_at TEXT,
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'declined')),
  -- A decline: the main motive (one per approval criterion), why, and what to bring next time.
  decision_motive TEXT CHECK (decision_motive IN ('application', 'references', 'technical', 'community')),
  decision_reason TEXT,
  decision_next_steps TEXT,
  decided_by TEXT REFERENCES users (id),
  decided_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE validator_application_links (
  application_id TEXT NOT NULL REFERENCES validator_applications (id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  position INTEGER NOT NULL,
  PRIMARY KEY (application_id, url)
);

CREATE TABLE validators (
  user_id TEXT PRIMARY KEY REFERENCES users (id),
  -- Requests only go to these areas, the primary one first. Null until the staff approves an area.
  primary_area TEXT CHECK (primary_area IN ('front-end', 'back-end', 'mobile')),
  secondary_area TEXT CHECK (secondary_area IN ('front-end', 'back-end', 'mobile') AND secondary_area <> primary_area),
  approved_at TEXT NOT NULL,
  job_title TEXT NOT NULL,
  company TEXT NOT NULL,
  suspension_reason TEXT,
  suspended_by TEXT REFERENCES users (id),
  suspended_at TEXT,
  -- A pause or an exit the validator asks for; asked, it stops new offers; the staff approves it.
  pause_reason TEXT,
  pause_requested_at TEXT,
  pause_decided_by TEXT REFERENCES users (id),
  pause_decided_at TEXT,
  exit_reason TEXT,
  exit_requested_at TEXT,
  exit_decided_by TEXT REFERENCES users (id),
  exit_decided_at TEXT,
  -- Latest request for additional areas; approval preserves the existing qualifications.
  area_change_primary TEXT CHECK (area_change_primary IN ('front-end', 'back-end', 'mobile')),
  area_change_secondary TEXT CHECK (area_change_secondary IN ('front-end', 'back-end', 'mobile') AND area_change_secondary <> area_change_primary),
  area_change_reason TEXT,
  area_change_requested_at TEXT,
  area_change_status TEXT CHECK (area_change_status IN ('pending', 'approved', 'declined')),
  area_change_decided_by TEXT REFERENCES users (id),
  area_change_decided_at TEXT,
  area_change_note TEXT,
  area_change_decline_reason TEXT,
  area_change_next_steps TEXT,
  last_assigned_at TEXT
);

-- The areas the staff approved; primary_area and secondary_area are picked among them.
CREATE TABLE validator_approved_areas (
  validator_id TEXT NOT NULL REFERENCES validators (user_id) ON DELETE CASCADE,
  area TEXT NOT NULL CHECK (area IN ('front-end', 'back-end', 'mobile')),
  position INTEGER NOT NULL,
  PRIMARY KEY (validator_id, area)
);

CREATE TABLE validation_requests (
  id TEXT PRIMARY KEY,
  member_id TEXT NOT NULL REFERENCES users (id),
  project_id TEXT NOT NULL REFERENCES projects (id),
  -- Legacy project criterion; new requests carry a specific feedback brief.
  criterion_id TEXT,
  feedback_area TEXT CHECK (feedback_area IN ('front-end', 'back-end', 'mobile')),
  contribution TEXT,
  feedback_question TEXT,
  feedback_reference TEXT,
  -- offered: shown to one validator, who accepts or declines; assigned: accepted.
  status TEXT NOT NULL CHECK (status IN ('queued', 'offered', 'assigned', 'recorded', 'cancelled')),
  validator_id TEXT REFERENCES validators (user_id),
  offered_at TEXT,
  assigned_at TEXT,
  -- Set when a request goes back to the queue; it then goes to the front.
  requeued_at TEXT,
  -- A correction after a contestation points to the validation it replaces.
  supersedes_id TEXT REFERENCES validations (id),
  -- Set when the request is a captain's nomination the member accepted.
  nomination_id TEXT REFERENCES validation_nominations (id),
  -- Asked again for a delivery and area: the validation it improves and the PR the member links (not checked).
  improves_validation_id TEXT REFERENCES validations (id),
  improvement_pr_url TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (project_id, criterion_id) REFERENCES project_evaluation_criteria (project_id, id)
);
CREATE INDEX validation_requests_queue_index ON validation_requests (status, requeued_at, created_at);

CREATE TABLE validation_request_contributions (
  request_id TEXT NOT NULL REFERENCES validation_requests (id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  position INTEGER NOT NULL,
  PRIMARY KEY (request_id, kind)
);

CREATE TABLE validation_request_topics (
  request_id TEXT NOT NULL REFERENCES validation_requests (id) ON DELETE CASCADE,
  topic TEXT NOT NULL,
  position INTEGER NOT NULL,
  PRIMARY KEY (request_id, topic)
);

CREATE TABLE validation_request_deliveries (
  request_id TEXT NOT NULL REFERENCES validation_requests (id) ON DELETE CASCADE,
  delivery_id TEXT NOT NULL REFERENCES squad_deliveries (id),
  PRIMARY KEY (request_id, delivery_id)
);

CREATE TABLE validation_request_conflicts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  request_id TEXT NOT NULL REFERENCES validation_requests (id) ON DELETE CASCADE,
  validator_id TEXT NOT NULL REFERENCES validators (user_id),
  description TEXT NOT NULL,
  at TEXT NOT NULL
);

-- Offers a validator turned down; only the staff reads them. The request is never offered to them again.
CREATE TABLE validation_request_declines (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  request_id TEXT NOT NULL REFERENCES validation_requests (id) ON DELETE CASCADE,
  validator_id TEXT NOT NULL REFERENCES validators (user_id),
  -- expired: the deadline passed without an answer or a record.
  reason TEXT NOT NULL CHECK (reason IN ('out-of-area', 'no-time', 'knows-member', 'insufficient-evidence', 'other', 'expired')),
  note TEXT NOT NULL,
  at TEXT NOT NULL
);

-- What a validator saw. Immutable once recorded; a correction is a new record.
CREATE TABLE validations (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES validation_requests (id),
  member_id TEXT NOT NULL REFERENCES users (id),
  validator_id TEXT NOT NULL REFERENCES validators (user_id),
  -- Snapshot at record time: job title and company always show; company is null without an employer.
  validator_name TEXT NOT NULL,
  validator_job_title TEXT,
  validator_company TEXT,
  project_id TEXT NOT NULL REFERENCES projects (id),
  competency TEXT NOT NULL,
  context TEXT NOT NULL,
  contribution TEXT NOT NULL,
  answer TEXT,
  conflict_declared INTEGER NOT NULL CHECK (conflict_declared IN (0, 1)),
  conflict_description TEXT NOT NULL DEFAULT '',
  insufficient_evidence INTEGER NOT NULL CHECK (insufficient_evidence IN (0, 1)),
  status TEXT NOT NULL CHECK (status IN ('draft', 'recorded')),
  recorded_at TEXT,
  read_at TEXT,
  published INTEGER NOT NULL DEFAULT 0 CHECK (published IN (0, 1)),
  published_at TEXT,
  supersedes_id TEXT REFERENCES validations (id),
  -- Only on a validation born from a captain's nomination: the verdict, and with 'grow' what is missing and what to practice.
  outcome TEXT CHECK (outcome IN ('confirms', 'grow')),
  growth_missing TEXT,
  growth_practice TEXT
);
CREATE INDEX validations_member_id_index ON validations (member_id);

-- Strengths and improvement points, in order. An improvement also has a suggestion.
CREATE TABLE validation_points (
  validation_id TEXT NOT NULL REFERENCES validations (id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('strength', 'improvement')),
  position INTEGER NOT NULL,
  text TEXT NOT NULL,
  evidence_ref TEXT NOT NULL,
  suggestion TEXT,
  PRIMARY KEY (validation_id, kind, position),
  CHECK ((kind = 'improvement') = (suggestion IS NOT NULL))
);

-- Round 1 goes back to a validator (the same or another, as the member chose); round 2, or a case
-- the staff opens, goes to the staff. There is no third round.
CREATE TABLE contestations (
  id TEXT PRIMARY KEY,
  validation_id TEXT NOT NULL REFERENCES validations (id),
  opened_by TEXT NOT NULL REFERENCES users (id),
  round INTEGER NOT NULL DEFAULT 1 CHECK (round IN (1, 2)),
  target TEXT CHECK (target IN ('same', 'other')),
  reason TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('open', 'answered', 'upheld', 'corrected')),
  decided_by TEXT REFERENCES users (id),
  decision_note TEXT,
  decided_at TEXT,
  created_at TEXT NOT NULL
);

-- The points of the validation the member disagrees with, as written there.
CREATE TABLE contestation_points (
  contestation_id TEXT NOT NULL REFERENCES contestations (id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  text TEXT NOT NULL,
  PRIMARY KEY (contestation_id, position)
);

----------------------------------------------------------------------------------------------------
-- Administration: activity and manual achievements
----------------------------------------------------------------------------------------------------

-- What the staff did to people and community content (spatie/laravel-activitylog). Only the staff reads it.
-- subject_id has no foreign key: the subject can be a user, a post, a comment or an achievement.
CREATE TABLE activity_log (
  id TEXT PRIMARY KEY,
  actor_id TEXT NOT NULL REFERENCES users (id),
  action TEXT NOT NULL,
  subject_type TEXT NOT NULL CHECK (subject_type IN ('user', 'feed_post', 'feed_comment', 'achievement')),
  subject_id TEXT NOT NULL,
  reason TEXT,
  at TEXT NOT NULL
);
CREATE INDEX activity_log_at_index ON activity_log (at);

-- Manual achievements the staff created; the key members see is 'staff-' + id. The catalog's own manual ones have no row.
CREATE TABLE staff_achievements (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  glyph TEXT NOT NULL,
  created_by TEXT NOT NULL REFERENCES users (id),
  created_at TEXT NOT NULL
);

-- A manual achievement the staff gave to a member, with the reason. Revoking keeps the row.
CREATE TABLE achievement_grants (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id),
  key TEXT NOT NULL,
  granted_by TEXT NOT NULL REFERENCES users (id),
  reason TEXT NOT NULL,
  granted_at TEXT NOT NULL,
  revoked_at TEXT,
  revoked_by TEXT REFERENCES users (id),
  revoke_reason TEXT,
  CHECK ((revoked_at IS NULL) = (revoked_by IS NULL) AND (revoked_at IS NULL) = (revoke_reason IS NULL))
);
CREATE INDEX achievement_grants_user_id_index ON achievement_grants (user_id);

-- The captain's invitation for a squad member to be validated in an area. It reaches a validator only when the member accepts.
CREATE TABLE validation_nominations (
  id TEXT PRIMARY KEY,
  captain_id TEXT NOT NULL REFERENCES users (id),
  member_id TEXT NOT NULL REFERENCES users (id),
  squad_id TEXT NOT NULL REFERENCES squads (id),
  delivery_id TEXT NOT NULL REFERENCES squad_deliveries (id),
  area TEXT NOT NULL CHECK (area IN ('front-end', 'back-end', 'mobile')),
  question TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('invited', 'accepted', 'declined')),
  -- The validation request an acceptance creates.
  request_id TEXT REFERENCES validation_requests (id),
  created_at TEXT NOT NULL,
  answered_at TEXT
);
CREATE INDEX validation_nominations_member_id_index ON validation_nominations (member_id, status);

CREATE TABLE validation_nomination_topics (
  nomination_id TEXT NOT NULL REFERENCES validation_nominations (id) ON DELETE CASCADE,
  topic TEXT NOT NULL,
  position INTEGER NOT NULL,
  PRIMARY KEY (nomination_id, topic)
);

-- The monthly poll of the objective: one answer per member and month, read only by the member (the staff reads totals).
-- `objective` is the snapshot of users.objective when answered.
CREATE TABLE objective_check_ins (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  objective TEXT NOT NULL CHECK (objective IN ('learn', 'get-job', 'grow')),
  progress TEXT NOT NULL CHECK (progress IN ('starting', 'advancing', 'close', 'arrived')),
  note TEXT CHECK (note IS NULL OR length(note) <= 280),
  answered_at TEXT NOT NULL
);
CREATE UNIQUE INDEX objective_check_ins_month_index ON objective_check_ins (user_id, substr(answered_at, 1, 7));

-- The months a member dismissed the poll card.
CREATE TABLE objective_check_in_dismissals (
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  month TEXT NOT NULL,
  PRIMARY KEY (user_id, month)
);

-- Reports (denúncias) and requests to the staff. Only the designated group (report_handlers) reads them all.
-- A report is anonymous to the person reported (subject_user_id); the staff knows who reported (author_id).
CREATE TABLE reports (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('report', 'support', 'help')),
  author_id TEXT NOT NULL REFERENCES users (id),
  subject_user_id TEXT REFERENCES users (id),
  target_type TEXT CHECK (target_type IN ('feed-post', 'feed-comment', 'showcase-project', 'showcase-feedback')),
  target_id TEXT,
  reason TEXT CHECK (reason IN ('offensive', 'spam', 'private-data', 'other')),
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  evidence_url TEXT,
  status TEXT NOT NULL CHECK (status IN ('received', 'acknowledged', 'decided')),
  first_response_at TEXT,
  first_response_by TEXT REFERENCES users (id),
  outcome TEXT CHECK (outcome IN ('measure', 'no-measure')),
  facts TEXT NOT NULL DEFAULT '',
  measure_note TEXT NOT NULL DEFAULT '',
  reply TEXT NOT NULL DEFAULT '',
  decided_at TEXT,
  decided_by TEXT REFERENCES users (id),
  appeal_text TEXT,
  appealed_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX reports_status_index ON reports (status, created_at);

-- The two or three staff designated by the super admin to read reports and requests.
CREATE TABLE report_handlers (
  user_id TEXT PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  designated_by TEXT NOT NULL REFERENCES users (id),
  designated_at TEXT NOT NULL
);

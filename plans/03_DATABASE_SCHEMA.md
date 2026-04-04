# 03 — Database Schema (Supabase / PostgreSQL)

## Rules
- Enable RLS on every table.
- All tables have: id (uuid, primary key), created_at (timestamptz), updated_at (timestamptz).
- Foreign keys always reference id columns.
- Use Supabase Auth UID for user identity. Synced from Clerk via webhook.

---

## Tables

### users
Synced from Clerk on first sign-in.
```sql
id              uuid PRIMARY KEY  -- matches Clerk userId
email           text UNIQUE NOT NULL
full_name       text
avatar_url      text
role            text DEFAULT 'learner'  -- learner | instructor | admin
subscription_status  text DEFAULT 'free'  -- free | pro | lifetime
stripe_customer_id   text
assigned_path   text  -- set by Learning Path Advisor agent
goal            text  -- from onboarding intake
weekly_hours    int   -- from onboarding intake
onboarding_complete  boolean DEFAULT false
path_assigned_at     timestamptz
created_at      timestamptz DEFAULT now()
updated_at      timestamptz DEFAULT now()
```

### learning_paths
```sql
id              uuid PRIMARY KEY
slug            text UNIQUE NOT NULL  -- e.g. 'ethical-hacking'
title           text NOT NULL
description     text
difficulty      text  -- beginner | intermediate | advanced
estimated_weeks int
thumbnail_url   text
is_published    boolean DEFAULT false
created_at      timestamptz DEFAULT now()
updated_at      timestamptz DEFAULT now()
```

### courses
```sql
id              uuid PRIMARY KEY
path_id         uuid REFERENCES learning_paths(id)
instructor_id   uuid REFERENCES users(id)
title           text NOT NULL
description     text
slug            text UNIQUE NOT NULL
difficulty      text
thumbnail_url   text
is_published    boolean DEFAULT false
price           numeric DEFAULT 0
stripe_price_id text
seo_description text  -- written by SEO Writer agent
created_at      timestamptz DEFAULT now()
updated_at      timestamptz DEFAULT now()
```

### lessons
```sql
id              uuid PRIMARY KEY
course_id       uuid REFERENCES courses(id)
title           text NOT NULL
order_index     int NOT NULL
type            text  -- video | lab | quiz | challenge
video_url       text
content_md      text  -- markdown lesson content
summary         text  -- written by Concept Summariser agent
duration_mins   int
is_published    boolean DEFAULT false
created_at      timestamptz DEFAULT now()
updated_at      timestamptz DEFAULT now()
```

### enrollments
```sql
id              uuid PRIMARY KEY
user_id         uuid REFERENCES users(id)
course_id       uuid REFERENCES courses(id)
enrolled_at     timestamptz DEFAULT now()
completed_at    timestamptz
progress_pct    int DEFAULT 0
UNIQUE(user_id, course_id)
```

### lesson_completions
```sql
id              uuid PRIMARY KEY
user_id         uuid REFERENCES users(id)
lesson_id       uuid REFERENCES lessons(id)
completed_at    timestamptz DEFAULT now()
quiz_score      int  -- null if not a quiz
UNIQUE(user_id, lesson_id)
```

### lab_sessions
```sql
id              uuid PRIMARY KEY
user_id         uuid REFERENCES users(id)
lab_id          uuid REFERENCES lessons(id)
started_at      timestamptz DEFAULT now()
completed_at    timestamptz
attempts        jsonb DEFAULT '[]'  -- array of {command, result, timestamp}
hint_level      text DEFAULT 'general'  -- general | specific | near-answer
last_active     timestamptz
```

### certificates
```sql
id              uuid PRIMARY KEY
user_id         uuid REFERENCES users(id)
path_id         uuid REFERENCES learning_paths(id)
course_id       uuid REFERENCES courses(id)  -- null if path certificate
issued_at       timestamptz DEFAULT now()
pdf_url         text
share_token     text UNIQUE  -- for public sharing link
```

### forum_posts
```sql
id              uuid PRIMARY KEY
user_id         uuid REFERENCES users(id)
course_id       uuid REFERENCES courses(id)  -- null if general forum
parent_id       uuid REFERENCES forum_posts(id)  -- null if top-level
title           text  -- only on top-level posts
body            text NOT NULL
is_answered     boolean DEFAULT false
is_flagged      boolean DEFAULT false
tag             text  -- set by Forum Moderator agent
created_at      timestamptz DEFAULT now()
updated_at      timestamptz DEFAULT now()
```

### notifications
```sql
id              uuid PRIMARY KEY
user_id         uuid REFERENCES users(id)
type            text  -- churn_nudge | win | streak | progress | system
message         text
is_read         boolean DEFAULT false
action_url      text
created_at      timestamptz DEFAULT now()
```

### agent_logs
Stores every AI agent interaction for debugging and analytics.
```sql
id              uuid PRIMARY KEY
user_id         uuid REFERENCES users(id)
agent_name      text  -- e.g. 'career_advisor', 'platform_automation'
input           jsonb
output          text
intent          text  -- classified intent if applicable
tokens_used     int
created_at      timestamptz DEFAULT now()
```

---

## RLS Policies (examples — apply pattern to all tables)

```sql
-- users: can only read/update own row
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT USING (auth.uid() = id);

-- enrollments: learner sees own, instructor sees their course enrollments
CREATE POLICY "Learners see own enrollments"
  ON enrollments FOR SELECT USING (auth.uid() = user_id);

-- forum_posts: anyone can read, authenticated users can insert
CREATE POLICY "Anyone can read posts"
  ON forum_posts FOR SELECT USING (true);
CREATE POLICY "Authenticated users can post"
  ON forum_posts FOR INSERT WITH CHECK (auth.uid() = user_id);
```

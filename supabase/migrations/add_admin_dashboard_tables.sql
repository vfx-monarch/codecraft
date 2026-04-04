-- Admin Dashboard Database Migration
-- This file contains all new tables and column additions needed for the admin dashboard

-- ============================================
-- NEW TABLES
-- ============================================

-- Modules table
CREATE TABLE modules (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id       uuid REFERENCES courses(id) ON DELETE CASCADE,
  title           text NOT NULL,
  description     text,
  order_index     int NOT NULL,
  is_free_preview boolean DEFAULT false,
  created_at      timestamptz DEFAULT now()
);

-- Quiz questions table
CREATE TABLE quiz_questions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id       uuid REFERENCES lessons(id) ON DELETE CASCADE,
  question_text   text NOT NULL,
  question_type   text NOT NULL,
  options         jsonb,
  correct_answer  text NOT NULL,
  explanation     text,
  points          int DEFAULT 1,
  order_index     int NOT NULL
);

-- Lesson resources table
CREATE TABLE lesson_resources (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id       uuid REFERENCES lessons(id) ON DELETE CASCADE,
  title           text NOT NULL,
  type            text NOT NULL,
  url             text NOT NULL,
  file_size       text,
  created_at      timestamptz DEFAULT now()
);

-- Course requirements table
CREATE TABLE course_requirements (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id       uuid REFERENCES courses(id) ON DELETE CASCADE,
  requirement     text NOT NULL,
  order_index     int NOT NULL
);

-- Course outcomes table
CREATE TABLE course_outcomes (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id       uuid REFERENCES courses(id) ON DELETE CASCADE,
  outcome         text NOT NULL,
  order_index     int NOT NULL
);

-- ============================================
-- NEW COLUMNS FOR COURSES TABLE
-- ============================================

ALTER TABLE courses ADD COLUMN IF NOT EXISTS subtitle text;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS trailer_url text;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS language text DEFAULT 'English';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS estimated_duration text;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS target_audience text;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS meta_title text;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS meta_description text;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS tags text[];
ALTER TABLE courses ADD COLUMN IF NOT EXISTS min_completion_pct int DEFAULT 80;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS requires_quiz_pass boolean DEFAULT true;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS requires_all_labs boolean DEFAULT true;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS review_requested boolean DEFAULT false;

-- ============================================
-- NEW COLUMNS FOR LESSONS TABLE
-- ============================================

ALTER TABLE lessons ADD COLUMN IF NOT EXISTS module_id uuid REFERENCES modules(id);
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS video_url text;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS transcript_url text;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS estimated_read_time int;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS pass_mark int DEFAULT 70;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS time_limit_mins int;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS can_retake boolean DEFAULT true;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS max_retakes int DEFAULT 3;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS show_answers boolean DEFAULT true;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS linux_type text;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS lab_objective text;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS tools text[];
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS hints jsonb DEFAULT '[]';
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS solution text;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS flag_answer text;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS challenge_type text;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS points_awarded int DEFAULT 0;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS submission_type text;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS rubric text;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS is_free_preview boolean DEFAULT false;

-- ============================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================

-- Enable RLS on new tables
ALTER TABLE modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_outcomes ENABLE ROW LEVEL SECURITY;

-- Modules policies
CREATE POLICY "Modules are viewable by everyone" ON modules FOR SELECT USING (true);
CREATE POLICY "Admins can do everything on modules" ON modules USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Instructors can manage their course modules" ON modules USING (
  EXISTS (
    SELECT 1 FROM courses c 
    JOIN profiles p ON c.instructor_id = p.id 
    WHERE c.id = modules.course_id AND p.id = auth.uid()
  )
);

-- Quiz questions policies
CREATE POLICY "Quiz questions are viewable by everyone" ON quiz_questions FOR SELECT USING (true);
CREATE POLICY "Admins can do everything on quiz_questions" ON quiz_questions USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Instructors can manage their quiz questions" ON quiz_questions USING (
  EXISTS (
    SELECT 1 FROM lessons l 
    JOIN courses c ON l.course_id = c.id 
    JOIN profiles p ON c.instructor_id = p.id 
    WHERE l.id = quiz_questions.lesson_id AND p.id = auth.uid()
  )
);

-- Lesson resources policies
CREATE POLICY "Lesson resources are viewable by everyone" ON lesson_resources FOR SELECT USING (true);
CREATE POLICY "Admins can do everything on lesson_resources" ON lesson_resources USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Instructors can manage their lesson resources" ON lesson_resources USING (
  EXISTS (
    SELECT 1 FROM lessons l 
    JOIN courses c ON l.course_id = c.id 
    JOIN profiles p ON c.instructor_id = p.id 
    WHERE l.id = lesson_resources.lesson_id AND p.id = auth.uid()
  )
);

-- Course requirements policies
CREATE POLICY "Course requirements are viewable by everyone" ON course_requirements FOR SELECT USING (true);
CREATE POLICY "Admins can do everything on course_requirements" ON course_requirements USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Instructors can manage their course requirements" ON course_requirements USING (
  EXISTS (
    SELECT 1 FROM courses c 
    JOIN profiles p ON c.instructor_id = p.id 
    WHERE c.id = course_requirements.course_id AND p.id = auth.uid()
  )
);

-- Course outcomes policies
CREATE POLICY "Course outcomes are viewable by everyone" ON course_outcomes FOR SELECT USING (true);
CREATE POLICY "Admins can do everything on course_outcomes" ON course_outcomes USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Instructors can manage their course outcomes" ON course_outcomes USING (
  EXISTS (
    SELECT 1 FROM courses c 
    JOIN profiles p ON c.instructor_id = p.id 
    WHERE c.id = course_outcomes.course_id AND p.id = auth.uid()
  )
);

-- ============================================
-- STORAGE BUCKETS
-- ============================================

-- Create storage buckets for file uploads
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('course-thumbnails', 'course-thumbnails', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/'web, 'image/gif']),
  ('lesson-videos', 'lesson-videos', true, 2147483648, NULL),
  ('lesson-attachments', 'lesson-attachments', true, 104857600, NULL),
  ('quiz-attachments', 'quiz-attachments', true, 104857600, NULL)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for course-thumbnails
CREATE POLICY "Public access to course thumbnails" ON storage.objects FOR SELECT USING (bucket_id = 'course-thumbnails');
CREATE POLICY "Admins can upload course thumbnails" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'course-thumbnails' AND auth.role() = 'admin');
CREATE POLICY "Admins can update course thumbnails" ON storage.objects FOR UPDATE USING (bucket_id = 'course-thumbnails' AND auth.role() = 'admin');
CREATE POLICY "Admins can delete course thumbnails" ON storage.objects FOR DELETE USING (bucket_id = 'course-thumbnails' AND auth.role() = 'admin');

-- Storage policies for lesson-videos
CREATE POLICY "Public access to lesson videos" ON storage.objects FOR SELECT USING (bucket_id = 'lesson-videos');
CREATE POLICY "Admins can upload lesson videos" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'lesson-videos' AND auth.role() = 'admin');
CREATE POLICY "Admins can update lesson videos" ON storage.objects FOR UPDATE USING (bucket_id = 'lesson-videos' AND auth.role() = 'admin');
CREATE POLICY "Admins can delete lesson videos" ON storage.objects FOR DELETE USING (bucket_id = 'lesson-videos' AND auth.role() = 'admin');

-- Storage policies for lesson-attachments
CREATE POLICY "Public access to lesson attachments" ON storage.objects FOR SELECT USING (bucket_id = 'lesson-attachments');
CREATE POLICY "Admins can upload lesson attachments" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'lesson-attachments' AND auth.role() = 'admin');
CREATE POLICY "Admins can update lesson attachments" ON storage.objects FOR UPDATE USING (bucket_id = 'lesson-attachments' AND auth.role() = 'admin');
CREATE POLICY "Admins can delete lesson attachments" ON storage.objects FOR DELETE USING (bucket_id = 'lesson-attachments' AND auth.role() = 'admin');

-- Storage policies for quiz-attachments
CREATE POLICY "Public access to quiz attachments" ON storage.objects FOR SELECT USING (bucket_id = 'quiz-attachments');
CREATE POLICY "Admins can upload quiz attachments" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'quiz-attachments' AND auth.role() = 'admin');
CREATE POLICY "Admins can update quiz attachments" ON storage.objects FOR UPDATE USING (bucket_id = 'quiz-attachments' AND auth.role() = 'admin');
CREATE POLICY "Admins can delete quiz attachments" ON storage.objects FOR DELETE USING (bucket_id = 'quiz-attachments' AND auth.role() = 'admin');
